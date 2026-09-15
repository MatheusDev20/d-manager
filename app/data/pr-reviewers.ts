"use server";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { ReviewerDay, WeekAssignments } from "@/app/@types";
import prisma from "@/app/lib/prisma";
import {
  currentWeekday,
  fromISODate,
  toISODate,
  toWeekStart,
} from "@/app/utils/week";

const developerSelect = { id: true, name: true, picture: true } as const;

/**
 * Escala de uma semana.
 *
 * @param weekStart - Segunda-feira da semana, no formato "YYYY-MM-DD".
 * @returns Um item por dia que tem revisor definido (dias vazios não vêm).
 */
export const getWeekSchedule = async (
  weekStart: string,
): Promise<ReviewerDay[]> => {
  try {
    const days = await prisma.prReviewerSchedule.findMany({
      where: { weekStart: fromISODate(weekStart) },
      include: { developer: { select: developerSelect } },
      orderBy: { weekday: "asc" },
    });

    return days.map(({ weekday, developerId, developer }) => ({
      weekday,
      developerId,
      developer,
    }));
  } catch (err: any) {
    console.error(err);
    throw new Error("Erro ao buscar a escala de revisores");
  }
};

/**
 * Substitui a escala da semana pelo que foi enviado.
 *
 * Dias com `null` (ou ausentes do objeto) ficam sem revisor. Roda em uma
 * transação para a semana nunca ficar meio salva.
 *
 * @param weekStart - Segunda-feira da semana, no formato "YYYY-MM-DD".
 * @param assignments - weekday (1..5) -> developerId ou null.
 */
export const saveWeekSchedule = async (
  weekStart: string,
  assignments: WeekAssignments,
): Promise<void> => {
  const week = fromISODate(weekStart);

  const assigned = Object.entries(assignments)
    .map(([weekday, developerId]) => ({
      weekday: Number(weekday),
      developerId,
    }))
    .filter(
      (item): item is { weekday: number; developerId: number } =>
        item.developerId !== null && item.developerId !== undefined,
    )
    .filter((item) => item.weekday >= 1 && item.weekday <= 5);

  try {
    await prisma.$transaction([
      prisma.prReviewerSchedule.deleteMany({
        where: {
          weekStart: week,
          weekday: { notIn: assigned.map((item) => item.weekday) },
        },
      }),
      ...assigned.map(({ weekday, developerId }) =>
        prisma.prReviewerSchedule.upsert({
          where: { weekStart_weekday: { weekStart: week, weekday } },
          create: { weekStart: week, weekday, developerId },
          update: { developerId },
        }),
      ),
    ]);
  } catch (err: any) {
    console.error(err);
    throw new Error("Erro ao salvar a escala de revisores");
  }
};

/**
 * Revisor escalado para uma data. Retorna `null` em fim de semana ou quando o
 * dia não tem ninguém definido.
 */
export const getReviewerOfTheDay = async (
  date = new Date(),
): Promise<ReviewerDay | null> => {
  const weekday = currentWeekday(date);
  if (!weekday) return null;

  try {
    const day = await prisma.prReviewerSchedule.findUnique({
      where: {
        weekStart_weekday: { weekStart: toWeekStart(date), weekday },
      },
      include: { developer: { select: developerSelect } },
    });

    if (!day) return null;
    return {
      weekday: day.weekday,
      developerId: day.developerId,
      developer: day.developer,
    };
  } catch (err: any) {
    console.error(err);
    throw new Error("Erro ao buscar o revisor do dia");
  }
};

/** Copia a escala da semana anterior para `weekStart`. */
export const copyPreviousWeek = async (weekStart: string): Promise<void> => {
  const week = fromISODate(weekStart);
  const previous = new Date(week);
  previous.setUTCDate(previous.getUTCDate() - 7);

  const days = await getWeekSchedule(toISODate(previous));
  const assignments: WeekAssignments = {};
  for (const day of days) assignments[day.weekday] = day.developerId;

  await saveWeekSchedule(weekStart, assignments);
};
