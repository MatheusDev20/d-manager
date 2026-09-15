/* eslint-disable @typescript-eslint/no-explicit-any */
import { JSX } from "react";

type PendingTask = {
  id: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  description: string;
  priority: TaskPriority;
  customer: string | null;
  deadline: string | null;
  developerId: number;
  assignedSgTicketId?: string | null;
  assignedSgTicketUrl?: string | null;
};

export type TaskStatus = "Pending" | "Completed";
export type TaskPriority = "high" | "medium" | "low";

export type Developer = {
  id: number;
  name: string;
  picture: string;
  status: string;
  tasks: PendingTask[];
  zendeskUserId: string;
  sgTickets?: any[];
};

export type Daily = {
  id: string;
  day: string;
  started_at: Date;
  finished_at: Date;
  durationInMinutes: number;
  numberOfTasksCreated: number;
  wasFinishedInTime: boolean;
};

export type FetchInterval = {
  start: string;
  end: string;
};

export type StatsGeneralMetris = {
  title: string;
  icon: JSX.Element;
  data: any;
  calc: (dailys: Daily[]) => string;
};

export type ReviewerDay = {
  weekday: number;
  developerId: number;
  developer: Pick<Developer, "id" | "name" | "picture">;
};

/** weekday (1..5) -> developerId, ou null quando o dia está sem revisor. */
export type WeekAssignments = Record<number, number | null>;

export type DailyHostMonth = {
  month: number;
  developerId: number;
  developer: Pick<Developer, "id" | "name" | "picture">;
};

/** mês (1..12) -> developerId, ou null quando o mês está sem responsável. */
export type YearAssignments = Record<number, number | null>;
