
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";
import AppError from "../utils/appError.js";

export interface AuthUser {
  id: number;
  role: "attendee" | "organizer";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

// Verify JWT token
export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return next(new AppError(401, "Authentication required"));
    }

    const token = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      return next(new AppError(401, "Invalid authentication token"));
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      !["attendee", "organizer"].includes(decoded.role as string)
    ) {
      return next(new AppError(401, "Invalid authentication token"));
    }

    req.user = {
      id: decoded.id,
      role: decoded.role as AuthUser["role"],
    };

    next();
  } catch {
    next(new AppError(401, "Invalid or expired token"));
  }
};

// Check user role
export const authorizeRoles = (...roles: AuthUser["role"][]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required"));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, "You are not authorized"));
    }

    next();
  };
};
