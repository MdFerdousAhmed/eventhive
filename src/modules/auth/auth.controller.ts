
import type { Request, Response } from "express";

import {
  signupUser,
  loginUser,
} from "./auth.service.js";

import type {
  SignupInput,
  LoginInput,
} from "./auth.validation.js";

// Signup Controller
export const signupController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const input = req.body as SignupInput;

  const user = await signupUser(input);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

// Login Controller
export const loginController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const input = req.body as LoginInput;

  const result = await loginUser(input);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};
