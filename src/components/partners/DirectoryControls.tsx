"use client";

import { useId, useState, type ReactNode } from "react";
import { Button, Card, CardBody, Chip } from "@nextui-org/react";
import { FiChevronDown, FiGrid, FiMap, FiSliders } from "react-icons/fi";
import { LuRotateCcw } from "react-icons/lu";
import { AppButton } from "@/components/ui/AppButton";

export type DirectoryView = "map" | "cards";

export function DirectoryFilters({
  title, hint, count, children, extras, onClear, onApply, busy,
}: {
  title: string;
  hint: string;
  count: number;
  children: ReactNode;
  extras?: ReactNode;
  onClear: () => void;
  onApply: () => void | Promise<boolean>;
  busy?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();

  async function apply() {
    if (busy) return;
    if (await onApply() !== false) setOpen(false);
  }

  return (
    <Card className="dashboard-filter-panel">
      <CardBody className={open ? "gap-6 p-4 md:p-5" : "p-3 md:p-4"}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <FiSliders className="shrink-0 text-obaol-700 dark:text-obaol-300" />
            <div>
              <h2 className="font-bold">{title}</h2>
              <p className="hidden text-xs text-default-500 sm:block">{hint}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {count > 0 && <Chip color="primary" variant="flat">{count} active</Chip>}
            <Button
              size="sm"
              variant="light"
              aria-expanded={open}
              aria-controls={id}
              endContent={<FiChevronDown className={open ? "rotate-180" : ""} />}
              onPress={() => setOpen(!open)}
            >
              {open ? "Close filters" : "Open filters"}
            </Button>
          </div>
        </div>
        <div id={id} hidden={!open} className="space-y-6">
          {open && (
            <form className="space-y-6" onSubmit={(event) => { event.preventDefault(); void apply(); }}>
              {children}
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-default-200 pt-4">
                {extras}
                <AppButton intent="tertiary" startContent={<LuRotateCcw />} onPress={onClear} isDisabled={busy}>Clear all</AppButton>
                <AppButton intent="primary" type="submit" isLoading={Boolean(busy)} loadingText="Applying filters">Apply filters</AppButton>
              </div>
            </form>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

export function DirectoryResults({
  title, total, singular, plural, markers, view, onViewChange,
}: {
  title: string;
  total: number;
  singular: string;
  plural?: string;
  markers: number;
  view: DirectoryView;
  onViewChange: (view: DirectoryView) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl font-black">{title}</h2>
        <p className="text-sm text-default-500" aria-live="polite">
          {total} {total === 1 ? singular : plural ?? singular + "s"} found
          {view === "map" && ` · ${markers} shown on map`}
        </p>
      </div>
      <div className="dashboard-segmented-control inline-flex w-fit rounded-xl p-1" role="group" aria-label={`${title} display view`}>
        {([{ value: "map", label: "Map view", Icon: FiMap }, { value: "cards", label: "Card view", Icon: FiGrid }] as const).map(({ value, label, Icon }) => (
          <Button
            key={value}
            size="sm"
            variant={view === value ? "solid" : "light"}
            color={view === value ? "primary" : "default"}
            startContent={<Icon />}
            aria-pressed={view === value}
            onPress={() => onViewChange(value)}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function useDirectoryFilters<T extends Record<string, string | boolean>>(initial: T) {
  const [draft, setDraft] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [page, setPage] = useState(1);

  function set<K extends keyof T>(key: K, value: T[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
  }

  return {
    draft, applied, page, setPage, set,
    count: Object.values(applied).filter(Boolean).length,
    apply: () => { setApplied(draft); setPage(1); },
    clear: () => { setDraft(initial); setApplied(initial); setPage(1); },
  };
}
