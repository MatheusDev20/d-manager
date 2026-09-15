"use server";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { DailyHostMonth, YearAssignments } from "@/app/@types";
import prisma from "@/app/lib/prisma";
import { monthStartOf, toMonthStart } from "@/app/utils/month";

const developerSelect = { id: true, name: true, picture: true } as const;

/**
 * Escala da daily de um ano inteiro.
 *
 * @returns Um item por mês que tem responsável definido (meses vazios não vêm).
 */
export const getYearSchedule = async (
  year: number,
): Promise<DailyHostMonth[]> => {
  try {
    const months = await prisma.dailyHostSchedule.findMany({
      where: {
        month: { gte: monthStartOf(year, 1), lt: monthStartOf(year + 1, 1) },
      },
      include: { developer: { select: developerSelect } },
      orderBy: { month: "asc" },
    });

    return months.map(({ month, developerId, developer }) => ({
      month: month.getUTCMonth() + 1,
      developerId,
      developer,
    }));
  } catch (err: any) {
    console.error(err);
    throw new Error("Erro ao buscar a escala da daily");
  }
};

/**
 * Substitui a escala do ano pelo que foi enviado.
 *
 * Meses com `null` (ou ausentes do objeto) ficam sem responsável. Roda em uma
 * transação para o ano nunca ficar meio salvo.
 *
 * @param year - Ano da escala.
 * @param assignments - mês (1..12) -> developerId ou null.
 */
export const saveYearSchedule = async (
  year: number,
  assignments: YearAssignments,
): Promise<void> => {
  const assigned = Object.entries(assignments)
    .map(([month, developerId]) => ({ month: Number(month), developerId }))
    .filter((item) => item.month >= 1 && item.month <= 12)
    .filter(
      (item): item is { month: number; developerId: number } =>
        item.developerId !== null && item.developerId !== undefined,
    );

  try {
    await prisma.$transaction([
      prisma.dailyHostSchedule.deleteMany({
        where: {
          month: { gte: monthStartOf(year, 1), lt: monthStartOf(year + 1, 1) },
          NOT: {
            month: {
              in: assigned.map((item) => monthStartOf(year, item.month)),
            },
          },
        },
      }),
      ...assigned.map(({ month, developerId }) =>
        prisma.dailyHostSchedule.upsert({
          where: { month: monthStartOf(year, month) },
          create: { month: monthStartOf(year, month), developerId },
          update: { developerId },
        }),
      ),
    ]);
  } catch (err: any) {
    console.error(err);
    throw new Error("Erro ao salvar a escala da daily");
  }
};

/**
 * Responsável pela daily em uma data. `null` quando o mês não tem ninguém
 * definido.
 */
export const getDailyHostOfTheMonth = async (
  date = new Date(),
): Promise<DailyHostMonth | null> => {
  try {
    const found = await prisma.dailyHostSchedule.findUnique({
      where: { month: toMonthStart(date) },
      include: { developer: { select: developerSelect } },
    });

    if (!found) return null;
    return {
      month: found.month.getUTCMonth() + 1,
      developerId: found.developerId,
      developer: found.developer,
    };
  } catch (err: any) {
    console.error(err);
    throw new Error("Erro ao buscar o responsável da daily");
  }
};
