"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, CardBody, Chip, Pagination, Select, SelectItem, Spinner } from "@nextui-org/react";
import { LuArrowRight, LuPlus } from "react-icons/lu";
import { getData } from "@/core/api/apiHandler";
import { apiRoutes } from "@/core/api/apiRoutes";

const types = {
  BUY_PRODUCT: "Buying requirement",
  HIRE_SERVICE: "Service requirement",
  TRACK_EXISTING: "Existing trade",
};
type RequirementRow = {
  _id: string;
  source: "requirement" | "purchase" | "order";
  journeyType: keyof typeof types;
  title: string;
  reference?: string;
  description?: string;
  status?: string;
};
const pageSize = 24;
const statusLabel = (status: string) => status.replaceAll("_", " ").toLowerCase().replace(/^./, (letter) => letter.toUpperCase());

export default function RequirementsPage() {
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ["requirements-workspace", type, page],
    queryFn: async ({ signal }) =>
      (await getData(apiRoutes.requirements.workspace, { type, page, limit: pageSize }, { signal, cacheMode: "bypass" })).data,
  });
  const rows: RequirementRow[] = query.data?.data || [];
  const totalPages = Math.max(1, Math.ceil((query.data?.pagination.total || 0) / pageSize));

  return <section className="mx-auto w-full max-w-[1500px] space-y-6 px-4 pb-20">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-black tracking-tight">Requirements</h1>
        <p className="mt-2 text-sm text-default-500">Buy products, hire services, and track existing trades.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button as={Link} href="/dashboard/requirements/opportunities" variant="flat">Provider opportunities</Button>
        <Button as={Link} href="/dashboard/requirements/new" color="warning" startContent={<LuPlus />} className="font-bold text-black">Create requirement</Button>
      </div>
    </div>

    <Select aria-label="Requirement type" className="max-w-60" selectedKeys={[type || "all"]} disallowEmptySelection
      onSelectionChange={(keys) => {
        const selected = keys === "all" ? "all" : String(Array.from(keys)[0] || "all");
        setType(selected === "all" ? "" : selected);
        setPage(1);
      }}>
      {[["all", "All types"], ...Object.entries(types)].map(([key, label]) => <SelectItem key={key}>{label}</SelectItem>)}
    </Select>

    {query.isLoading ? <div className="grid min-h-60 place-items-center"><Spinner label="Loading requirements" /></div>
      : query.isError ? <Card><CardBody className="gap-3">
        <p role="alert" className="font-bold text-danger">Requirements could not be loaded.</p>
        <Button onPress={() => query.refetch()}>Retry</Button>
      </CardBody></Card>
      : rows.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((row) => {
          const href = row.source === "order" ? `/dashboard/orders/${row._id}`
            : row.source === "purchase" ? `/dashboard/requirements/purchases/${row._id}`
            : `/dashboard/requirements/${row._id}`;
          return <Card key={`${row.source}-${row._id}`} className="border border-default-200">
            <CardBody className="gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-default-500">{types[row.journeyType] || "Requirement"}{row.reference && ` · ${row.reference}`}</p>
                  <h2 className="mt-1 text-xl font-bold">{row.title}</h2>
                </div>
                {row.status && <Chip size="sm" variant="flat" color={row.status === "CANCELLED" ? "danger" : row.status === "OPEN" ? "success" : "default"}>
                  {statusLabel(row.status)}
                </Chip>}
              </div>
              {row.description && <p className="line-clamp-2 text-sm text-default-500">{row.description}</p>}
              <Button as={Link} href={href} variant="flat" className="mt-auto" endContent={<LuArrowRight />}>Open requirement</Button>
            </CardBody>
          </Card>;
        })}
      </div> : <Card><CardBody className="items-center gap-3 py-12 text-center">
        <h2 className="text-xl font-bold">{type ? "No requirements of this type" : "No requirements yet"}</h2>
        {page > 1 && <Button onPress={() => setPage(1)}>Back to first page</Button>}
      </CardBody></Card>}
    {totalPages > 1 && <Pagination aria-label="Requirements pages" total={totalPages} page={page} onChange={setPage} showControls />}
  </section>;
}
