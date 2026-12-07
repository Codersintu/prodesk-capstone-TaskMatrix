import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";
import {
  createProject,
  DeleteProject,
  getAllProjectByWorkspace,
  ProjectValidator,
  updateProject,
} from "../controller/project.controller";
import {
  addProjectMember,
  getProjectMember,
  removeProjectMember,
  validateDeleteProjectMember,
  validateProjectMember,
} from "../controller/projectmember.controller";

const router = Router();

router.post("/project", requireAuth, ProjectValidator, createProject);
router.get("/:workspaceId/getProject", requireAuth, getAllProjectByWorkspace);
router.delete(
  "/projects/:projectId",
  requireAuth,
  DeleteProject
);

router.put(
  "/projects/:projectId",
  requireAuth,
  ProjectValidator,
  updateProject
);
router.post(
  "/projects/:projectId/members",
  requireAuth,
  validateProjectMember,
  addProjectMember,
);

router.delete(
  "/projects/:projectId/members/:userId",
  requireAuth,
  validateDeleteProjectMember,
  removeProjectMember,
);
router.get("/projects/:projectId/members", requireAuth, getProjectMember);

export default router;
