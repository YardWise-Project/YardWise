import { Router } from "express";

// External API services.
import { geocodeAddress } from "../services/geocoding.js";
import { getSoilType } from "../services/soil.js";
import { getHardinessZone } from "../services/hardiness.js";

const router = Router();

// Property location fields.
const locationFields = [
  "address",
  "city",
  "state",
  "zip_code",
];

// Retrieve environmental information using the property location.
export async function getEnvironmentalData(property) {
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

  // Retrieve plant hardiness zone.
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

// Validate JSON request bodies.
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

// Retrieve environmental information for a property.
router.post("/environment", validateBody, async (req, res) => {
  try {
    const property = {};

    // Validate and clean property location fields.
    for (const field of locationFields) {
      const value = req.body[field];

      if (value != null && typeof value !== "string") {
        return res.status(400).json({
          message: `${field} must be text.`,
        });
      }

      property[field] = value?.trim() || null;
    }

    // Validate US ZIP code format.
    if (
      property.zip_code &&
      !/^\d{5}(-\d{4})?$/.test(property.zip_code)
    ) {
      return res.status(400).json({
        message: "Enter a valid ZIP code.",
      });
    }

    // Retrieve environmental information.
    const environmentalData = await getEnvironmentalData(property);

    res.status(200).json(environmentalData);
  } catch (error) {
    console.error("Environmental lookup error:", error.message);

    res.status(500).json({
      message: "Unable to retrieve environmental information.",
    });
  }
});

export default router;