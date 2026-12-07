import z from "zod";
import { fetchBackend } from "../../../../../../lib/http/server";

export async function DELETE(request: Request, {params}:{params: Promise<{projectId: string}>}) {
    const {projectId}= await params;

    const parsedprojectId= z.string().uuid().safeParse(projectId);

    if(!parsedprojectId.success){
     return Response.json({ message: "Invalid project ID" }, { status: 400 });
    }

    const response= await fetchBackend(`/api/projects/${projectId}`,{
        method: "DELETE"
    });
     
    return Response.json(await response.json(), { status: response.status });
}
