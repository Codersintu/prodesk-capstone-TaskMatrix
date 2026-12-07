import z from "zod";
import { fetchBackend } from "../../../../../lib/http/server";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ workspaceId: string }> },
) {
    try {
        const {workspaceId} = await params;

        const workspaceIdResult = z.string().uuid().safeParse(workspaceId);
        if (!workspaceIdResult.success) {
            return new Response(JSON.stringify({ message: "Invalid workspace ID" }), { status: 400 });
        }

        const response= await fetchBackend(`/api/workspacedetails/${encodeURIComponent(workspaceId)}`, {
            method: "GET"
        });
        
        const data = await response.json();
        return new Response(JSON.stringify(data), { status: response.status });
    } catch (error) {
        console.error("Failed to fetch workspace overview:", error);
        return new Response(JSON.stringify({ message: "Error fetching workspace details" }), { status: 500 });
    }
}