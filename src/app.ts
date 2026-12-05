import express, { Request, Response, NextFunction } from "express";
import AppError from "./utils/appError.js";
import globalErrorHandler from "./middleware/error.middleware.js";

// Routes
import authRoutes from "./modules/auth/auth.route.js";
import eventRoutes from "./modules/event/event.route.js";
import bookingRoutes from "./modules/booking/booking.route.js";

const app = express();

// Middleware
app.use(express.json());

// Home Route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

// Not Found Handler
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new AppError(404, "API endpoint not found"));
});

// Global Error Handler
app.use(globalErrorHandler);

export default app;