// get invitation request
export type InvitationSummary = {
  id: string;
  createdAt: string;
  role: string;
  status: string;
  workspace: WorkspaceSummary;
  invitedBy: InvitedBySummary | null;
};

export type WorkspaceSummary = {
  id: string;
  name: string;
  description?: string | null;
};

export type InvitedBySummary = {
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
};

export async function getInvitation(): Promise<InvitationSummary[]> {
  const response = await fetch("/api/auth/Invitemember");
  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.message ?? result?.error ?? "Unable to load Invitation.",
    );
  }

  return result.invitations;
}



// workspace fetch request

export type WorkspaceMemberSummary={
  id: string;
  name: string;
  memberships: MembershipSummary[];
  currentUserRole: "OWNER" | "ADMIN" | "MEMBER" | null;
};

export type MembershipSummary = {
  id: string;
  status: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  joinedAt: string | null;
  user: UserSummary;
};

export type UserSummary = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
};

export async function getWorkspaceMember(): Promise<WorkspaceMemberSummary[]> {
  const response= await fetch("/api/auth/workspace",{method:"GET"});
  const result= await response.json();

    if (!response.ok) {
    throw new Error(
      result?.message ?? result?.error ?? "Unable to load workspace member.",
    );
  }

    return result.allWorkspace;
}


// get project request
export type ProjectCreator = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
};

export type ProjectMemberSummary = {
  user: UserSummary;
};

export type ProjectSummary = {
  id: string;
  name: string;
  description: string | null;
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
  deadline: string | null;
  createdBy: ProjectCreator;
  members?: ProjectMemberSummary[];
};

export type ProjectListResponse = {
  projects: ProjectSummary[];
  currentUserRole: "OWNER" | "ADMIN" | "MEMBER" | null;
};

export type TaskSummary = {
  id: string;
  title: string;
  description: string | null;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  dueDate: string | null;
  assignees: { user: UserSummary }[];
};

export type ProjectTaskListResponse = {
  tasks: TaskSummary[];
};

export async function getAllProject(
  workspaceId: string,
): Promise<ProjectListResponse> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(workspaceId)}`,
    { cache: "no-store" },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.message ?? result?.error ?? "Unable to load projects.",
    );
  }
 
  return result as ProjectListResponse;
}


//  get all task by projectId
export async function getTasksByProject(
  projectId: string,
): Promise<ProjectTaskListResponse> {
  const response = await fetch(
    `/api/auth/task/${encodeURIComponent(projectId)}`,
    { cache: "no-store" },
  );
  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.message ?? result?.error ?? "Unable to load project tasks.",
    );
  }

  return result as ProjectTaskListResponse;
}


// add projectMember request
export async function addProjectMember(
  projectId: string,
  userIds: string[],
): Promise<void> {
  const response = await fetch(
    `/api/auth/projectMember/projectaddMember/${encodeURIComponent(projectId)}/members`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: userIds }),
    },
  );
  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.message ?? result?.error ?? "Unable to add project members.",
    );
  }
}


//  remove projectMember
export async function removeprojectMember(
  projectId: string,
  userId: string
):Promise<void> {
  const response= await fetch(`/api/auth/projectMember/projectremoveMember/${projectId}/members/${userId}`,{
    method: "DELETE"
  }
  );
  const result= await response.json();

  if(!response.ok){
    throw new Error(
      result?.message ?? result?.error ?? "Unable to remove project members.",
    );
  };
}


//  createTask request
export type CreateTaskInput = {
  projectId: string;
  title: string;
  description?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status?: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  startDate: string | null;
  dueDate?: string | null;
  assigneeIds: string[];
};

export async function createTask(input: CreateTaskInput): Promise<void> {
  const response = await fetch("/api/auth/task", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.message ?? result?.error ?? "Unable to create task.");
  }
}

// update task status

export type updateTaskInput = {
  id: string;
  title: string;
  status?: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  startDate: string | null;
  dueDate?: string | null;
  updatedAt: string;
};

export async function updateTaskStatus(
  taskId: string,
  status: TaskSummary["status"],
): Promise<void> {
  const response = await fetch(
    `/api/auth/task/update/${encodeURIComponent(taskId)}`,
    {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.message ?? result?.error ?? "Unable to update task status.",
    );
  }
}

export async function removeMemberFromWorkspace(membershipId: string): Promise<void> {
  try {
    const response= await fetch(`/api/auth/Invitemember/removeMember/${encodeURIComponent(membershipId)}`,{
      method: "DELETE",
    });
    const result= await response.json();

    if(!response.ok){
      throw new Error(
        result?.message ?? result?.error ?? "Unable to remove member from workspace.",
      );
    }
     return result;
  } catch (error) {
    throw new Error(
      (error as Error)?.message ?? "Error removing member from workspace."
    );
  }
}

export async function updateMemberFromWorkspace(
  membershipId: string,
  data: { role: "ADMIN" | "MEMBER" },
): Promise<{ membership: MembershipSummary }> {
  try {
    const response= await fetch(`/api/auth/Invitemember/updateMember/${encodeURIComponent(membershipId)}`,{
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result= await response.json();

    if(!response.ok){
      throw new Error(
        result?.message ?? result?.error ?? "Unable to update member from workspace.",
      );
    }
      return result as { membership: MembershipSummary };
  } catch (error) {
    throw new Error(
      (error as Error)?.message ?? "Error updating member from workspace."
    );
  }
}

export type WorkspaceOverview = {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  memberships:{
    id: string
  }[],
  stats: {
    projectCount: number;
    activeTasks: number;
    inProgressTasks: number;
    completedTasks: number;
  };
  recentProjects: Array<{
    id: string;
    name: string;
    description: string | null;
    status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
    createdAt: string;
    _count: { tasks: number };
  }>;
  recentActivity: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
    actor: { id: string; name: string | null; image: string | null } | null;
    target: {id: string; name: string | null} | null;
    metadata: {projectId: string | null; userId: string | null};
  }>;
};

export async function getWorkspaceDetails(
  workspaceId: string,
): Promise<WorkspaceOverview> {
  try {
    const response = await fetch(
      `/api/auth/overView/${encodeURIComponent(workspaceId)}`,
      {
      method: "GET",
      },
    );
    const result = await response.json();
    if (!response.ok) {
      throw new Error(
        result?.message ?? "Error fetching workspace details.",
      );
    }
    return result.workspaceDetails as WorkspaceOverview;
  } catch (error) {
    throw new Error(
      (error as Error)?.message ?? "Error fetching workspace details."
    );
  }
}

