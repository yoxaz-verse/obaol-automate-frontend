"use client";

import Link from "next/link";
import { Card, CardBody, Chip } from "@nextui-org/react";
import { LuArrowRight } from "react-icons/lu";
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
          <details>
            <summary className="w-fit cursor-pointer rounded p-1 text-sm font-semibold text-foreground">More actions</summary>
            <ul className="mt-2 space-y-2">
              {moreActions.map((action) => (
                <li key={action.href}>
                  <Link href={action.href} className="text-sm font-semibold text-foreground underline underline-offset-4">
                    {action.label}
                  </Link>
                  <p className="mt-0.5 text-xs text-default-600">{action.description}</p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </CardBody>
    </Card>
  );
}
