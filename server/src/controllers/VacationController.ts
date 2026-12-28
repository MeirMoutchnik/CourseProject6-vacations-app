import { Request, Response } from "express";
import { Vacation } from "../types/Vacation";
import { AuthRequest } from "../middleware/authMiddleware";
import sql from "../db";

export const getVacations = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.user_id ?? null;
    const vacations = await sql`
      SELECT
        v.*,
        COUNT(l.user_id)::int AS likes,
        COALESCE(BOOL_OR(l.user_id = ${userId}), false) AS "likedByUser"
      FROM vacations v
      LEFT JOIN likes l ON l.vacation_id = v.id
      GROUP BY v.id
    `;
    res.json(vacations as Vacation[]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to get vacations" });
  }
};

export const likeVacation = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.user_id;
    const { id } = req.params;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const vacation = await sql`SELECT id FROM vacations WHERE id = ${id}`;
    if (!vacation.length) {
      return res.status(404).json({ error: "Vacation not found" });
    }

    const existing = await sql`
      SELECT user_id FROM likes WHERE user_id = ${userId} AND vacation_id = ${id}
    `;
    if (existing.length) {
      await sql`DELETE FROM likes WHERE user_id = ${userId} AND vacation_id = ${id}`;
    } else {
      await sql`INSERT INTO likes (user_id, vacation_id) VALUES (${userId}, ${id})`;
    }

    const count = await sql`SELECT COUNT(*)::int AS likes FROM likes WHERE vacation_id = ${id}`;
    res.json({
      likes: count[0].likes,
      likedByUser: existing.length === 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to like vacation" });
  }
};

export const getVacationById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const vacation = await sql`SELECT * FROM vacations WHERE id = ${id}`;
    res.json(vacation as Vacation[]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to get vacation" });
  }
};

export const createVacation = async (req: Request, res: Response) => {
  try {
    const { destination, description, startDate, endDate, price, image } =
      req.body;
    const vacation =
      await sql`INSERT INTO vacations (destination, description, "startDate", "endDate", price, image) VALUES (${destination}, ${description}, ${startDate}, ${endDate}, ${price}, ${image}) RETURNING *`;
    res.status(201).json(vacation[0] as Vacation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create vacation" });
  }
};

export const updateVacation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { destination, description, startDate, endDate, price, image } =
      req.body;
    const vacation =
      await sql`UPDATE vacations SET destination = ${destination}, description = ${description}, "startDate" = ${startDate}, "endDate" = ${endDate}, price = ${price}, image = ${image} WHERE id = ${id} RETURNING *`;
    res.json(vacation[0] as Vacation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update vacation" });
  }
};

export const deleteVacation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const vacation = await sql`DELETE FROM vacations WHERE id = ${id}`;
    res.json(vacation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete vacation" });
  }
};
