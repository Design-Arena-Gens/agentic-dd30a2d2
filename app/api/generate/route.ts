import { NextRequest, NextResponse } from "next/server";
import { generatePlan } from "@/lib/planGenerator";
import { PlannerRequest } from "@/lib/types";

const DEFAULT_REQUEST: PlannerRequest = {
  startTime: "08:00",
  endTime: "20:00",
  energyLevel: "medium",
  tasks: "",
  focusAreas: "",
  notes: "",
  wantsWellness: true
};

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as Partial<PlannerRequest>;
    const merged = normalisePayload(payload);
    const plan = generatePlan(merged);
    return NextResponse.json(plan);
  } catch (error) {
    console.error("[generate-plan] failure", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unable to generate plan."
      },
      { status: 422 }
    );
  }
}

function normalisePayload(body: Partial<PlannerRequest>): PlannerRequest {
  const startTime = sanitizeTime(body.startTime ?? DEFAULT_REQUEST.startTime);
  const endTime = sanitizeTime(body.endTime ?? DEFAULT_REQUEST.endTime);

  if (minutesSinceMidnight(endTime) - minutesSinceMidnight(startTime) < 180) {
    throw new Error("Day length must be at least 3 hours.");
  }

  const energyLevel = (["low", "medium", "high"] as const).includes(
    body.energyLevel as PlannerRequest["energyLevel"]
  )
    ? (body.energyLevel as PlannerRequest["energyLevel"])
    : DEFAULT_REQUEST.energyLevel;

  return {
    startTime,
    endTime,
    energyLevel,
    tasks: (body.tasks ?? "").slice(0, 2000),
    focusAreas: (body.focusAreas ?? "").slice(0, 1000),
    notes: (body.notes ?? "").slice(0, 1000),
    wantsWellness: body.wantsWellness ?? DEFAULT_REQUEST.wantsWellness
  };
}

function sanitizeTime(value: string) {
  if (!value) return "08:00";
  const match = value.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  if (!match) return "08:00";
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

function minutesSinceMidnight(time: string) {
  const [hours, minutes] = time.split(":");
  return parseInt(hours, 10) * 60 + parseInt(minutes, 10);
}
