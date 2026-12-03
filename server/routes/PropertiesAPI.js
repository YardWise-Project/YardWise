import { Router } from "express";
import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

// Environmental services
import { geocodeAddress } from "../services/geocoding.js";
import { getSoilType } from "../services/soil.js";
import { getHardinessZone } from "../services/hardiness.js";

const router = Router();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

// Sunlight values
const sunlightLevels = [
  "full_sun", "partial_sun", "partial_shade", "full_shade", "unknown",
];

// Fields that users are allowed to create or update
const propertyFields = [
  "name","address","city","state","zip_code","yard_size_sqft","sunlight_level",
];

const locationFields = [
  "address","city","state","zip_code",
];

// Authentication and Authorization
// Verify the user's access token before accessing properties.
async function authenticateUser(req, res, next) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication is required.",
      });
    }

    const token = authorization.slice(7);

    // Create a Supabase client.
    // This allows Supabase Row Level Security to identify the user.
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return res.status(401).json({
        message: "Invalid or expired session.",
      });
    }

    // Make the authenticated user and database client
    // available to the property routes.
    req.user = data.user;
    req.supabase = supabase;

    next();

  } catch (error) {
    console.error("Authentication error:", error.message);

    res.status(500).json({
      message: "Unable to authenticate user.",
    });
  }
}

// Environmental Information
// Retrieve environmental information using property location.
async function getEnvironmentalData(property) {
  const environmentalData = {
    latitude: null,
    longitude: null,
    soil_type: null,
    hardiness_zone: null,
  };

  // Retrieve coordinates from the property address.
  try {
    const coordinates = await geocodeAddress(
      property.address,
      property.city,
      property.state,
      property.zip_code
    );

    if (!coordinates) {
      return environmentalData;
    }

    environmentalData.latitude = coordinates.latitude;
    environmentalData.longitude = coordinates.longitude;

  } catch (error) {
    console.error("Geocoding error:", error.message);
    return environmentalData;
  }

  // Retrieve estimated soil type.
  try {
    environmentalData.soil_type = await getSoilType(
      environmentalData.latitude,
      environmentalData.longitude
    );
  } catch (error) {
    console.error("Soil lookup error:", error.message);
  }

  // Retrieve hardiness zone using the same coordinates.
  try {
    environmentalData.hardiness_zone = await getHardinessZone(
      environmentalData.latitude,
      environmentalData.longitude
    );
  } catch (error) {
    console.error("Hardiness lookup error:", error.message);
  }

  return environmentalData;
}

// Property Validation
// Only accept fields that users are allowed to modify.
function getPropertyFields(body) {
  const property = {};

  for (const field of propertyFields) {
    if (Object.hasOwn(body, field)) {
      const value = body[field];

      if (typeof value === "string") {
        property[field] = value.trim() || null;
      } else {
        property[field] = value;
      }
    }
  }

  return property;
}

// Validate property information before saving.
function validateProperty(property) {

  if (
    typeof property.name !== "string" ||
    !property.name.trim()
  ) {
    return "Property name is required.";
  }

  // Text fields.
  for (const field of locationFields) {
    if (property[field] != null && typeof property[field] !== "string") {
      return `${field} must be text.`;
    }
  }

  // US ZIP code format.
  if (
    property.zip_code &&
    !/^\d{5}(-\d{4})?$/.test(property.zip_code)
  ) {
    return "Enter a valid ZIP code.";
  }

  // Yard size.
  if (
    property.yard_size_sqft != null &&
    (!Number.isInteger(property.yard_size_sqft) ||
      property.yard_size_sqft < 0 || property.yard_size_sqft > 2147483647)
  ) {
    return "Enter a valid yard size.";
  }

  // Sunlight selection.
  if (
    property.sunlight_level != null &&
    !sunlightLevels.includes(property.sunlight_level)
  ) {
    return "Select a valid sunlight condition.";
  }

  return null;
}

// JSON request.
function validateBody(req, res, next) {
  if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    return res.status(400).json({
      message: "A valid JSON request body is required.",
    });
  }

  next();
}

// Validate property IDs.
router.param("propertyId", (req, res, next, propertyId) => {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(propertyId)) {
    return res.status(400).json({
      message: "Invalid property ID.",
    });
  }

  next();
});


