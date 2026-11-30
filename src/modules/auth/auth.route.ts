
import { Router } from "express";

import {
  signupController,
  loginController,
} from "./auth.controller.js";

import { validateRequest } from "../../middleware/validateRequest.js";

import {
  signupSchema,
  loginSchema,
} from "./auth.validation.js";

const router = Router();

// Signup route
router.post(
  "/signup",
  validateRequest(signupSchema),
  signupController
);

// Login route
router.post(
  "/login",
  validateRequest(loginSchema),
  loginController
);

export default router;
