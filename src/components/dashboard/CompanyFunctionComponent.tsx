"use client";

import Link from "next/link";
import { useId } from "react";
import { Card, CardBody, Chip } from "@nextui-org/react";
import { LuArrowRight, LuChevronDown } from "react-icons/lu";
import { getPreviewDefinition, type CompanyFunctionAction } from "@/utils/companyFunctionPreview";

type Props = {
  slug: string;
  name: string;
  priorityRank?: number | null;
  perspective?: "provided" | "sought";
  activity?: { label: string; nextAction?: CompanyFunctionAction };
};

export default function CompanyFunctionComponent({
  slug, name, priorityRank, perspective = "provided", activity,
}: Props) {
  const actionDescriptionId = useId();
  const definition = getPreviewDefinition(slug, perspective);
  if (!definition) return null;
  const nextAction = activity?.nextAction ?? definition.actions.find((action) => action.primary) ?? definition.actions[0];
  const seen = new Set([nextAction?.href]);
  const moreActions = definition.actions.filter((action) => {
    if (seen.has(action.href)) return false;
    seen.add(action.href);
    return true;
  });

  return (
    <Card className="rounded-2xl border border-obaol-500/30 bg-obaol-500/5 shadow-sm">
      <CardBody className="gap-3 p-4 sm:p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-foreground">{name}</h3>
            {priorityRank ? <Chip size="sm" variant="flat">Priority {priorityRank}</Chip> : null}
          </div>
          <p className="mt-1 text-sm text-default-600">{definition.description}</p>
        </div>
        {activity && <p role="status" className="text-sm font-semibold text-foreground">{activity.label}</p>}
        {nextAction && (
          <div className="rounded-xl border border-default-200 bg-content1/60 px-3 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-default-600">{nextAction.description}</p>
              <Link href={nextAction.href} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-obaol-500 px-3 py-2 text-sm font-bold text-obaol-950">
                {nextAction.label}<LuArrowRight aria-hidden size={16} />
              </Link>
            </div>
          </div>
        )}
        {moreActions.length > 0 && (
          <details className="group/actions">
            <summary className="w-fit cursor-pointer list-none rounded-lg border border-default-300 bg-content1/65 px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:border-obaol-500/50 hover:bg-content1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obaol-500 [&::-webkit-details-marker]:hidden">
              <span className="inline-flex min-h-6 items-center gap-2">
                More actions
                <LuChevronDown aria-hidden size={16} className="transition-transform group-open/actions:rotate-180 motion-reduce:transition-none" />
              </span>
            </summary>
            <ul className="mt-3 flex flex-wrap gap-2">
              {moreActions.map((action, index) => (
                <li key={action.href} className="max-w-full">
                  <Link
                    href={action.href}
                    aria-describedby={`${actionDescriptionId}-${index}`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-default-300 bg-content1/65 px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-obaol-500/60 hover:bg-content1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obaol-500"
                  >
                    {action.label}
                    <LuArrowRight aria-hidden size={13} className="shrink-0" />
                  </Link>
                  <span id={`${actionDescriptionId}-${index}`} className="sr-only">{action.description}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </CardBody>
    </Card>
  );
}
