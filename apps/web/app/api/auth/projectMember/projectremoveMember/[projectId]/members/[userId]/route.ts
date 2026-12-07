import z from "zod";
import { fetchBackend } from "../../../../../../../../lib/http/server";

export async function DELETE(request: Request, {params}:{params: Promise<{projectId: string, userId: string}>}) {
    const {projectId, userId}= await params;

    const parsedprojectId= z.string().uuid().safeParse(projectId);
    const parseduserId= z.string().uuid().safeParse(userId);

    if(!parsedprojectId.success || !parseduserId.success){
     return Response.json({ message: "Invalid project ID or userId" }, { status: 400 });
    }

    const response= await fetchBackend(`/api/projects/${projectId}/members/${userId}`,{
        method: "DELETE"
    });
     
    return Response.json(await response.json(), { status: response.status });
}