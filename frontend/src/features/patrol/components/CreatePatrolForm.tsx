import { useState } from "react";
import { createPatrol, type PatrolConfig } from "../../../api/patrol";
import { PatrolForm } from "./PatrolForm";

// ---- 创建表单 ----

export function CreatePatrolForm({
  onCreated,
  onCancel,
}: {
  onCreated: (p: PatrolConfig) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [schedule, setSchedule] = useState("0 */6 * * *");
  const [prompt, setPrompt] = useState("");
  const [severity, setSeverity] = useState("warning");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    setBusy(true);
    try {
      const p = await createPatrol({ name, schedule, prompt, severity });
      onCreated(p);
    } catch {
      /* */
    }
    setBusy(false);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 md:px-10 py-8">
        <h1 className="text-[20px] font-semibold text-[var(--color-text)] mb-6">
          新建巡检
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
            {busy ? "创建中…" : "创建"}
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
