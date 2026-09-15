import { list, getYearSchedule } from "@/app/data";
import { currentYear, parseYear } from "@/app/utils/month";

import { YearSchedule } from "./components/year-schedule";

type Props = {
  searchParams: Promise<{ year?: string }>;
};

export default async function Page({ searchParams }: Props) {
  const { year } = await searchParams;
  const selectedYear = parseYear(year);

  const [developers, schedule] = await Promise.all([
    list({ bringTasks: false }),
    getYearSchedule(selectedYear),
  ]);

  return (
    <div className="p-6">
      <YearSchedule
        year={selectedYear}
        currentYear={currentYear()}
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
