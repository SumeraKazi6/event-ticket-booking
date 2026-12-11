import { Router } from "express";
import { AppError } from "../errors";
import { registerSchema } from "../schemas/auth.schema";
import { registerUser } from "../services/auth.service";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "Invalid registration details");

  res.status(201).json(await registerUser(parsed.data));
});
