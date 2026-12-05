
import { Router } from "express";
import { authController } from "./auth.controller.js";

const router = Router();

// User Signup
router.post("/signup", authController.signupUser);

// User Login
router.post("/login", authController.loginUser);

export default router;
