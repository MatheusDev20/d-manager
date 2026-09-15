import { list, getWeekSchedule } from "@/app/data";
import { fromISODate, toISODate, toWeekStart } from "@/app/utils/week";

import { WeekSchedule } from "./components/week-schedule";

type Props = {
  searchParams: Promise<{ week?: string }>;
};

export default async function Page({ searchParams }: Props) {
  const { week } = await searchParams;
  const weekStart = toISODate(fromISODate(week));

  const [developers, schedule] = await Promise.all([
    list({ bringTasks: false }),
    getWeekSchedule(weekStart),
  ]);

  return (
    <div className="p-6">
      <WeekSchedule
        weekStart={weekStart}
        currentWeekStart={toISODate(toWeekStart(new Date()))}
        developers={developers.map(({ id, name, picture, status }) => ({
          id,
          name,
          picture,
          status,
        }))}
        schedule={schedule}
      />
    </div>
  );
}
