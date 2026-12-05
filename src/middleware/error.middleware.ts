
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

  // PostgreSQL Errors
  const databaseError = error as Error & {
    code?: string;
    constraint?: string;
  };

  if (databaseError.code === "23505") {
    res.status(409).json({
      success: false,
      message: "A record with this information already exists",
    });

    return;
  }

  if (databaseError.code === "23503") {
    res.status(400).json({
      success: false,
      message: "Related record does not exist or is still referenced",
    });

    return;
  }

  if (databaseError.code === "23502") {
    res.status(400).json({
      success: false,
      message: "A required database field is missing",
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
