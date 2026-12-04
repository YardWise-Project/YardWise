import { Router } from "express";

const router = Router();

// Register new user
router.post("/register", (req, res) => {
  // TODO: Sanitize user input
  // TODO: Create user in Supabase auth.user
  // TODO: Return response
})

// Delete user
router.delete("/delete", (req, res) => {
  // TODO: Authenticate
  // TODO: Verify ownership
  // TODO: Delete user in auth.user (will delete in tables as well, with cascade)
})

// Login user
router.post("/login", (req, res) => {
  // TODO: Validate login form data
  // TODO: Authenticate in Supabase
  // TODO: Return session with token
})

// Logout user
router.post("/logout", (req, res) => {
  // TODO: Authenticate session
  // TODO: Sign out in Supabase
  // TODO: Return logout response
})

export default router;
