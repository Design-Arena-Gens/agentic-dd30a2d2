"use client";

import { PlannerResponse } from "@/lib/types";

interface PlanOutputProps {
  plan: PlannerResponse | null;
  isVisible: boolean;
}

export function PlanOutput({ plan, isVisible }: PlanOutputProps) {
  if (!plan) {
    return (
      <aside className="plan-placeholder">
        <h2>See your day, choreographed</h2>
        <p>
          Feed the bot a few tasks and intentions. It will weave a balanced flow
          of focus, collaboration, and recovery moments tailored to your
          energy.
        </p>
      </aside>
    );
  }

  return (
    <section className={`plan-output ${isVisible ? "visible" : ""}`}>
      <article className="plan-summary">
        <p className="eyebrow">Today&apos;s arc</p>
        <h2>{plan.summary}</h2>
      </article>

      <div className="schedule-grid">
        {plan.schedule.map((block) => (
          <div
            className={`schedule-card emphasis-${block.emphasis ?? "default"}`}
            key={`${block.start}-${block.title}`}
          >
            <div className="timeband">
              <span>{block.start}</span>
              <span>{block.end}</span>
            </div>
            <div>
              <h3>{block.title}</h3>
              {block.subtitle && <p>{block.subtitle}</p>}
            </div>
          </div>
        ))}
      </div>

      <div className="insights-panel">
        <section>
          <p className="eyebrow">Micro-guidance</p>
          <ul>
            {plan.insights.map((insight) => (
              <li key={insight}>{insight}</li>
            ))}
          </ul>
        </section>

        <section>
          <p className="eyebrow">Check-ins</p>
          <ul>
            {plan.checkIns.map((checkIn) => (
              <li key={checkIn}>{checkIn}</li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
