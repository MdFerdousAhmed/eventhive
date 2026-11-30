
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import AppError from "../../utils/AppError.js";
import {
  createUser,
  findUserByEmail,
} from "./auth.repository.js";

import type {
  SafeUser,
  UserRole,
} from "./auth.repository.js";

import type {
  SignupInput,
  LoginInput,
} from "./auth.validation.js";

const SALT_ROUNDS = 10;

// Signup service
export const signupUser = async (
  input: SignupInput
): Promise<SafeUser> => {
  const existingUser = await findUserByEmail(input.email);

  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(
    input.password,
    SALT_ROUNDS
  );

  try {
    const newUser = await createUser({
      name: input.name,
      email: input.email,
      password: hashedPassword,
      role: input.role ?? "attendee",
    });

    return newUser;
  } catch (error: unknown) {
    // Handle duplicate email database error
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError("Email already registered", 409);
    }

    throw error;
  }
};

// Login service
export const loginUser = async (
  input: LoginInput
) => {
  const user = await findUserByEmail(input.email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordCorrect = await bcrypt.compare(
    input.password,
    user.password
  );

  if (!isPasswordCorrect) {
    throw new AppError("Invalid email or password", 401);
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new AppError("JWT secret is not configured", 500);
  }

  const expiresIn = (
    process.env.JWT_EXPIRES_IN || "7d"
  ) as jwt.SignOptions["expiresIn"];

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    jwtSecret,
    { expiresIn }
  );

  const safeUser: SafeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
    updated_at: user.updated_at,
  };

  return {
    token,
    user: safeUser,
  };
};
