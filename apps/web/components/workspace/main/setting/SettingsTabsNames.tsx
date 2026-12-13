
export type settingTabViewNames= "General" | "Members" | "DangerZone";
type settingTabsProps={
    activeView: settingTabViewNames,
    onViewchange: (view: settingTabViewNames)=> void
}

type TabsNameProps={
    label: string,
    view: settingTabViewNames,
    activeView: settingTabViewNames,
    onViewchange: (view: settingTabViewNames)=> void
}
function TabsName({label,view,activeView,onViewchange}: TabsNameProps){
    const active= activeView ===view;
    
    return(
        <button className={`text-gray-400 pb-2 ${active ? "border-b-2 border-b-blue-600 text-white" : null}`} type="button" onClick={()=> onViewchange(view)}>
            {label}
        </button>
    )

}


export default function SettingsTabsNames({activeView,onViewchange}: settingTabsProps){

    return (
        <div className="flex shrink-0 flex-col">
          <div className="flex items-center gap-10">
            <TabsName label="General" view="General" activeView={activeView} onViewchange={onViewchange} />
            <TabsName label="Members & permissions" view="Members" activeView={activeView} onViewchange={onViewchange}/>
            <TabsName label="Danger Zone" view="DangerZone" activeView={activeView} onViewchange={onViewchange} />
          </div>
           <span className="w-full flex border border-gray-500"></span>
        </div>
    )
}