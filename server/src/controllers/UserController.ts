import { Request, Response } from "express";
import { User } from "../types/User";
import sql from "../db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const createUser = async (req: Request, res: Response) => {
  try {
    const firstName = String(req.body.firstName ?? "").trim();
    const lastName = String(req.body.lastName ?? "").trim();
    const email = String(req.body.email ?? "").trim();
    const password = String(req.body.password ?? "");
    const role = req.body.role === "admin" ? "admin" : "user";

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }
    if (!emailPattern.test(email)) {
      return res.status(400).json({ error: "Invalid email" });
    }
    if (password.length < 4) {
      return res.status(400).json({ error: "Password must be at least 4 characters long" });
    }
    const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (existing.length) {
      return res.status(409).json({ error: "Email is already registered" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user =
      await sql`INSERT INTO users ("firstName", "lastName", email, password, role) VALUES (${firstName}, ${lastName}, ${email}, ${hashedPassword}, ${role}) RETURNING *`;
    res.json(user[0] as User);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create user" });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  try {
    const user_email = req.body.email ?? req.body.user_email;
    const user_password = req.body.password ?? req.body.user_password;

    if (!user_email || !user_password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    if (!emailPattern.test(String(user_email))) {
      return res.status(400).json({ error: "Invalid email" });
    }
    if (String(user_password).length < 4) {
      return res.status(400).json({ error: "Password must be at least 4 characters long" });
    }
    const result = await sql`SELECT * FROM users WHERE email = ${user_email}`;
    const user = result[0] as User | undefined;
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const isPasswordValid = await bcrypt.compare(user_password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const token = jwt.sign({ user_id: user.id }, process.env.JWT_SECRET || "", {
      expiresIn: "1h",
    });
    res.status(200).json({ user, token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to login user" });
  }
};
