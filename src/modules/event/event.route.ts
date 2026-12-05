import { Router } from "express";
import { eventController } from "./event.controller.js";
import {
  authenticate,
  authorizeRoles,
} from "../../middleware/auth.middleware.js";

const router = Router();

// Public Routes
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);

// Organizer Only Routes
router.post(
  "/",
  authenticate,
  authorizeRoles("organizer"),
  eventController.createEvent
);

router.patch(
  "/:id",
  authenticate,
  authorizeRoles("organizer"),
  eventController.updateEvent
);

router.delete(
  "/:id",
  authenticate,
  authorizeRoles("organizer"),
  eventController.deleteEvent
);

export default router;