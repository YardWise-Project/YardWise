import { Router } from "express";
import { requireAuth } from "../src/middleware/auth.js";

// May replace with zod later
import {
  validateBody,
  getEnvironmentalData,
  locationFields
} from "../ExternalAPIs/projectsAPI.js";



const router = Router();

// Get all projects belonging to logged in user.
router.get("/", requireAuth, async (req, res, next) => {

  const { data } = await req.supabase
    .from("projects")
    .select("*")
    .eq("user_id", req.user.id)

  if (data) {
    res.status(200).send(data)
  } else {
    next()
  }
})

// Get a specific project.
router.get("/:id", requireAuth, async (req, res, next) => {

  const { data } = await req.supabase
    .from("projects")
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

// Post a new project to DB
router.post("/", requireAuth, async (req, res, next) => {

  const { data } = await req.supabase
    .from("projects")
    .insert({ ...req.body, user_id: req.user.id })
    .select("*")
    .single()

  if (data) {
    res.status(200).send(data)
  } else {
    next()
  }
})

// Update a project
router.patch("/:id", requireAuth, async (req, res, next) => {

  // Uses column level protections in Supabase to prevent 
  // update on id, created_at, and RLS protects against user_id 
  // updates.
  const { data } = await req.supabase
    .from("projects")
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

// Delete a project
router.delete("/:id", requireAuth, async (req, res, next) => {

  const { data } = await req.supabase
    .from("projects")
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

export default router
