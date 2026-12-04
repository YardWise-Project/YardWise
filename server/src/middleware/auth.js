import { createClient } from "@supabase/supabase-js";

export async function requireAuth(req, res, next) {

  const authHeader = req.get("Authorization") || ""
  const authHeaderParts = authHeader.split(" ")
  const token = authHeaderParts[0] === "Bearer"
    ? authHeaderParts[1] : null

  if (!token) {
    return res.status(401).send({
      error: "Invalid auth token"
    })
  }

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    {
      global: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    }
  )

  const { data, error } = await supabase.auth.getUser(token)

  if (error || !data.user) {
    return res.status(401).send({
      error: "Invalid auth token"
    })
  } else {
    req.user = data.user
    req.role = data.user.role
    req.supabase = supabase
    next()
  }
}
