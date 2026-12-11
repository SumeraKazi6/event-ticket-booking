import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { jwtSecret } from "../config";
import { AppError } from "../errors";

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) throw new AppError(401, "Authentication required");

  try {
    res.locals.user = jwt.verify(token, jwtSecret());
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
  next();
};

export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (res.locals.user?.role !== "ADMIN") throw new AppError(403, "Admin access required");
  next();
};
