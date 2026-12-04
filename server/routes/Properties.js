import { Router } from "express";

const router = Router();

// Get all properties.
router.get("/", (_req, res) => {
  // TODO: Retrieve properties from Supabase.
});

// Get a specific property.
router.get("/:propertyId", (req, res) => {
  // TODO: Retrieve property from Supabase.
});

// TODO: More CRUD

export default router;
