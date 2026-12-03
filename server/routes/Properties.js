import { Router } from "express";

const router = Router();

// Get all properties.
router.get("/", (_req, res) => {
  // TODO: Retrieve properties from Supabase.
  res.json({
    message: "Get all properties",
  });
});

// Get a specific property.
router.get("/:propertyId", (req, res) => {
  // TODO: Retrieve property from Supabase.
  res.json({
    message: "Get property details",
    propertyId: req.params.propertyId,
  });
});

// TODO: CRUD

export default router;