import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";
import { createTask, getTasksByProject, taskValidator, updateTaskStatus } from "../controller/task.controller";

const router = Router();

router.post("/task", requireAuth, taskValidator, createTask);
router.get("/getTask/:projectId", requireAuth, getTasksByProject);
router.put("/task/:taskId/status", requireAuth, updateTaskStatus);

export default router;