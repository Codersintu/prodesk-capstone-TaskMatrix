import { z } from "zod";
import { fetchBackend } from "../../../../../../lib/http/server";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ taskId: string }> },
) {
  const { taskId } = await params;
  const parsedtaskId = z.string().uuid().safeParse(taskId);

  if (!parsedtaskId.success) {
    return Response.json({ message: "Invalid task ID." }, { status: 400 });
  }

  const body = z
    .object({
      status: z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]),
    })
    .safeParse(await request.json());

  if (!body.success) {
    return Response.json({ message: "Invalid task status." }, { status: 400 });
  }

  const response = await fetchBackend(
    `/api/task/${encodeURIComponent(parsedtaskId.data)}/status`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body.data),
    },
  );

  return Response.json(await response.json(), { status: response.status });
}
