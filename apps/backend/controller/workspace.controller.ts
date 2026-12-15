import type { RequestHandler } from "express";
import { z } from "zod";
import { workspaceSchema } from "../validator/workspace.validator";
import prisma from "@repo/db/index";

export const validateWorkspace: RequestHandler = (req, res, next) => {
  const result = workspaceSchema.safeParse(req.body);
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

export const createWorkspace: RequestHandler = async (req, res) => {
  try {
    const createdById = res.locals.userId;
    const { name, description } = req.body;

    const isExistWorkspace = await prisma.workspace.findFirst({
      where: { createdById, name },
    });

    if (isExistWorkspace) {
      res
        .status(409)
        .json({ message: "You already have a workspace with that name" });
      return;
    }

    const workspace = await prisma.workspace.create({
      data: {
        name,
        description,
        createdById,
        memberships: {
          create: {
            userId: createdById,
            role: "OWNER",
            status: "ACTIVE",
            joinedAt: new Date(),
          },
        },
      },
    });

    return res.status(201).json({ workspace });
  } catch (error: unknown) {
    console.error("Failed to create workspace:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getWorkspaceByuserId: RequestHandler = async (req, res) => {
  try {
    const createdById = res.locals.userId;
    const workspaces = await prisma.workspace.findMany({
      where: {
        memberships: {
          some: {
            userId: createdById,
            status: "ACTIVE",
          },
        },
      },
      select: {
        id: true,
        name: true,
        memberships: {
          where: { status: "ACTIVE" },
          select: {
            id: true,
            status: true,
            role: true,
            joinedAt: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            },
          },
        },
      },
    });
    const allWorkspace = workspaces.map(({ memberships, ...workspace }) => ({
      ...workspace,
      memberships,
      currentUserRole:
        memberships.find((membership) => membership.user.id === createdById)
          ?.role ?? null,
    }));

    return res.status(200).json({ allWorkspace });
  } catch (error) {
    return res.status(500).json({ message: "Internal error" });
  }
};

export const getWorkspaceByworkspaceId: RequestHandler = async (req, res) => {
  try {
    const workspaceIdResult = z
      .string()
      .uuid()
      .safeParse(req.params.workspaceId);
    if (!workspaceIdResult.success) {
      res.status(400).json({ message: "Invalid workspace ID" });
      return;
    }

    const userId = res.locals.userId;
    const workspace = await prisma.workspace.findFirst({
      where: {
        id: workspaceIdResult.data,
        memberships: {
          some: {
            userId,
            status: "ACTIVE",
          },
        },
      },
    });

    if (!workspace) {
      res.status(404).json({ message: "Workspace not found" });
      return;
    }

    return res.status(200).json({ workspace });
  } catch (error) {
    console.error("Failed to get workspace:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getWorkspacedetailsByworkspaceId: RequestHandler = async (req, res) => {
    const workspaceIdResult = z.string().uuid().safeParse(req.params.workspaceId);
    
    if (!workspaceIdResult.success) {
      res.status(400).json({ message: "Invalid workspace ID" });
      return;
    }

  try {
    const userId = res.locals.userId;
    const workspaceId = workspaceIdResult.data;
    if (typeof userId !== "string") {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const membership = await prisma.membership.findFirst({
      where: { workspaceId, userId, status: "ACTIVE" },
      select: { role: true },
    });

    if (!membership) {
      res.status(404).json({ message: "Workspace not found" });
      return;
    }

    const canViewAllProjects =
      membership.role === "OWNER" || membership.role === "ADMIN";
    const visibleProjectFilter = {
      workspaceId,
      ...(canViewAllProjects ? {} : { members: { some: { userId } } }),
    };

    const [workspace, projectCount, taskCounts, recentProjects, activityLogs] =
      await Promise.all([
        prisma.workspace.findUnique({
          where: { id: workspaceId },
          select: { id: true, name: true, description: true, createdAt: true, memberships:{select:{id:true}} },
        }),
        prisma.project.count({ where: visibleProjectFilter }),
        prisma.task.groupBy({
          by: ["status"],
          where: { project: { is: visibleProjectFilter } },
          _count: { _all: true },
        }),
        prisma.project.findMany({
          where: visibleProjectFilter,
          select: {
            id: true,
            name: true,
            description: true,
            status: true,
            createdAt: true,
            _count: { select: { tasks: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 4,
        }),
        prisma.activityLog.findMany({
          where: { workspaceId },
          select: {
            id: true,
            action: true,
            entityType: true,
            entityId: true,
            metadata: true,
            createdAt: true,
            actor: { select: { id: true, name: true, image: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 30,
        }),
      ]);

    if (!workspace) {
      res.status(404).json({ message: "Workspace not found" });
      return;
    }

    const getTaskIdFromMetadata = (metadata: (typeof activityLogs)[number]["metadata"]) => {
      if (
        metadata &&
        typeof metadata === "object" &&
        !Array.isArray(metadata) &&
        "taskId" in metadata &&
        typeof metadata.taskId === "string"
      ) {
        return metadata.taskId;
      }
      return null;
    };

    const projectIds = [
      ...new Set(
        activityLogs
          .filter((activity) => activity.entityType === "PROJECT")
          .map((activity) => activity.entityId),
      ),
    ];
    
    const taskIds = [
      ...new Set(
        activityLogs.flatMap((activity) => {
          if (activity.entityType === "TASK") return [activity.entityId];
          if (activity.entityType === "COMMENT") {
            const taskId = getTaskIdFromMetadata(activity.metadata);
            return taskId ? [taskId] : [];
          };
          return [];
        }),
      ),
    ];

    const [relatedProjects, relatedTasks] = await Promise.all([
      projectIds.length
        ? prisma.project.findMany({
            where: { ...visibleProjectFilter, id: { in: projectIds } },
            select: { id: true, name: true },
          })
        : [],
        
      taskIds.length
        ? prisma.task.findMany({
            where: {
              id: { in: taskIds },
              project: { is: visibleProjectFilter },
            },
            select: {
              id: true,
              title: true,
              project: { select: { name: true } },
            },
          })
        : [],
    ]);

    const projectById = new Map(relatedProjects.map((project) => [project.id, project]));
    const taskById = new Map(relatedTasks.map((task) => [task.id, task]));
    const recentActivity = activityLogs
      .flatMap((activity) => {
        const target =
          activity.entityType === "PROJECT"
            ? projectById.get(activity.entityId)
            : activity.entityType === "TASK"
              ? taskById.get(activity.entityId)
              : activity.entityType === "COMMENT"
                ? taskById.get(getTaskIdFromMetadata(activity.metadata) ?? "")
                : undefined;

        if (!target) return [];
        return [{
          id: activity.id,
          action: activity.action,
          entityType: activity.entityType,
          createdAt: activity.createdAt,
          actor: activity.actor,
          metadata: activity.metadata,
          Target: target
        }];
      })
      .slice(0, 8);

    const taskCountByStatus = new Map(
      taskCounts.map(({ status, _count }) => [status, _count._all]),
    );

    const inProgressTasks = taskCountByStatus.get("IN_PROGRESS") ?? 0;
    const completedTasks = taskCountByStatus.get("DONE") ?? 0;
    const activeTasks = [...taskCountByStatus.entries()]
      .filter(([status]) => status !== "DONE")
      .reduce((total, [, count]) => total + count, 0);

    const workspaceDetails = {
      ...workspace,
      stats: {
        projectCount,
        activeTasks,
        inProgressTasks,
        completedTasks,
      },
      recentProjects,
      recentActivity,
    };

    return res.status(200).json({ workspaceDetails });
  } catch (error: unknown) {
    console.error("Failed to get workspace details:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};


export const updateWorkspace: RequestHandler = async (req, res) => {
  const workspaceIdResult = z.string().uuid().safeParse(req.params.workspaceId);
  if (!workspaceIdResult.success) {
    res.status(400).json({ message: "Invalid workspace ID" });
    return;
  }

  const bodyResult = workspaceSchema.safeParse(req.body);
  if (!bodyResult.success) {
    res.status(400).json({
      message: "Validation failed",
      errors: bodyResult.error.issues,
    });
    return;
  }

  try {
    const userId = res.locals.userId;
    if (typeof userId !== "string") {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const workspaceId = workspaceIdResult.data;
    const membership = await prisma.membership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId,
        },
      },
      select: { role: true, status: true },
    });

    if (
      !membership ||
      membership.status !== "ACTIVE" ||
      (membership.role !== "OWNER" && membership.role !== "ADMIN")
    ) {
      res.status(403).json({ message: "You cannot update this workspace" });
      return;
    }

    const workspace = await prisma.workspace.update({
      where: { id: workspaceId },
      data: bodyResult.data,
    });

    return res.status(200).json({
      message: "Workspace updated successfully",
      workspace,
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      res.status(409).json({ message: "A workspace with this name already exists" });
      return;
    }

    console.error("Failed to update workspace:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};


export const deleteWorkspace: RequestHandler = async (req, res) => {
  const workspaceIdResult = z.string().uuid().safeParse(req.params.workspaceId);
  
  if (!workspaceIdResult.success) {
    res.status(400).json({ message: "Invalid workspace ID" });
    return;
  }

  try {
    const requesterId = res.locals.userId;
    if (typeof requesterId !== "string") {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const workspaceId = workspaceIdResult.data;

    const membership = await prisma.membership.findUnique({
      where: {
        workspaceId_userId: {
          userId: requesterId,
          workspaceId,
        },
      },
      select: { role: true, status: true },
    });

    if (
      !membership ||
      membership.status !== "ACTIVE" ||
      membership.role !== "OWNER"
    ) {
      res.status(403).json({ message: "Only an active workspace owner can delete this workspace" });
      return;
    }

    await prisma.workspace.delete({
      where: { id: workspaceId },
    });

    return res.status(200).json({ message: "Workspace deleted successfully" });
  } catch (error: unknown) {
    console.error("Failed to delete workspace:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};


export const leavemembershipOfWorkspace: RequestHandler= async (req,res)=> {
  const workspaceIdParams= z.string().uuid().safeParse(req.params.workspaceId);
  if(!workspaceIdParams.success){
    return res.status(400).json({message: "Invalid workspace ID"});
  };

  try {
    const requesterId= res.locals.userId;
    const workspaceId= workspaceIdParams.data;

    if (typeof requesterId !== "string") {
      res.status(401).json({ message: "Unauthorized" });
      return;
    };

    const memberships= await prisma.membership.findUnique({
      where: {
        workspaceId_userId:{
          workspaceId,
          userId: requesterId
        }
      },
      select: {role: true, status: true}
    });

    if(!memberships || memberships.status !== "ACTIVE" || (memberships.role !== "MEMBER" && memberships.role !== "ADMIN")){
      res.status(400).json({message: "Only an active workspace admin or member can leave this workspace"});
      return;
    };

  await prisma.membership.delete({
      where: {
        workspaceId_userId:{
          workspaceId,
          userId: requesterId
        }
      },
  });

    return res.status(200).json({message: "You have successfully left the workspace."});

  } catch (error) {
    return res.status(500).json({message: "Internal server error!"})
  }
}
