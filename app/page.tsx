"use client";

import { useState } from "react";
import { PlannerForm } from "@/components/PlannerForm";
import { PlanOutput } from "@/components/PlanOutput";
import { PlannerResponse } from "@/lib/types";

export default function Home() {
  const [plan, setPlan] = useState<PlannerResponse | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  return (
    <main className="page">
      <section className="planner-shell">
        <PlannerForm
          onPlan={(payload) => {
            setPlan(payload);
            setHasGenerated(true);
          }}
        />
        <PlanOutput isVisible={hasGenerated} plan={plan} />
      </section>

      <footer className="footer">
        <p>
          Built for sustainable progress. Refresh whenever your energy or goals
          shift.
        </p>
      </footer>
    </main>
  );
}
