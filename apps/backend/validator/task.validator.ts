import z from "zod";

export const taskSchema=z.object({
    projectId:z.string().uuid(),
    assigneeIds: z.array(z.string().uuid()).max(50)
        .refine((ids) => new Set(ids).size === ids.length, {
            message: "Assignee IDs must not contain duplicates",
        })
        .optional()
        .default([]),
    title : z.string().trim().min(2).max(100),
    description: z.string().trim().nullable().optional(),
    priority:z.enum(["LOW", "MEDIUM","HIGH", "URGENT"]).optional(),
    status: z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]).optional(),
    startDate: z.coerce.date().nullable().optional(),
    dueDate: z.coerce.date().nullable().optional()
})

export const updateTaskStatusSchema = z.object({
  status: z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]),
});

export type updateTaskStatusInput = z.infer<typeof updateTaskStatusSchema>
export type taskInput = z.infer<typeof taskSchema>

