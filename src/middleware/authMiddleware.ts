
import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

import AppError from "../utils/AppError.js";

interface JwtPayload {
  id: number;
  role: "attendee" | "organizer";
}

export const authMiddleware: RequestHandler = (
  req,
  res,
  next
) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    throw new AppError("Authentication required", 401);
  }

  // Supports both Bearer TOKEN and raw TOKEN
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : authorization.trim();

  if (!token) {
    throw new AppError("Invalid authentication token", 401);
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new AppError("JWT secret is not configured", 500);
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      !["attendee", "organizer"].includes(decoded.role)
    ) {
      throw new AppError("Invalid authentication token", 401);
    }

    const payload = decoded as JwtPayload;

    req.user = {
      id: payload.id,
      role: payload.role,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Invalid or expired token", 401);
  }
};
