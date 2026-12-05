
import { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service.js";
import {
  signupValidationSchema,
  loginValidationSchema,
} from "./auth.validation.js";

const signupUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = signupValidationSchema.parse(req.body);

    const result = await authService.createUserIntoDB(validatedData);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = loginValidationSchema.parse(req.body);

    const result = await authService.loginUserFromDB(validatedData);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  signupUser,
  loginUser,
};
