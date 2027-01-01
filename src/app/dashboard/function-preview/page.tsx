"use client";

import { useContext, useMemo, useState } from "react";
import { Button, Card, CardBody, Checkbox, Input } from "@nextui-org/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LuChevronDown, LuChevronUp, LuInfo, LuSearch, LuStar } from "react-icons/lu";
import AuthContext from "@/context/AuthContext";
import { putData } from "@/core/api/apiHandler";
import { companyWorkspaceInterestsKey, useCompanyWorkspaceCapabilities } from "@/core/data/useCompanyWorkspaceCapabilities";
import CompanySearch from "@/components/dashboard/Company/CompanySearch";
import CompanyFunctionComponent from "@/components/dashboard/CompanyFunctionComponent";
import { getPreviewDefinition } from "@/utils/companyFunctionPreview";
import { orderCompanyFunctionIds } from "@/utils/companyFunctionPriorities";
import { showToastMessage } from "@/utils/utils";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";

type Selection = Record<"ids" | "priorities", string[]>;
type Perspective = "provided" | "sought";

export default function FunctionPreviewPage() {
  const { user } = useContext(AuthContext);
  const client = useQueryClient();
  const isAdmin = String(user?.role || "").toLowerCase() === "admin";
  const [selectedCompany, setSelectedCompany] = useState<{ _id: string; name: string } | null>(null);
  const companyId = selectedCompany?._id;
  const [perspective, setPerspective] = useState<Perspective>("provided");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<Partial<Record<Perspective, Selection>>>({});
  const {
    capabilityOptions: functions, interestsQuery, registerOptionsQuery,
    providedFunctionIds, soughtFunctionIds, providedPriorityIds, soughtPriorityIds,
  } = useCompanyWorkspaceCapabilities(companyId || "", isAdmin, "admin");

  const provided = draft.provided ?? { ids: providedFunctionIds, priorities: providedPriorityIds };
  const sought = draft.sought ?? { ids: soughtFunctionIds, priorities: soughtPriorityIds };
  const { ids: activeIds, priorities: activePriorities } = perspective === "provided" ? provided : sought;
  const dirty = Boolean(draft.provided || draft.sought);
  const filteredFunctions = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return functions.filter((fn) =>
      (!Array.isArray(fn.availableIn) || fn.availableIn.includes(perspective))
      && (!needle || `${fn.name} ${getPreviewDefinition(fn.slug, perspective)?.description || ""}`.toLowerCase().includes(needle))
    );
  }, [functions, perspective, search]);
  const byId = new Map(functions.map((fn) => [String(fn._id), fn]));
  const selectedIds = new Set(activeIds);
  const previewFunctions = orderCompanyFunctionIds(
    functions.map((fn) => String(fn._id)).filter((id) => selectedIds.has(id)),
    activePriorities,
  ).map((id) => byId.get(id)!);

  const updateSelection = (next: Selection) => setDraft((current) => ({ ...current, [perspective]: next }));
  const toggle = (id: string) => {
    if (activeIds.includes(id)) {
      updateSelection({ ids: activeIds.filter((item) => item !== id), priorities: activePriorities.filter((item) => item !== id) });
    } else if (activeIds.length < 6) {
      updateSelection({ ids: [...activeIds, id], priorities: activePriorities });
    }
  };
  const togglePriority = (id: string) => {
    if (activePriorities.includes(id)) {
      updateSelection({ ids: activeIds, priorities: activePriorities.filter((item) => item !== id) });
    } else if (activePriorities.length < 3) {
      updateSelection({ ids: activeIds, priorities: [...activePriorities, id] });
    }
  };
  const movePriority = (id: string, direction: -1 | 1) => {
    const index = activePriorities.indexOf(id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= activePriorities.length) return;
    const priorities = [...activePriorities];
    [priorities[index], priorities[target]] = [priorities[target], priorities[index]];
    updateSelection({ ids: activeIds, priorities });
  };

  const save = useMutation({
    mutationFn: () => putData("/auth/company-interests", { associateCompanyId: companyId, providedFunctionIds: provided.ids, soughtFunctionIds: sought.ids, providedFunctionPriorities: provided.priorities, soughtFunctionPriorities: sought.priorities }),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: [...companyWorkspaceInterestsKey, companyId] }),
        client.invalidateQueries({ queryKey: ["company-workspace-company", companyId] }),
        client.invalidateQueries({ queryKey: ["dashboard"] }),
        client.invalidateQueries({ queryKey: ["companies"] }),
      ]);
      setDraft({});
      showToastMessage({ type: "success", message: `${selectedCompany?.name || "Company"} dashboard functions updated.`, position: "top-right" });
    },
    onError: (error: any) => showToastMessage({ type: "error", message: error?.response?.data?.message || "Unable to update company functions.", position: "top-right" }),
  });

  if (!isAdmin) return <Card className="rounded-2xl border border-danger-200 shadow-none"><CardBody className="flex flex-row items-start gap-3 p-6 text-danger-700"><LuInfo className="mt-0.5" size={20} /><div><h2 className="font-semibold">Access restricted</h2><p className="mt-1 text-sm">Only administrators can configure company dashboard functions.</p></div></CardBody></Card>;

  return <div className="space-y-6">
    <PageHeader variant="plain" title="Dashboard function configuration" description="Select a company, configure its functions, and preview the exact cards shown on its dashboard." />
    <Card className="rounded-2xl border border-default-200 shadow-sm">
      <CardBody className="gap-3 p-5">
        <label className="text-sm font-bold">Company</label>
        <CompanySearch
          isDisabled={save.isPending}
          onSelectCompany={(row) => {
            setSelectedCompany(row);
            setDraft({});
          }}
        />
        <p className="text-xs text-default-500">Changes apply immediately to the selected company after you save.</p>
      </CardBody>
    </Card>
    {!companyId ? <EmptyState title="Select a company" message="Search for the company whose dashboard functions you want to configure." /> : interestsQuery.isLoading || registerOptionsQuery.isLoading ? <LoadingState title="Loading company functions" /> : interestsQuery.isError || registerOptionsQuery.isError ? <ErrorState title="Configuration could not be loaded" message="Try loading the selected company again." onRetry={() => { interestsQuery.refetch(); registerOptionsQuery.refetch(); }} /> : <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Function perspective" className="grid w-full grid-cols-2 rounded-xl border border-default-200 bg-default-100 p-1 sm:inline-flex sm:w-auto">{(["provided", "sought"] as Perspective[]).map((key) => <Button key={key} role="tab" aria-selected={perspective === key} variant="light" className={`min-w-0 sm:min-w-20 ${perspective === key ? "bg-obaol-500 font-bold text-obaol-950" : ""}`} onPress={() => setPerspective(key)}>{key === "provided" ? "Providing" : "Seeking"}</Button>)}</div>
        <Button color="warning" className="font-bold" isLoading={save.isPending} isDisabled={!dirty || !provided.ids.length || !sought.ids.length} onPress={() => save.mutate()}>Save dashboard functions</Button>
      </div>
      {(!provided.ids.length || !sought.ids.length) ? <p className="rounded-xl border border-warning-300 bg-warning-50 p-3 text-sm text-warning-800">Select at least one Providing and one Seeking function before saving.</p> : null}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside>
          <Card className="rounded-2xl border border-default-200 shadow-sm lg:sticky lg:top-6">
            <CardBody className="space-y-4 p-5">
              <div>
                <h2 className="text-xl font-bold">{perspective === "provided" ? "Functions provided" : "Functions sought"}</h2>
                <p className="mt-1 text-sm text-default-500">Selected {activeIds.length}/6 · Choose up to three priorities.</p>
              </div>
              <Input aria-label="Search functions" placeholder="Search functions" value={search} onValueChange={setSearch} startContent={<LuSearch />} variant="bordered" />
              <div className="space-y-2">
                {filteredFunctions.map((fn) => {
                  const id = String(fn._id);
                  const selected = activeIds.includes(id);
                  const priority = activePriorities.indexOf(id);
                  return (
                    <div key={id} className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${selected ? "border-obaol-500/40 bg-obaol-500/5" : "border-default-200"}`}>
                      <Checkbox isSelected={selected} isDisabled={save.isPending || (!selected && activeIds.length >= 6)} onValueChange={() => toggle(id)}>
                        <span className="text-sm font-medium">{fn.name}{priority >= 0 ? ` · P${priority + 1}` : ""}</span>
                      </Checkbox>
                      {selected && (
                        <div className="flex">
                          <Button isIconOnly size="sm" variant="light" isDisabled={save.isPending || (priority < 0 && activePriorities.length >= 3)} aria-label={priority < 0 ? "Set as priority" : "Remove priority"} onPress={() => togglePriority(id)}>
                            <LuStar fill={priority >= 0 ? "currentColor" : "none"} />
                          </Button>
                          {priority >= 0 && <>
                            <Button isIconOnly size="sm" variant="light" isDisabled={save.isPending || priority === 0} onPress={() => movePriority(id, -1)} aria-label="Move priority up"><LuChevronUp /></Button>
                            <Button isIconOnly size="sm" variant="light" isDisabled={save.isPending || priority === activePriorities.length - 1} onPress={() => movePriority(id, 1)} aria-label="Move priority down"><LuChevronDown /></Button>
                          </>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        </aside>
        <main className="space-y-4 pb-16">
          <div>
            <h2 className="text-2xl font-bold">Live dashboard preview</h2>
            <p className="mt-1 text-sm text-default-500">Preview the selected cards and their default next steps. Live activity appears on the Associate dashboard.</p>
          </div>
          {previewFunctions.length ? (
            <div className={`grid grid-cols-1 gap-3 ${previewFunctions.length > 1 ? "xl:grid-cols-2" : ""}`}>
              {previewFunctions.map((fn) => (
                <CompanyFunctionComponent
                  key={fn._id}
                  slug={fn.slug}
                  name={fn.name}
                  priorityRank={activePriorities.indexOf(String(fn._id)) + 1 || null}
                  perspective={perspective}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title={`No ${perspective === "provided" ? "Providing" : "Seeking"} functions selected`}
              message="Choose at least one function to populate this dashboard view."
            />
          )}
        </main>
      </div>
    </>}
  </div>;
}
