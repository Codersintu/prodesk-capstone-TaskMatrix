import { useState } from "react";
import SettingsTabsNames, { settingTabViewNames } from "./SettingsTabsNames";
import GeneralPage from "./settingTabs/GeneralPage";
import MembersPage from "./settingTabs/MembersPage";
import DangerZone from "./settingTabs/DangerZone";

export default function SettingPage({workspaceId}:{workspaceId: string}){
    const [activeView,setActiveView]=useState<settingTabViewNames>("General");

    const pageByView={
       General: GeneralPage,
       Members: MembersPage,
       DangerZone: DangerZone
    }

    const ActiveSettingPage= pageByView[activeView];


  return (
    <section className="flex h-full min-h-0 max-w-full justify-center overflow-hidden text-white">
        <div className="flex h-full min-h-0 w-full max-w-5xl flex-col p-5">
        <nav aria-label="Breadcrumb" className="mb-2 shrink-0 text-[10px] text-[#8a8a8a]">
        Workspace <span className="mx-1">/</span>{" "}
        <span className="text-[#b8b8b8]">Settings</span>
        </nav>

        <header className="mb-5 flex shrink-0 items-start justify-between gap-4">
        <div>
          <h1 id="projects-heading" className="text-3xl font-semibold">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[#a3a3a3]">
            Manage your workspace settings and preferences.
          </p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col">
          <SettingsTabsNames activeView={activeView} onViewchange={setActiveView}/>

          <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain" aria-label="Workspace settings">
             {ActiveSettingPage && <ActiveSettingPage workspaceId={workspaceId}/>}
          </main>  
      </div>

        </div>
    </section>
  )
}

