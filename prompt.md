## RequestHandler
This is a TypeScript type provided by Express.
It tells TypeScript:

"This function should follow the structure of an Express request handler."
It gives you type checking and autocomplete for req and res.

 ## req --------->	Incoming request from frontend
 ## res ---------> response sent back to frontend

 ## findUnique() means
 It searches for exactly one record using a unique field or unique combination of fields.

 Remember, findUnique() returns null if no matching project exists.

 findMany() retrieves multiple matching records

 ## What is ?.(optional chaining)
 It's called optional chaining.
 for example:
 workspaceMembership?.status==> "If workspaceMembership exists, access its status. Otherwise, return undefined."


 ## 403 means Forbidden.

Difference:
- 401: You are not authenticated.
- 403: You are authenticated, but you don't have permission.


## db query explain
const projectAssignees = await prisma.projectMember.findMany({
                where: {
                    projectId,
                    userId: { in: assigneeIds }, //
                    user: {
                        memberships: {
                            some: {
                                workspaceId: project.workspaceId,
                                status: "ACTIVE",
                            },
                        },
                    },
                },
                select: { userId: true },
});