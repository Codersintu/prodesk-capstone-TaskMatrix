import z from "zod";
import { fetchBackend } from "../../../../../../lib/http/server";

export async function POST(
    request: Request,
    { params }: { params: Promise<{ declineId: string }> },
) {
    try {
        const { declineId } = await params;
        const declineIdResult = z.string().uuid().safeParse(declineId);

        if (!declineIdResult.success) {
            return new Response(JSON.stringify({ message: "Invalid decline ID" }), { status: 400 });
        }
        
        const response= await fetchBackend(`/api/memberships/${encodeURIComponent(declineId)}/invitations/decline`,{
            method: "POST",
        });

        return new Response(await response.text(), { status: response.status });


    } catch (error) {
        return new Response(JSON.stringify({ message: "Error declining invitation" }), { status: 500 });
    }
}