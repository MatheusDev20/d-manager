"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { CalendarClock, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

import { DailyHostMonth, YearAssignments } from "@/app/@types";
import { Button } from "@/app/lib/shadcdn/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/app/lib/shadcdn/components/ui/select";
import { updateYearSchedule } from "@/app/server/actions/daily-hosts";
import { MONTHS, currentMonth } from "@/app/utils/month";

const NO_HOST = "none";

type SimpleDeveloper = {
  id: number;
  name: string;
  picture: string;
  status: string;
};

type Props = {
  year: number;
  currentYear: number;
  developers: SimpleDeveloper[];
  schedule: DailyHostMonth[];
};

const toAssignments = (schedule: DailyHostMonth[]): YearAssignments => {
  const assignments: YearAssignments = {};
  for (const { value } of MONTHS) assignments[value] = null;
  for (const month of schedule) assignments[month.month] = month.developerId;
  return assignments;
};

export const YearSchedule = ({
  year,
  currentYear,
  developers,
  schedule,
}: Props) => {
  const router = useRouter();
  const [isNavigating, startNavigation] = useTransition();
  const [isSaving, setIsSaving] = useState(false);

  const saved = useMemo(() => toAssignments(schedule), [schedule]);
  const [assignments, setAssignments] = useState<YearAssignments>(saved);

  // A navegação entre anos reaproveita este componente, então o estado local
  // precisa acompanhar a escala que veio do servidor.
  useEffect(() => setAssignments(saved), [saved]);

  const isDirty = MONTHS.some(
    ({ value }) => assignments[value] !== saved[value],
  );

  const isCurrentYear = year === currentYear;
  const thisMonth = isCurrentYear ? currentMonth() : null;

  const hostOfThisMonth = useMemo(() => {
    if (!thisMonth) return null;
    const developerId = saved[thisMonth];
    return developers.find((dev) => dev.id === developerId) ?? null;
  }, [thisMonth, saved, developers]);

  const goToYear = (target: number) => {
    startNavigation(() => router.push(`/daily-schedule?year=${target}`));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateYearSchedule(year, assignments);
      toast.success("Escala da daily salva com sucesso!", {
        position: "top-right",
      });
      router.refresh();
    } catch {
      toast.error("Não foi possível salvar a escala.", {
        position: "top-right",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const isBusy = isSaving || isNavigating;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            <CalendarClock className="w-5 h-5" />
            Escala da Daily
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isCurrentYear && hostOfThisMonth
              ? `Este mês quem conduz é ${hostOfThisMonth.name}`
              : "Um responsável por mês para conduzir a daily"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Ano anterior"
            disabled={isBusy}
            onClick={() => goToYear(year - 1)}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="min-w-16 text-center font-medium">{year}</span>
          <Button
            variant="outline"
            size="icon"
            aria-label="Próximo ano"
            disabled={isBusy}
            onClick={() => goToYear(year + 1)}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            disabled={isBusy || isCurrentYear}
            onClick={() => goToYear(currentYear)}
          >
            Ano atual
          </Button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {MONTHS.map(({ value, label }) => {
          const developerId = assignments[value];
          const developer = developers.find((dev) => dev.id === developerId);
          const isThisMonth = thisMonth === value;

          return (
            <div
              key={value}
              className={`flex flex-col gap-3 rounded-lg border p-4 ${
                isThisMonth ? "border-primary bg-secondary/40" : ""
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span className="font-medium">{label}</span>
                {isThisMonth && (
                  <span className="text-xs text-muted-foreground">
                    mês atual
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 h-8">
                {developer ? (
                  <>
                    <Image
                      src={developer.picture}
                      alt={developer.name}
                      width={32}
                      height={32}
                      className="w-8 h-8 rounded-full"
                    />
                    <span className="text-sm truncate">{developer.name}</span>
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground">
                    Sem responsável
                  </span>
                )}
              </div>

              <Select
                value={developerId ? String(developerId) : NO_HOST}
                onValueChange={(selected) =>
                  setAssignments((previous) => ({
                    ...previous,
                    [value]: selected === NO_HOST ? null : Number(selected),
                  }))
                }
              >
                <SelectTrigger disabled={isBusy} className="w-full">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>{label}</SelectLabel>
                    <SelectItem value={NO_HOST}>Sem responsável</SelectItem>
                    {developers.map((dev) => (
                      <SelectItem key={dev.id} value={String(dev.id)}>
                        {dev.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={!isDirty || isBusy} onClick={handleSave}>
          {isSaving ? "Salvando..." : "Salvar escala"}
        </Button>
        {isDirty && (
          <span className="text-sm text-muted-foreground">
            Alterações não salvas
          </span>
        )}
      </div>
    </div>
  );
};
