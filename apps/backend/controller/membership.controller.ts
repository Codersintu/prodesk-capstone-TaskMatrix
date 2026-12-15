import type { RequestHandler } from "express";
import z from "zod";
import prisma from "@repo/db/index";
import { membershipSchema } from "../validator/membership.validator";

export const validateParamsId: RequestHandler = (req, res, next) => {
  const [paramId] = Object.values(req.params);
  const workspaceIdResult = z.string().uuid().safeParse(paramId);

  if (!workspaceIdResult.success) {
    res.status(400).json({
      message: "Invalid ID",
      errors: workspaceIdResult.error.issues,
    });
    return;
  }

  res.locals.paramsId = workspaceIdResult.data;
  next();
};

export const MembershipValidator: RequestHandler = (req, res, next) => {
  const result = membershipSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      message: "Validation failed",
      errors: result.error.issues,
    });
    return;
  }

  req.body = result.data;
  next();
};

export const membershipCreate: RequestHandler = async (req, res) => {
  const requesterId = res.locals.userId;
  const workspaceId: string = res.locals.paramsId;

  if (typeof requesterId !== "string") {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { createdById: true },
    });

    if (!workspace) {
      res.status(404).json({ message: "Workspace not found" });
      return;
    }

    let canInvite = workspace.createdById === requesterId;

    if (!canInvite) {
      const requesterMembership = await prisma.membership.findUnique({
        where: {
          workspaceId_userId: {
            workspaceId,
            userId: requesterId,
          },
        },
        select: { role: true, status: true },
      });

      canInvite =
        requesterMembership?.status === "ACTIVE" &&
        (requesterMembership.role === "OWNER" ||
          requesterMembership.role === "ADMIN");
    }

    if (!canInvite) {
      res.status(403).json({
        message: "You are not allowed to invite members to this workspace",
      });
      return;
    }

    const invitee = await prisma.user.findUnique({
      where: { email: req.body.email },
      select: { id: true, name: true, email: true, image: true },
    });

    if (!invitee) {
      res.status(404).json({
        message: "No TaskMatrix account was found for that email",
      });
      return;
    }

    if (invitee.id === requesterId) {
      res.status(400).json({ message: "You cannot invite yourself" });
      return;
    }

    const existingMembership = await prisma.membership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: invitee.id,
        },
      },
      select: { id: true },
    });

    if (existingMembership) {
      res.status(409).json({
        message: "This user is already a member or has a pending invitation",
      });
      return;
    }

    const membership = await prisma.membership.create({
      data: {
        workspaceId,
        userId: invitee.id,
        invitedById: requesterId,
        role: "MEMBER",
        status: "INVITED",
        joinedAt: null,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    });

    return res.status(201).json({ membership });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        message: "This user is already a member or has a pending invitation",
      });
      return;
    }

    console.error("Failed to invite workspace member:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const acceptMembershipInvitation: RequestHandler = async (req, res) => {
  const userId = res.locals.userId;
  const workspaceId: string = res.locals.paramsId;

  if (typeof userId !== "string") {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const result = await prisma.membership.updateMany({
      where: {
        workspaceId,
        userId,
        status: "INVITED",
      },
      data: {
        status: "ACTIVE",
        joinedAt: new Date(),
      },
    });

    if (result.count === 0) {
      const membership = await prisma.membership.findUnique({
        where: {
          workspaceId_userId: { workspaceId, userId },
        },
        select: { status: true },
      });

      if (!membership) {
        res.status(404).json({ message: "Invitation not found" });
        return;
      }

      if (membership.status === "ACTIVE") {
        res.status(409).json({ message: "You already joined this workspace" });
        return;
      }

      res.status(403).json({
        message: "This invitation cannot be accepted",
      });
      return;
    }

    const membership = await prisma.membership.findUnique({
      where: {
        workspaceId_userId: { workspaceId, userId },
      },
      include: {
        workspace: { select: { id: true, name: true } },
      },
    });

    return res.status(200).json({ membership });
  } catch (error: unknown) {
    console.error("Failed to accept workspace invitation:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const declineMembershipInvitation: RequestHandler = async (req, res) => {
  const userId = res.locals.userId;
  const membershipId = res.locals.paramsId;

  if (typeof userId !== "string") {
    res.status(401).json({ message: "Unauthorized" });
    return;
  };

  try {
    const result = await prisma.membership.deleteMany({
      where: {
        id: membershipId,
        userId,
        status: "INVITED",
      },
    });

    if (result.count === 0) {
      const membership = await prisma.membership.findUnique({
        where: {
          id: membershipId,
        },
        select: { status: true },
      });

      if (!membership) {
        res.status(404).json({ message: "Invitation not found" });
        return;
      };

      if (membership.status !== "INVITED") {
        res.status(403).json({ message: "This invitation cannot be declined" });
        return;
      };
    };

    return res.status(200).json({ message: "Invitation declined" });
  } catch (error: unknown) {
    console.error("Failed to decline workspace invitation:", error);
    return res.status(500).json({ message: "Internal server error" });
  };
};


export const getMyInvitations: RequestHandler = async (req, res) => {
  const userId = res.locals.userId;

  if (typeof userId !== "string") {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const invitations = await prisma.membership.findMany({
      where: {
        userId,
        OR: [
          { status: "INVITED" },
          {
            status: "ACTIVE",
            invitedById: { not: null },
          },
        ],
      },
      include: {
        workspace: {
          select: { id: true, name: true, description: true },
        },
        invitedBy: {
          select: {id: true, name: true, email:true, image: true},
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ invitations });
  } catch (error: unknown) {
    console.error("Failed to get workspace invitations:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};


export const deleteMemberfromWorkspace: RequestHandler = async (req, res) => {
  const membershipId = res.locals.paramsId;
  const requesterId = res.locals.userId;

  try {
    const membership = await prisma.membership.findUnique({
      where: { id: membershipId },
      select: { workspaceId: true, userId: true, role: true },
    });
    
    if (!membership) {
      res.status(404).json({ message: "Membership not found" });
      return;
    }

    if (membership.userId === requesterId) {
      res.status(400).json({ message: "You cannot remove yourself from the workspace" });
      return;
    }

    const requesterMembership = await prisma.membership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: membership.workspaceId,
          userId: requesterId,
        },
      },
      select: { role: true, status: true },
    });

    if(!requesterMembership || requesterMembership.status !== "ACTIVE" || (requesterMembership.role !== "OWNER" && requesterMembership.role !== "ADMIN")) {
      res.status(403).json({ message: "You are not authorized to remove members from this workspace" });
      return;
    }

    const deletedMembership = await prisma.membership.delete({
      where: { id: membershipId },
    });

    return res.status(200).json({ message: "Member removed from workspace" });

  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
}

export const updateMemberfromWorkspace: RequestHandler = async (req, res) => {
  const membershipId = res.locals.paramsId;
  const requesterId = res.locals.userId;
  const bodyResult = z
    .object({ role: z.enum(["ADMIN", "MEMBER"]) })
    .safeParse(req.body);

  if (!bodyResult.success) {
    res.status(400).json({
      message: "Invalid member role",
      errors: bodyResult.error.issues,
    });
    return;
  }

  try {
    if (typeof requesterId !== "string") {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const { role } = bodyResult.data;

    const membership = await prisma.membership.findUnique({
      where: { id: membershipId },
      select: { workspaceId: true, userId: true, role: true },
    });

    if(!membership) {
      res.status(404).json({ message: "Membership not found" });
      return;
    }

    if(membership.userId === requesterId) {
      res.status(400).json({ message: "You cannot change your own role" });
      return;
    }

    const requesterMembership = await prisma.membership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: membership.workspaceId,
          userId: requesterId,
        },
      },
      select: { role: true, status: true },
    });

    if(!requesterMembership || requesterMembership.status !== "ACTIVE" || (requesterMembership.role !== "OWNER" && requesterMembership.role !== "ADMIN")) {
      res.status(403).json({ message: "You are not authorized to change member roles in this workspace" });
      return;
    }

    if (
      requesterMembership.role === "ADMIN" &&
      membership.role === "ADMIN"
    ) {
      res.status(403).json({
        message: "Only an owner can change an admin's role",
      });
      return;
    }

    const updatedMembership = await prisma.membership.update({
      where: { id: membershipId },
      data: { role },
      select: {
        id: true,
        role: true,
        status: true,
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    });
    return res.status(200).json({
      message: "Membership role updated",
      membership: updatedMembership,
    });

  } catch (error) {
    console.error("Failed to update member role:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}


export const TransferOwnerships: RequestHandler= async(req,res)=> {
  try {
    const requesterId= res.locals.userId;
    const workspaceId= res.locals.paramsId;

    if (typeof requesterId !== "string") {
      res.status(401).json({ message: "Unauthorized" });
      return;
    };

    const bodyResult = z.object({ userId: z.string().uuid() }).safeParse(req.body);
    if (!bodyResult.success) {
      res.status(400).json({ message: "A valid userId is required" });
      return;
    }
    const { userId } = bodyResult.data;

    const memberships=await prisma.membership.findUnique({
      where:{
        workspaceId_userId:{
          workspaceId,
          userId: requesterId
        }
      },
      select:{role: true, status: true}
    });

    if (!memberships || memberships.role !== "OWNER" || memberships.status !== "ACTIVE") {
      res.status(403).json({ message: "Only an active owner can transfer ownership" });
      return;
    };

    const userMemberships= await prisma.membership.findUnique({
      where:{
        workspaceId_userId:{
          workspaceId,
          userId
        }
      },
      select:{role: true, status: true}
    });

    if (
      !userMemberships ||
      userMemberships.status !== "ACTIVE" ||
      (userMemberships.role !== "ADMIN" && userMemberships.role !== "MEMBER")
    ) {
      res.status(403).json({ message: "Select an active admin or member of this workspace" });
      return;
    };

    await prisma.$transaction(async (tx) => {
      await tx.membership.update({
        where: {
          workspaceId_userId: {
            workspaceId,
            userId,
          },
        },
        data: {
          role: "OWNER",
        },
      });

      await tx.membership.update({
        where: {
          workspaceId_userId: {
            workspaceId,
            userId: requesterId,
          },
        },
        data: {
          role: "ADMIN",
        },
      });
    });

    return res.status(200).json({ message: "Ownership transferred successfully" });
  } catch (error) {
    console.error("Failed to transfer workspace ownership:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}