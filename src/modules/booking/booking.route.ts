import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

// All booking routes require authentication

// Create Booking
router.post(
  "/",
  authenticate,
  bookingController.createBooking
);

// Get Logged-in User's Bookings
router.get(
  "/",
  authenticate,
  bookingController.getUserBookings
);

// Cancel Booking
router.patch(
  "/:id/cancel",
  authenticate,
  bookingController.cancelBooking
);

export default router;