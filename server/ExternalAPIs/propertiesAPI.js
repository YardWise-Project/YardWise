import { Router } from "express";

// External API services.
import { geocodeAddress } from "./services/geocoding.js";
import { getSoilType } from "./services/soil.js";
import { getHardinessZone } from "./services/hardiness.js";

const router = Router();

// Property location fields.
export const locationFields = [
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

// zod may replace this
// Validate JSON request bodies.
export function validateBody(req, res, next) {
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

export default router;
