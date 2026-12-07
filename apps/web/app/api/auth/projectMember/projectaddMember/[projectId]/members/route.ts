import { z } from "zod";
import { fetchBackend } from "../../../../../../../lib/http/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const parsedProjectId = z.string().uuid().safeParse(projectId);

  if (!parsedProjectId.success) {
    return Response.json({ message: "Invalid project ID." }, { status: 400 });
  }

  const payload = z
    .object({
      userId: z
        .array(z.string().uuid())
        .min(1)
        .max(50)
        .refine((userIds) => new Set(userIds).size === userIds.length),
    })
    .safeParse(await request.json());

  if (!payload.success) {
    return Response.json(
      { message: "Invalid project member." },
      { status: 400 },
    );
  }

  const response = await fetchBackend(
    `/api/projects/${encodeURIComponent(parsedProjectId.data)}/members`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload.data),
    },
  );

  return Response.json(await response.json(), { status: response.status });
}
