
import {
  Request,
  Response,
  NextFunction,
} from "express";
import { ZodError } from "zod";
import AppError from "../utils/appError.js";

const globalErrorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {

  // Show actual error in terminal
  console.error("ERROR DETAILS:", error);

  // Zod Validation Error
  if (error instanceof ZodError) {
    const errors = error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    res.status(400).json({
      success: false,
      message: "Validation Error",
      errors,
    });

    return;
  }

  // Custom Application Error
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });

    return;
  }

  // Unexpected Server Error
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

export default globalErrorHandler;
