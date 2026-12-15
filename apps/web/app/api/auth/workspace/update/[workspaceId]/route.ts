import { fetchBackend } from "@/lib/http/server";
import z from "zod";

export async function PUT(request: Request, {params}: {params: Promise<{workspaceId: string}>}){
    const { workspaceId }= await params;
    const parsedworkspaceId= z.string().uuid().safeParse(workspaceId);
    if(!parsedworkspaceId.success){
        return Response.json({ message: "Invalid workspace ID." }, { status: 400 });
    };

    const body = await request.text();

    const response = await fetchBackend(
        `/api/workspace/update/${encodeURIComponent(parsedworkspaceId.data)}`,
        {
            method: "PUT",
            headers: { "Content-Type": request.headers.get("content-type") ?? "application/json" },
            body,
        },
    );

    return Response.json(await response.json(), { status: response.status });
}