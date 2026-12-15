import { fetchBackend } from "@/lib/http/server";
import z from "zod";

export async function DELETE(request: Request, {params}:{params: Promise<{workspaceId: string}>}){
    try {
    
    const {workspaceId}= await params;
    const workspaceIdvalidate=z.string().uuid().safeParse(workspaceId);
    if(!workspaceIdvalidate.success){
        return Response.json({message:"Invalid workspaceId"}, {status:400});
    }

    const response= await fetchBackend(`/api/workspace/delete/${encodeURIComponent(workspaceIdvalidate.data)}`,{
        method:"DELETE",
    });

    return Response.json(await response.json(), {status:response.status})

    } catch (error:unknown) {
        return Response.json({message: error instanceof Error ? error.message : "Internal server error"}, {status:500})
    }
}