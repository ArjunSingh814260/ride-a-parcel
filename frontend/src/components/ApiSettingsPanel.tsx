import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setApiBaseUrl } from "@/store/settingsSlice";

export const ApiSettingsPanel = () => {
  const dispatch = useAppDispatch();
  const apiBaseUrl = useAppSelector((s) => s.settings.apiBaseUrl);
  const [draft, setDraft] = useState(apiBaseUrl);

  const handleApply = () => {
    dispatch(setApiBaseUrl(draft.trim() || "http://localhost:3000/api"));
  };

  return (
    <section
      className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
      aria-labelledby="api-settings-heading"
    >
      <h2 id="api-settings-heading" className="text-lg font-semibold text-white">
        API base URL
      </h2>
      <p className="mt-1 text-sm text-slate-400">
        Must match your RidePack API (default includes <code className="text-emerald-400">/api</code>). CORS
        allows Vite on port 5173.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="url"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-500/40 focus:ring-2"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="API base URL"
        />
        <button
          type="button"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
          onClick={handleApply}
        >
          Save
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">Current: {apiBaseUrl}</p>
    </section>
  );
};
