import { fetchBackend } from "../../../../lib/http/server";
import { z } from "zod";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ workspaceId: string }> },
) {
  const { workspaceId } = await params;
  const parsedWorkspaceId = z.string().uuid().safeParse(workspaceId);

  if (!parsedWorkspaceId.success) {
    return Response.json({ message: "Invalid workspace ID." }, { status: 400 });
  }

  const response = await fetchBackend(
    `/api/${encodeURIComponent(parsedWorkspaceId.data)}/getProject`,
    { method: "GET" },
  );

  return Response.json(await response.json(), { status: response.status });
}
