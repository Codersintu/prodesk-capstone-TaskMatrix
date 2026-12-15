import { fetchBackend } from "@/lib/http/server";
import z from "zod";

export async function PUT(request: Request, {params}:{params: Promise<{workspaceId: string}>}) {
    const {workspaceId}= await params;
    const workspaceIdvalidate= z.string().uuid().safeParse(workspaceId);

    if(!workspaceIdvalidate.success){
       return Response.json({message: "Invalid workspace ID"}, {status:400});
    }

    const body= await request.text();

    const response= await fetchBackend(`/api/memberships/transfer/${encodeURIComponent(workspaceIdvalidate.data)}`,{
        method: "PUT",
        headers: {"content-type": "application/json"},
        body
    })

    return Response.json(await response.json(), {status: response.status});
}