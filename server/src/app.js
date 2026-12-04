import express from "express";
import cors from "cors";

// Database routes.
import plantRoutes from "../routes/Plant.js";
import weatherRoutes from "../routes/Weather.js";
import propertiesRoutes from "../routes/Properties.js";
import projectsRoutes from "../routes/Projects.js";
import tasksRoutes from "../routes/Tasks.js";
import budgetRoutes from "../routes/Budget.js";
import remindersRoutes from "../routes/Reminders.js";
import authRoutes from "../routes/Auth.js";

// External API routes.
import propertiesAPI from "../ExternalAPIs/propertiesAPI.js";

const app = express();

// Middleware.
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
    ],
  })
);

app.use(express.json());

// External API endpoints.
app.use("/api/properties", propertiesAPI);

// Application routes.
app.use("/api/plants", plantRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/properties", propertiesRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/projects/:projectId/tasks", tasksRoutes);
app.use("/api/projects/:projectId/budget", budgetRoutes);
app.use("/api/reminders", remindersRoutes);
app.use("/api/auth", authRoutes);

// Health check.
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Backend is running",
  });
});

/* TODO:
  - Complete authentication API routes
  - Add authentication and authorization middleware
  - Connect application routes to Supabase
  - Complete input validation
  - Add centralized error handling
*/

export default app;