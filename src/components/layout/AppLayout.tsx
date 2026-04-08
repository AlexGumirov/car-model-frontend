import { Outlet } from "react-router-dom";
import Navigation from "./Navigation";

interface AppLayoutProps {
  role: "SPECIALIST" | "EXPERT";
}

export default function AppLayout({ role }: AppLayoutProps) {
  const roleLabel = role === "EXPERT" ? "Режим эксперта" : "Режим специалиста";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__header">
          <div className="sidebar__brand-mark" aria-hidden="true">
            GT
          </div>
          <div>
            <h1>Track Garage</h1>
            <p>Классификатор моделей спортивных автомобилей</p>
          </div>
        </div>
        <div className="sidebar__role-chip">{roleLabel}</div>

        <Navigation role={role} />
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
