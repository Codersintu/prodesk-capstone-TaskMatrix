import { fetchBackend } from "@/lib/http/server";
import z from "zod";

export async function DELETE(request: Request, {params}: {params: Promise<{workspaceId: string}>}){
    try {
        const { workspaceId }= await params;

        const workspaceIdValidate= z.string().uuid().safeParse(workspaceId);

        if(!workspaceIdValidate.success){
            return Response.json({message: "Invalid workspace ID"}, {status: 400});
        };

        const response= await fetchBackend(`/api/workspace/leavemembership/${encodeURIComponent(workspaceIdValidate.data)}`,{
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
        });

        return Response.json(await response.json(), {status: response.status});

    } catch (error: unknown) {
       console.error("Failed to leave workspace:", error);
       return Response.json({message: "Internal server error"}, {status: 500});
    }
}