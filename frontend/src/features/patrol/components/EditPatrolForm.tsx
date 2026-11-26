import { useState } from "react";
import { updatePatrol, type PatrolConfig } from "../../../api/patrol";
import { PatrolForm } from "./PatrolForm";

// ---- 编辑表单 ----

export function EditPatrolForm({
  patrol,
  onSaved,
  onCancel,
}: {
  patrol: PatrolConfig;
  onSaved: (p: PatrolConfig) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(patrol.name);
  const [schedule, setSchedule] = useState(patrol.schedule);
  const [prompt, setPrompt] = useState(patrol.prompt);
  const [severity, setSeverity] = useState(patrol.severity);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    setBusy(true);
    try {
      const p = await updatePatrol(patrol.id, {
        name,
        schedule,
        prompt,
        severity,
      });
      onSaved(p);
    } catch {
      /* */
    }
    setBusy(false);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 md:px-10 py-8">
        <h1 className="text-[20px] font-semibold text-[var(--color-text)] mb-6">
          编辑巡检
        </h1>
        <PatrolForm
          name={name}
          schedule={schedule}
          prompt={prompt}
          severity={severity}
          onNameChange={setName}
          onScheduleChange={setSchedule}
          onPromptChange={setPrompt}
          onSeverityChange={setSeverity}
        />
        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={busy || !name || !schedule || !prompt}
            className="orca-btn-primary"
          >
            {busy ? "保存中…" : "保存"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="orca-btn-secondary"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
}
