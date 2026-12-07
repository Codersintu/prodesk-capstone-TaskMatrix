import { z } from "zod";

export const projectMemberSchema = z.object({
  userId: z
    .array(z.string().uuid())
    .min(1)
    .max(50)
    .refine((userIds) => new Set(userIds).size === userIds.length, {
      message: "Member IDs must not contain duplicates",
    }),
});
