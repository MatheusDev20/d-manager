"use server";

import { revalidatePath } from "next/cache";

import { YearAssignments } from "@/app/@types";
import { saveYearSchedule } from "@/app/data";

export async function updateYearSchedule(
  year: number,
  assignments: YearAssignments,
) {
  await saveYearSchedule(year, assignments);
  revalidatePath("/daily-schedule");
}
