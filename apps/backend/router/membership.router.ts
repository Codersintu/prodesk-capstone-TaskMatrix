import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";
import {
  acceptMembershipInvitation,
  declineMembershipInvitation,
  deleteMemberfromWorkspace,
  getMyInvitations,
  membershipCreate,
  MembershipValidator,
  TransferOwnerships,
  updateMemberfromWorkspace,
  validateParamsId,
} from "../controller/membership.controller";

const router = Router();

router.get("/me/invitations", requireAuth, getMyInvitations);

router.post(
  "/workspaces/:workspaceId/members",
  requireAuth,
  validateParamsId,
  MembershipValidator,
  membershipCreate,
);

router.post(
  "/workspaces/:workspaceId/invitations/accept",
  requireAuth,
  validateParamsId,
  acceptMembershipInvitation,
);

router.post(
  "/memberships/:membershipId/invitations/decline",
  requireAuth,
  declineMembershipInvitation,
);

router.delete(
  "/memberships/:membershipId/delete",
  requireAuth,
  validateParamsId,
  deleteMemberfromWorkspace,
);

router.put(
  "/memberships/:membershipId/update",
  requireAuth,
  validateParamsId,
  updateMemberfromWorkspace
);

router.put("/memberships/transfer/:workspaceId", requireAuth, validateParamsId, TransferOwnerships);

export default router;
