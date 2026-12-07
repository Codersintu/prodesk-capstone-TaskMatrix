import { z, object, string } from "zod";

export const createUserSchema = object({
  email: z
    .string({ error: "Email is required" })
    .min(1, "Email is required")
    .email("Invalid email address"),

  password: string({ error: "Password is required" })
    .min(6, "Password must be at least 6 characters long")
    .max(32, "Password must be at most 32 characters long"),
});

export const loginUserSchema = object({
  email: z
    .string({ error: "Email is required" })
    .min(1, "Email is required")
    .email("Invalid email or password"),
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required"),
});

export const workspaceSchema = z.object({
  name: z
    .string({ error: "Workspace name is required" })
    .trim()
    .min(2, "Workspace name must be at least 2 characters")
    .max(20, "Workspace name must be at most 100 characters"),

  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .optional(),
});

export const InvitationSchema = z.object({
  email: z.string({ error: "email is required" }).email("Invalid email"),
});

export const projectModelSchema = z.object({
  workspaceId: z.string().uuid({ message: "Invalid workspace ID" }),
  name: z
    .string({ error: "project name is required" })
    .trim()
    .min(2, "Project name must be at least 2 characters")
    .max(100, "Project name must be at most 100 characters"),

  deadline: z.union([z.string().date(), z.literal("")]).optional(),

  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .optional(),

  status: z.enum(["ACTIVE", "COMPLETED", "ARCHIVED"]).optional(),

  projectMemberIds: z
    .array(z.string().uuid())
    .max(50)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Member IDs must not contain duplicates",
    })
    .optional()
    .default([]),
}); 

export const addMemberSchema= z.object({
    userId:z.string().uuid()
});

export const taskModelSchema = z.object({
  title: z
    .string({ error: "Task title is required" })
    .trim()
    .min(2, "Task title must be at least 2 characters")
    .max(100, "Task title must be at most 100 characters"),

  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .optional(),

  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]).optional(),
  startDate: z.union([z.string().date(), z.literal("")]),
  dueDate: z.union([z.string().date(), z.literal("")]),

  assigneeIds: z
    .array(z.string().uuid())
    .max(50)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Assignee IDs must not contain duplicates",
    })
    .optional()
    .default([]),
});

export type taskModelInput = z.input<typeof taskModelSchema>;
export type taskModelFormInput = z.output<typeof taskModelSchema>;
export type addMemberSchemaInput= z.infer<typeof addMemberSchema>;
export type ProjectModelFormInput = z.input<typeof projectModelSchema>;
export type projectModelInput = z.output<typeof projectModelSchema>;
export type InvitationInput = z.infer<typeof InvitationSchema>;
export type WorkspaceInput = z.infer<typeof workspaceSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
