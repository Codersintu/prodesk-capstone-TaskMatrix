"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import KanbanBoard from "./main/Task/KanbanBoard";
import MemberPage from "./main/member/MemberPage";
import Overview from "./main/Overview";
import ProjectPage from "./main/project/ProjectPage";
import type { WorkspaceView } from "./Sidebar";
import InvitationPage from "./main/Invitation/InvitationPage";
import SettingPage from "./main/setting/SettingPage";

type WorkspaceSummary = {
    id: string;
    name: string;
};

export default function Workspace({
    workspace,
    workspaces,
}: {
    workspace: WorkspaceSummary;
    workspaces: WorkspaceSummary[];
}) {
    const [activeView, setActiveView] = useState<WorkspaceView>("overview");
    const pageByView = {
        overview: Overview,
        tasks: KanbanBoard,
        projects: ProjectPage,
        members: MemberPage,
        Invite: InvitationPage,
        setting: SettingPage
    };
    const ActivePage = pageByView[activeView];

    return (
        <div className="flex h-dvh flex-col overflow-hidden">
            <div className="shrink-0">
                <Topbar workspace={workspace} workspaces={workspaces} />
            </div>
            <div className="mt-3 flex min-h-0 flex-1 overflow-hidden">
                <Sidebar activeView={activeView} onViewChange={setActiveView} />
                <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden" aria-label="Workspace content">
                    {ActivePage && <ActivePage workspaceId={workspace.id} />}
                </main>
            </div>
        </div>
    )
};

