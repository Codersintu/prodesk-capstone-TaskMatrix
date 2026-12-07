import z from "zod";
import { fetchBackend } from "../../../../../../lib/http/server";

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ memberId: string }> },
) {
    try {
    const { memberId } = await params;
    const memberIdResult = z.string().uuid().safeParse(memberId);

    if (!memberIdResult.success) {
        return new Response(JSON.stringify({ message: "Invalid member ID" }), { status: 400 });
    }

    
        const response= await fetchBackend(`/api/memberships/${encodeURIComponent(memberId)}/delete`,{
            method: "DELETE",
        });

        return new Response(await response.text(), { status: response.status });
    } catch (error) {
        return new Response(JSON.stringify({ message: "Error removing member" }), { status: 500 });
    }

}