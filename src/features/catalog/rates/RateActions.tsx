"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Button, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Switch, Tooltip, useDisclosure } from "@nextui-org/react";
import { FiCheckCircle, FiEdit3, FiPlusCircle } from "react-icons/fi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patchData } from "@/core/api/apiHandler";
import { apiRoutesByRole } from "@/utils/tableValues";
import { invalidateListingQueries } from "@/utils/listingQueryCache";
import { normalizeApiError } from "@/core/api/apiErrors";
import { showToastMessage } from "@/utils/utils";
import { LISTING_ACTION_CLASS } from "./constants";
import type { RateRow } from "./domain";

const AddToCatalogModal = dynamic(
  () => import("@/components/dashboard/Catalog/AddToCatalogModal"),
  { ssr: false },
);

export type LiveStatusToggleProps = {
  variantRate: RateRow & { isLive?: boolean };
  refetchData?: () => void;
  apiEndpoint?: string;
  layout?: "stacked" | "inline";
};

export function LiveStatusToggle({
  variantRate, refetchData, apiEndpoint: endpoint, layout = "stacked",
}: LiveStatusToggleProps) {
  const [selected, setSelected] = useState(Boolean(variantRate.isLive));
  const queryClient = useQueryClient();
  useEffect(() => setSelected(Boolean(variantRate.isLive)), [variantRate.isLive]);

  const mutation = useMutation({
    mutationFn: (isLive: boolean) => patchData(`${endpoint || apiRoutesByRole.variantRate}/${String(variantRate._id)}`, { isLive }),
    onSuccess: () => {
      invalidateListingQueries(queryClient);
      refetchData?.();
    },
    onError: (error: unknown) => {
      setSelected(Boolean(variantRate.isLive));
      showToastMessage({ type: "error", message: normalizeApiError(error, "Unable to update listing status.").message, position: "top-right" });
    },
  });
  const label = selected ? "Live" : "Not live";
  return (
    <div className={layout === "inline" ? "flex min-w-0 items-center gap-3" : "flex min-w-[60px] flex-col items-center gap-1"}>
      {layout === "inline" && <p className={`m-0 text-[10px] font-black  tracking-widest ${selected ? "text-success-600" : "text-danger-500"}`}>{label}</p>}
      <Switch
        size="sm"
        color="success"
        isSelected={selected}
        isDisabled={mutation.isPending}
        onValueChange={(value) => { setSelected(value); mutation.mutate(value); }}
        aria-label={selected ? "Mark listing as not live" : "Mark listing as live"}
        classNames={{ wrapper: "ring-offset-background focus-visible:ring-2 focus-visible:ring-obaol-500/60" }}
      />
      {layout === "stacked" && <p className={`m-0 p-0 text-[10px] font-bold leading-none ${selected ? "text-success-500" : "text-danger-500"}`}>{label.toUpperCase()}</p>}
    </div>
  );
}

export type BaseRateEditActionProps = {
  variantRate: RateRow & { rate?: unknown; rawBaseRate?: unknown; rawBasePrice?: unknown };
  commissionPercent: number;
  refetchData?: () => void;
  apiEndpoint?: string;
};

export function BaseRateEditAction({
  variantRate, commissionPercent, refetchData, apiEndpoint: endpoint,
}: BaseRateEditActionProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const initialRate = Number(variantRate.rawBaseRate ?? variantRate.rawBasePrice ?? variantRate.rate ?? 0);
  const [value, setValue] = useState(String(initialRate || ""));
  const queryClient = useQueryClient();
  useEffect(() => setValue(String(initialRate || "")), [initialRate]);
  const baseRate = Number(value);
  const finalPrice = Number.isFinite(baseRate)
    ? Math.round((baseRate * (1 + commissionPercent / 100) + Number.EPSILON) * 100) / 100
    : 0;
  const mutation = useMutation({
    mutationFn: () => patchData(`${endpoint || apiRoutesByRole.variantRate}/${String(variantRate._id)}`, { rate: baseRate }),
    onSuccess: () => {
      invalidateListingQueries(queryClient);
      refetchData?.();
      onClose();
      showToastMessage({ type: "success", message: "Base rate updated.", position: "top-right" });
    },
    onError: (error: unknown) => showToastMessage({
      type: "error",
      message: normalizeApiError(error, "Unable to update the base rate.").message,
      position: "top-right",
    }),
  });

  return (
    <>
      <Tooltip content="Edit base rate" closeDelay={0}>
        <Button isIconOnly size="sm" variant="flat" color="warning" onPress={onOpen} aria-label="Edit base rate" className={LISTING_ACTION_CLASS}>
          <FiEdit3 size={17} />
        </Button>
      </Tooltip>
      <Modal isOpen={isOpen} onClose={onClose} placement="center">
        <ModalContent>
          <ModalHeader>Edit live listing price</ModalHeader>
          <ModalBody>
            <p className="text-sm text-default-500">Only the base rate changes. The listing stays live and its 24-hour cycle does not restart.</p>
            <Input label="Base rate" type="number" min="0.01" step="0.01" value={value} onValueChange={setValue} startContent={<span>₹</span>} />
            <div className="rounded-xl border border-default-200 bg-default-50 p-4 text-sm">
              <p className="text-default-500">Final price including {commissionPercent}% commission</p>
              <p className="mt-1 text-xl font-semibold">₹{finalPrice.toFixed(2)}</p>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={onClose}>Cancel</Button>
            <Button color="warning" isLoading={mutation.isPending} isDisabled={!Number.isFinite(baseRate) || baseRate <= 0} onPress={() => mutation.mutate()}>Save base rate</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

export type AddToCatalogActionProps = {
  rowItem: RateRow & { isAdded?: boolean; productVariantId?: unknown; rawBasePrice?: unknown; rate?: unknown };
  isPersonalCatalogMode?: boolean;
  onSuccess?: () => void;
};

export function AddToCatalogAction({ rowItem, isPersonalCatalogMode = false, onSuccess }: AddToCatalogActionProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const productVariant = rowItem.productVariant;
  const productVariantRecord = productVariant && typeof productVariant === "object" ? productVariant as RateRow : {};
  return (
    <>
      <Tooltip content={rowItem.isAdded ? "Already in Catalog" : "Add to Catalog"} closeDelay={0}>
        <Button
          isIconOnly size="sm" variant="flat" color={rowItem.isAdded ? "success" : "primary"}
          onPress={onOpen} isDisabled={rowItem.isAdded}
          aria-label={rowItem.isAdded ? "Already in catalog" : "Add to catalog"}
          className={`${LISTING_ACTION_CLASS} p-0 ${rowItem.isAdded ? "opacity-70" : ""}`}
        >
          {rowItem.isAdded ? <FiCheckCircle size={20} className="text-success-600/80" /> : <FiPlusCircle size={20} className="text-blue-600/80" />}
        </Button>
      </Tooltip>
      {isOpen && <AddToCatalogModal
        isOpen={isOpen} onClose={onClose} onSuccess={onSuccess}
        productVariantId={String(rowItem.productVariantId || productVariantRecord._id || "")}
        baseRateId={String(rowItem._id || "")}
        basePrice={Number(rowItem.rawBasePrice || rowItem.rate || 0)}
        productName={typeof productVariant === "string" ? productVariant : "Product"}
        isPersonalCatalogMode={isPersonalCatalogMode}
      />}
    </>
  );
}
