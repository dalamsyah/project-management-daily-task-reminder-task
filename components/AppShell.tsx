"use client";

import { StoreProvider, useStore } from "@/lib/store";
import Sidebar from "./layout/Sidebar";
import Header from "./layout/Header";
import BoardView from "./board/BoardView";
import ListView from "./views/ListView";
import TableView from "./views/TableView";
import { HomeView, InboxView, MyTasksView } from "./views/OtherViews";
import TaskModal from "./task/TaskModal";

function Content() {
  const { state, loaded } = useStore();
  if (!loaded) return null;
  const { nav, view } = state;

  let body: React.ReactNode;
  if (nav.type === "project") {
    if (!state.projects.some((p) => p.id === nav.id)) body = <HomeView />;
    else if (view === "board") body = <BoardView projectId={nav.id} />;
    else if (view === "list") body = <ListView projectId={nav.id} />;
    else body = <TableView projectId={nav.id} />;
  } else if (nav.type === "inbox") body = <InboxView />;
  else if (nav.type === "mytasks") body = <MyTasksView />;
  else body = <HomeView />;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="min-h-0 flex-1 overflow-auto">{body}</main>
      </div>
      <TaskModal />
    </div>
  );
}

export default function AppShell() {
  return (
    <StoreProvider>
      <Content />
    </StoreProvider>
  );
}
