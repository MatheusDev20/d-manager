"use server";

import { revalidatePath } from "next/cache";

import { WeekAssignments } from "@/app/@types";
import { copyPreviousWeek, saveWeekSchedule } from "@/app/data";

export async function updateWeekSchedule(
  weekStart: string,
  assignments: WeekAssignments,
) {
  await saveWeekSchedule(weekStart, assignments);
  revalidatePath("/pr-reviewers");
}

export async function importPreviousWeek(weekStart: string) {
  await copyPreviousWeek(weekStart);
  revalidatePath("/pr-reviewers");
}
