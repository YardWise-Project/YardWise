import { Router } from "express";
import { requireAuth } from "../src/middleware/auth.js";

// May replace with zod later
import {
  validateBody,
  getEnvironmentalData,
  locationFields
} from "../ExternalAPIs/propertiesAPI.js";



const router = Router();

// Get all properties belonging to logged in user.
router.get("/", requireAuth, async (req, res, next) => {

  const { data } = await req.supabase
    .from("properties")
    .select("*")
    .eq("user_id", req.user.id)

  if (data) {
    res.status(200).send(data)
  } else {
    next()
  }
})

// Get a specific property.
router.get("/:id", requireAuth, async (req, res, next) => {

  const { data } = await req.supabase
    .from("properties")
    .select("*")
    .eq("user_id", req.user.id)
    .eq("id", req.params.id)
    .maybeSingle()

  if (data) {
    res.status(200).send(data)
  } else {
    next()
  }

})

// Post a new property to DB
router.post("/", requireAuth, async (req, res, next) => {

  const { data } = await req.supabase
    .from("properties")
    .insert({ ...req.body, user_id: req.user.id })
    .select("*")
    .single()

  if (data) {
    res.status(200).send(data)
  } else {
    next()
  }
})

// Update a property
router.patch("/:id", requireAuth, async (req, res, next) => {

  // Uses column level protections in Supabase to prevent 
  // update on id, created_at, and RLS protects against user_id 
  // updates.
  const { data } = await req.supabase
    .from("properties")
    .update(req.body)
    .eq("user_id", req.user.id)
    .eq("id", req.params.id)
    .select("*")
    .maybeSingle()

  if (data) {
    res.status(200).send(data)
  } else {
    next()
  }
})

// Delete a property
router.delete("/:id", requireAuth, async (req, res, next) => {

  const { data } = await req.supabase
    .from("properties")
    .delete()
    .eq("user_id", req.user.id)
    .eq("id", req.params.id)
    .select("*")
    .maybeSingle()

  if (data) {
    res.status(200).send(data)
  } else {
    next()
  }
})

// Retrieve environmental information for a property.
router.post("/environment", requireAuth, validateBody, async (req, res) => {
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
