import { z } from "zod";
import { fetchBackend } from "../../../../../lib/http/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const parsedProjectId = z.string().uuid().safeParse(projectId);

  if (!parsedProjectId.success) {
    return Response.json({ message: "Invalid project ID." }, { status: 400 });
  }

  const response = await fetchBackend(
    `/api/getTask/${encodeURIComponent(parsedProjectId.data)}`,
    { method: "GET" },
  );

  return Response.json(await response.json(), { status: response.status });
}