// POST /api/properties/environment
router.post("/environment", validateBody, async (req, res) => {
  try {
    const property = getPropertyFields(req.body);

    for (const field of locationFields) {
      if (property[field] != null && typeof property[field] !== "string") {
        return res.status(400).json({ message: `${field} must be text.` });
      }
    }

    if (property.zip_code && !/^\d{5}(-\d{4})?$/.test(property.zip_code)) {
      return res.status(400).json({ message: "Enter a valid ZIP code." });
    }

    const environmentalData = await getEnvironmentalData(property);
    res.status(200).json(environmentalData);
  } catch (error) {
    console.error("Environmental lookup error:", error.message);
    res.status(500).json({ message: "Unable to retrieve environmental information." });
  }
});

// Require authentication.
router.use(authenticateUser);

// Get All Properties
router.get("/", async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from("properties").select("*")
      .eq("user_id", req.user.id).order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    res.status(200).json(data);

  } catch (error) {
    console.error("Get properties error:", error.message);

    res.status(500).json({
      message: "Unable to retrieve properties.",
    });
  }
});


// Get a specific property
router.get("/:propertyId", async (req, res) => {
  try {
    const { propertyId } = req.params;

    const { data, error } = await req.supabase
      .from("properties").select("*").eq("id", propertyId)
      .eq("user_id", req.user.id).maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return res.status(404).json({
        message: "Property not found.",
      });
    }

    res.status(200).json(data);

  } catch (error) {
    console.error("Get property error:", error.message);

    res.status(500).json({
      message: "Unable to retrieve property.",
    });
  }
});


// Create a New Property
router.post("/", validateBody, async (req, res) => {
  try {
    const property = getPropertyFields(req.body);

    // Validate information.
    const validationError = validateProperty(property);

    if (validationError) {
      return res.status(400).json({message: validationError,});
    }

    // Automatically retrieve environmental information.
    const environmentalData = await getEnvironmentalData(property);

    // Save the property to Supabase.
    const { data, error } = await req.supabase
      .from("properties").insert({...property,
        ...environmentalData,user_id: req.user.id,}).select().single();

    if (error) {
      throw error;
    }

    res.status(201).json(data);

  } catch (error) {
    console.error("Create property error:", error.message);

    res.status(500).json({
      message: "Unable to create property.",
    });
  }
});


// Update an Existing Property
router.patch("/:propertyId", validateBody, async (req, res) => {
  try {
    const { propertyId } = req.params;

    // Retrieve the existing property.
    const { data: existingProperty, error: fetchError } =
      await req.supabase
        .from("properties").select("*").eq("id", propertyId)
        .eq("user_id", req.user.id).maybeSingle();

    if (fetchError) {
      throw fetchError;
    }

    if (!existingProperty) {
      return res.status(404).json({
        message: "Property not found.",
      });
    }

    // Retrieve fields that the user wants to update.
    const updates = getPropertyFields(req.body);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No property updates were provided.",
      });
    }

    // Combine existing information with the requested updates.
    const updatedProperty = {...existingProperty,...updates,};

    // Validate the updated property.
    const validationError = validateProperty(updatedProperty);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    // Check if the property location has changed.
    const locationChanged = locationFields.some(
      (field) =>
        existingProperty[field] !== updatedProperty[field]
    );

    if (locationChanged) {
      const environmentalData = await getEnvironmentalData(updatedProperty);

      Object.assign(updates, environmentalData);
    }

    // Save the updated property information.
    const { data, error } = await req.supabase
      .from("properties").update(updates).eq("id", propertyId).eq("user_id", req.user.id)
      .select().maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return res.status(404).json({
        message: "Property not found.",
      });
    }

    res.status(200).json(data);

  } catch (error) {
    console.error("Update property error:", error.message);

    res.status(500).json({
      message: "Unable to update property.",
    });
  }
});


// Delete a Property
router.delete("/:propertyId", async (req, res) => {
  try {
    const { propertyId } = req.params;

    // Delete only properties belonging to the current user.
    const { data, error } = await req.supabase
      .from("properties").delete().eq("id", propertyId).eq("user_id", req.user.id)
      .select("id").maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return res.status(404).json({
        message: "Property not found.",
      });
    }

    res.status(200).json({
      message: "Property deleted successfully.",
    });

  } catch (error) {
    console.error("Delete property error:", error.message);

    res.status(500).json({
      message: "Unable to delete property.",
    });
  }
});

export default router;