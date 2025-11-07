"use client";

import { FormEvent, useMemo, useState } from "react";
import { PlannerRequest, PlannerResponse } from "@/lib/types";

interface PlannerFormProps {
  onPlan: (plan: PlannerResponse) => void;
}

const DEFAULT_FORM: PlannerRequest = {
  startTime: "07:30",
  endTime: "21:00",
  energyLevel: "medium",
  tasks:
    "Deep product design sprint - 120m\nTeam sync + async follow-ups - 60m\nInbox + admin triage - 45m\nClient proposal draft - 90m\nMovement session or walk - 30m",
  focusAreas: "Move the proposal forward\nProtect deep work momentum",
  notes: "Remember to prep talking points for the sync",
  wantsWellness: true
};

export function PlannerForm({ onPlan }: PlannerFormProps) {
  const [formState, setFormState] = useState<PlannerRequest>(DEFAULT_FORM);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const daySpan = useMemo(() => {
    const minutes =
      toMinutes(formState.endTime) - toMinutes(formState.startTime);
    if (Number.isNaN(minutes) || minutes <= 0) return null;
    const hours = minutes / 60;
    return `${hours.toFixed(hours % 1 === 0 ? 0 : 1)}h day`;
  }, [formState.endTime, formState.startTime]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState)
      });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload?.message ?? "Unable to generate plan.");
      }
      const plan = (await response.json()) as PlannerResponse;
      onPlan(plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="planner-form" onSubmit={handleSubmit}>
      <header className="planner-header">
        <div>
          <p className="eyebrow">Daily rhythm designer</p>
          <h1>Craft a day that matches your energy</h1>
          <p className="lede">
            Describe what&apos;s on deck and how you feel today—this bot
            composes a supportive rhythm with focus blocks, breaks, and mindful
            guardrails.
          </p>
        </div>
        <button disabled={isLoading} type="submit">
          {isLoading ? "Designing..." : "Generate my day"}
        </button>
      </header>

      <section className="field-grid">
        <div className="field-group">
          <label htmlFor="startTime">
            Start time <span>(24h)</span>
          </label>
          <input
            id="startTime"
            max="23:59"
            min="04:00"
            name="startTime"
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                startTime: event.target.value
              }))
            }
            type="time"
            value={formState.startTime}
          />
        </div>

        <div className="field-group">
          <label htmlFor="endTime">
            End time <span>(24h)</span>
          </label>
          <input
            id="endTime"
            max="23:59"
            min="08:00"
            name="endTime"
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                endTime: event.target.value
              }))
            }
            type="time"
            value={formState.endTime}
          />
          {daySpan && <p className="hint">{daySpan}</p>}
        </div>

        <div className="field-group">
          <label htmlFor="energyLevel">Energy signal</label>
          <select
            id="energyLevel"
            name="energyLevel"
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                energyLevel: event.target.value as PlannerRequest["energyLevel"]
              }))
            }
            value={formState.energyLevel}
          >
            <option value="high">High gear</option>
            <option value="medium">Steady</option>
            <option value="low">Gentle</option>
          </select>
        </div>
      </section>

      <section className="field-stack">
        <label htmlFor="tasks">What&apos;s on your plate?</label>
        <p className="hint">
          One per line. Optionally add durations like <strong>90m</strong> or{" "}
          <strong>1.5h</strong>.
        </p>
        <textarea
          autoComplete="off"
          id="tasks"
          name="tasks"
          onChange={(event) =>
            setFormState((prev) => ({ ...prev, tasks: event.target.value }))
          }
          placeholder="Write the sales deck - 90m"
          rows={6}
          value={formState.tasks}
        />
      </section>

      <section className="field-stack">
        <label htmlFor="focusAreas">What matters most?</label>
        <p className="hint">
          A few bullet thoughts or intentions help the bot prioritise.
        </p>
        <textarea
          autoComplete="off"
          id="focusAreas"
          name="focusAreas"
          onChange={(event) =>
            setFormState((prev) => ({
              ...prev,
              focusAreas: event.target.value
            }))
          }
          placeholder="Ship landing page refresh"
          rows={4}
          value={formState.focusAreas}
        />
      </section>

      <section className="field-stack">
        <label htmlFor="notes">Context or constraints</label>
        <textarea
          autoComplete="off"
          id="notes"
          name="notes"
          onChange={(event) =>
            setFormState((prev) => ({ ...prev, notes: event.target.value }))
          }
          placeholder="Pick up groceries at 18:30"
          rows={3}
          value={formState.notes}
        />
      </section>

      <label className="switch">
        <input
          checked={formState.wantsWellness}
          name="wantsWellness"
          onChange={(event) =>
            setFormState((prev) => ({
              ...prev,
              wantsWellness: event.target.checked
            }))
          }
          type="checkbox"
        />
        <span role="presentation" />
        <div className="switch-copy">
          <strong>Blend in wellbeing nudges</strong>
          <p className="hint">
            Movement, hydration, and transitions to prevent burnout.
          </p>
        </div>
      </label>

      {error && <p className="form-error">{error}</p>}
    </form>
  );
}

function toMinutes(time: string) {
  const [hours, minutes] = time.split(":");
  return parseInt(hours || "0", 10) * 60 + parseInt(minutes || "0", 10);
}
