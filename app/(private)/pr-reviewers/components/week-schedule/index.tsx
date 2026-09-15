"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CopyIcon,
  GitPullRequest,
} from "lucide-react";
import { toast } from "sonner";

import { ReviewerDay, WeekAssignments } from "@/app/@types";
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
import {
  importPreviousWeek,
  updateWeekSchedule,
} from "@/app/server/actions/pr-reviewers";
import {
  WEEKDAYS,
  addWeeks,
  currentWeekday,
  dateOfWeekday,
  formatDayMonth,
  formatWeekRange,
  fromISODate,
  toISODate,
} from "@/app/utils/week";

const NO_REVIEWER = "none";

type SimpleDeveloper = {
  id: number;
  name: string;
  picture: string;
  status: string;
};

type Props = {
  weekStart: string;
  currentWeekStart: string;
  developers: SimpleDeveloper[];
  schedule: ReviewerDay[];
};

const toAssignments = (schedule: ReviewerDay[]): WeekAssignments => {
  const assignments: WeekAssignments = {};
  for (const { value } of WEEKDAYS) assignments[value] = null;
  for (const day of schedule) assignments[day.weekday] = day.developerId;
  return assignments;
};

export const WeekSchedule = ({
  weekStart,
  currentWeekStart,
  developers,
  schedule,
}: Props) => {
  const router = useRouter();
  const [isNavigating, startNavigation] = useTransition();
  const [isSaving, setIsSaving] = useState(false);

  const saved = useMemo(() => toAssignments(schedule), [schedule]);
  const [assignments, setAssignments] = useState<WeekAssignments>(saved);

  // A navegação entre semanas reaproveita este componente, então o estado
  // local precisa acompanhar a escala que veio do servidor.
  useEffect(() => setAssignments(saved), [saved]);

  const isDirty = WEEKDAYS.some(
    ({ value }) => assignments[value] !== saved[value],
  );

  const week = fromISODate(weekStart);
  const isCurrentWeek = weekStart === currentWeekStart;
  const todayWeekday = isCurrentWeek ? currentWeekday() : null;

  const goToWeek = (target: string) => {
    startNavigation(() => router.push(`/pr-reviewers?week=${target}`));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateWeekSchedule(weekStart, assignments);
      toast.success("Escala salva com sucesso!", { position: "top-right" });
      router.refresh();
    } catch {
      toast.error("Não foi possível salvar a escala.", {
        position: "top-right",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyPrevious = async () => {
    setIsSaving(true);
    try {
      await importPreviousWeek(weekStart);
      toast.success("Escala da semana anterior copiada!", {
        position: "top-right",
      });
      router.refresh();
    } catch {
      toast.error("Não foi possível copiar a semana anterior.", {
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
            <GitPullRequest className="w-5 h-5" />
            Revisores de PR
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Semana de {formatWeekRange(week)}
            {isCurrentWeek && " · semana atual"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Semana anterior"
            disabled={isBusy}
            onClick={() => goToWeek(toISODate(addWeeks(week, -1)))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            disabled={isBusy || isCurrentWeek}
            onClick={() => goToWeek(currentWeekStart)}
          >
            Semana atual
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Próxima semana"
            disabled={isBusy}
            onClick={() => goToWeek(toISODate(addWeeks(week, 1)))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {WEEKDAYS.map(({ value, short, label }) => {
          const developerId = assignments[value];
          const developer = developers.find((dev) => dev.id === developerId);
          const isToday = todayWeekday === value;

          return (
            <div
              key={value}
              className={`flex flex-col gap-3 rounded-lg border p-4 ${
                isToday ? "border-primary bg-secondary/40" : ""
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span className="font-medium">{short}</span>
                <span className="text-xs text-muted-foreground">
                  {formatDayMonth(dateOfWeekday(week, value))}
                </span>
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
                    Sem revisor
                  </span>
                )}
              </div>

              <Select
                value={developerId ? String(developerId) : NO_REVIEWER}
                onValueChange={(selected) =>
                  setAssignments((previous) => ({
                    ...previous,
                    [value]: selected === NO_REVIEWER ? null : Number(selected),
                  }))
                }
              >
                <SelectTrigger disabled={isBusy} className="w-full">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>{label}</SelectLabel>
                    <SelectItem value={NO_REVIEWER}>Sem revisor</SelectItem>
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
        <Button
          variant="outline"
          disabled={isBusy}
          onClick={handleCopyPrevious}
        >
          <CopyIcon className="w-4 h-4" />
          Copiar semana anterior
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
