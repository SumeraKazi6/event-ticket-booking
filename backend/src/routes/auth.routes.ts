import { Router } from "express";
import { AppError } from "../errors";
import { loginSchema, registerSchema } from "../schemas/auth.schema";
import { registerUser } from "../services/auth.service";
import { loginUser } from "../services/login.service";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "Invalid registration details");

  res.status(201).json(await registerUser(parsed.data));
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "Email and password are required");

  res.json(await loginUser(parsed.data));
});
