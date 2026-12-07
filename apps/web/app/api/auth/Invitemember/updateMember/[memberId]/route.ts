import z from "zod";
import { fetchBackend } from "../../../../../../lib/http/server";

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ memberId: string }> },
) {
    try {
        const { memberId } = await params;
        const memberIdResult = z.string().uuid().safeParse(memberId)
        if (!memberIdResult.success) {
            return new Response(JSON.stringify({ message: "Invalid member ID" }), { status: 400 });
        }

        const body = z
            .object({ role: z.enum(["ADMIN", "MEMBER"]) })
            .safeParse(await request.json());

        if (!body.success) {
            return Response.json({ message: "Invalid member role" }, { status: 400 });
        }

        const response = await fetchBackend(`/api/memberships/${encodeURIComponent(memberId)}/update`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body.data)
        });

        return Response.json(await response.json(), { status: response.status });
    } catch (error) {
        return new Response(JSON.stringify({ message: "Error updating member" }), { status: 500 });
    }
}