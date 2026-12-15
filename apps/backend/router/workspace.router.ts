import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";
import {
  createWorkspace,
  deleteWorkspace,
  getWorkspaceByuserId,
  getWorkspaceByworkspaceId,
  getWorkspacedetailsByworkspaceId,
  leavemembershipOfWorkspace,
  updateWorkspace,
  validateWorkspace,
} from "../controller/workspace.controller";

const router = Router();

router.post("/workspace", requireAuth, validateWorkspace, createWorkspace);
router.get("/getworkspace", requireAuth, getWorkspaceByuserId);
router.get(
  "/getworkspace/:workspaceId",
  requireAuth,
  getWorkspaceByworkspaceId,
);

router.get("/workspacedetails/:workspaceId", requireAuth, getWorkspacedetailsByworkspaceId);
router.put("/workspace/update/:workspaceId", requireAuth, updateWorkspace);
router.delete("/workspace/delete/:workspaceId", requireAuth, deleteWorkspace)
router.delete("/workspace/leavemembership/:workspaceId", requireAuth, leavemembershipOfWorkspace)

export default router;