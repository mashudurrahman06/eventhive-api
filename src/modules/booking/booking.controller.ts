import { Request, Response, NextFunction } from "express";
import { bookingService } from "./booking.service.js";
import {
  createBookingValidationSchema,
  bookingIdValidationSchema,
} from "./booking.validation.js";

// Create Booking
const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createBookingValidationSchema.parse(req.body);

    const attendeeId = req.user!.id;

    const result = await bookingService.createBookingIntoDB(
      validatedData,
      attendeeId
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get User Bookings
const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const attendeeId = req.user!.id;

    const result = await bookingService.getUserBookingsFromDB(attendeeId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel Booking
const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedParams = bookingIdValidationSchema.parse({
      id: req.params.id,
    });

    const attendeeId = req.user!.id;

    const result = await bookingService.cancelBookingFromDB(
      validatedParams.id,
      attendeeId
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};