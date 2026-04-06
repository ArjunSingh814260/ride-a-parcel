import { ApiSettingsPanel } from "@/components/ApiSettingsPanel";
import { LoginPanel } from "@/components/LoginPanel";
import { DeviceRegistrationPanel } from "@/components/DeviceRegistrationPanel";
import { AdminSendPanel } from "@/components/AdminSendPanel";
import { NotificationsListPanel } from "@/components/NotificationsListPanel";

export const App = () => {
  return (
    <div className="min-h-screen px-4 py-8 sm:px-6">
      <header className="mx-auto max-w-4xl">
        <h1 className="text-2xl font-bold tracking-tight text-white">RidePack notification tester</h1>
        <p className="mt-1 text-slate-400">
          Vite + React + RTK Query against <code className="text-emerald-400">/api</code>. Run backend on
          :3000, then <code className="text-emerald-400">cd frontend && npm run dev</code>.
        </p>
      </header>

      <main className="mx-auto mt-8 flex max-w-4xl flex-col gap-6">
        <ApiSettingsPanel />
        <LoginPanel />
        <DeviceRegistrationPanel />
        <AdminSendPanel />
        <NotificationsListPanel />
      </main>
    </div>
  );
};
