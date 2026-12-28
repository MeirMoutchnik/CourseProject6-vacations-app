import { Router } from "express";
import { getVacations, getVacationById, createVacation, updateVacation, deleteVacation, likeVacation } from "../controllers/VacationController";
import { authenticateToken, isAdmin, optionalAuth } from "../middleware/authMiddleware";

const router = Router();

router.get("/", optionalAuth, getVacations);
router.post("/:id/like", authenticateToken, likeVacation);
router.get("/:id", getVacationById);
router.post("/", authenticateToken, isAdmin, createVacation);
router.put("/:id", authenticateToken, isAdmin, updateVacation);
router.delete("/:id", authenticateToken, isAdmin, deleteVacation);

export default router;