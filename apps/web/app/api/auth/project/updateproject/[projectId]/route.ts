import z from "zod";
import { fetchBackend } from "../../../../../../lib/http/server";

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ projectId: string }> },
) {
try {
    const { projectId } = await params;
    const projectIdResult = z.string().uuid().safeParse(projectId);

    if (!projectIdResult.success) {
      return new Response(JSON.stringify({ error: "Invalid projectId" }), { status: 400 });
    }

    const projectData = await request.json();

    const response = await fetchBackend(`/api/projects/${projectId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(projectData)
    });

    return Response.json(await response.json(), { status: response.status });
} catch (error) {
    return new Response(JSON.stringify({ error: "Failed to update project" }), { status: 500 });
}
}