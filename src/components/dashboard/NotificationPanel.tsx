"use client";

import React from "react";
import { Button, Chip, Spinner } from "@nextui-org/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { FiBell, FiCheckCircle, FiCircle, FiClock, FiExternalLink } from "react-icons/fi";
import { getData, patchData } from "@/core/api/apiHandler";
import { notificationRoutes } from "@/core/api/apiRoutes";
import { motion, useReducedMotion } from "framer-motion";
import { panelTransition } from "@/lib/motion/variants";

import { isObaolMobileShell } from "@/utils/mobileAuthBridge";
import { mobilePushEnabled, updateMobilePush } from "@/utils/mobilePushBridge";

dayjs.extend(relativeTime);

type NotificationItem = {
  _id: string;
  type: string;
  title: string;
  message: string;
  route: string;
  isRead: boolean;
  createdAt: string;
  priority?: "low" | "medium" | "high";
  payload?: {
    productName?: string;
    variantName?: string;
    quantity?: number;
    unit?: string;
    buyerName?: string;
    buyerCompanyName?: string;
  };
};

interface NotificationPanelProps {
  onClose?: () => void;
}

const getBucket = (createdAt: string) => {
  const dt = dayjs(createdAt);
  if (dt.isSame(dayjs(), "day")) return "Today";
  if (dt.isSame(dayjs().subtract(1, "day"), "day")) return "Yesterday";
  return "Earlier";
};

const NotificationPanel: React.FC<NotificationPanelProps> = ({ onClose }) => {
  const reducedMotion = useReducedMotion();
  const queryClient = useQueryClient();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["notifications", "panel"],
    queryFn: async () => {
      const res: any = await getData(notificationRoutes.list, { page: 1, limit: 20 });
      const rows = Array.isArray(res?.data?.data) ? res.data.data : [];
      return rows as NotificationItem[];
    },
    refetchInterval: 25000,
  });

  const [pushEnabled, setPushEnabled] = React.useState(mobilePushEnabled);
  const pushMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      if (!await updateMobilePush(enabled, enabled)) {
        throw new Error("Device notifications are unavailable. Check notification permissions in your device settings.");
      }
      return enabled;
    },
    onSuccess: setPushEnabled,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => patchData(notificationRoutes.readOne(id), {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "panel"] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "unread-count"] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => patchData(notificationRoutes.readAll, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "panel"] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "unread-count"] });
    },
  });

  const notifications = data || [];
  const grouped = notifications.reduce<Record<string, NotificationItem[]>>((acc, n) => {
    const key = getBucket(n.createdAt);
    if (!acc[key]) acc[key] = [];
    acc[key].push(n);
    return acc;
  }, {});

  const order = ["Today", "Yesterday", "Earlier"];

  const panelMotion = panelTransition(Boolean(reducedMotion));

  return (
    <motion.div
      initial={panelMotion.initial}
      animate={panelMotion.animate}
      exit={panelMotion.exit}
      transition={panelMotion.transition}
      className="db-panel w-[420px] max-w-[calc(100vw-24px)] overflow-hidden rounded-[24px] border db-border-strong shadow-[var(--db-shadow-card)] backdrop-blur-3xl"
    >
      <div className="db-subtle flex items-center justify-between border-b db-border-subtle px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-obaol-500/10 flex items-center justify-center text-obaol-700 dark:text-obaol-300">
             <FiBell size={20} className={notifications.filter(n => !n.isRead).length > 0 ? "animate-wiggle" : ""} />
          </div>
          <div className="flex flex-col">
             <p className="text-sm font-semibold text-foreground">Notifications</p>
             <p className="mt-1 text-xs db-muted">Workspace updates</p>
          </div>
        </div>
        <button
          onClick={() => markAllMutation.mutate()}
          disabled={markAllMutation.isPending || notifications.every((x) => x.isRead)}
          className="text-[11px] font-bold  tracking-wider text-obaol-700 dark:text-obaol-300 hover:opacity-70 transition-opacity disabled:opacity-30"
        >
          Mark all read
        </button>
      </div>

      {isObaolMobileShell() && (
        <div className="border-b db-border-subtle px-6 py-3">
          <Button size="sm" variant="flat" isLoading={pushMutation.isPending}
            onPress={() => pushMutation.mutate(!pushEnabled)}>
            {pushEnabled ? "Turn off device notifications" : "Enable device notifications"}
          </Button>
          {pushMutation.isError && (
            <p role="alert" className="mt-2 text-xs">Could not update device notifications. Check device permissions and try again.</p>
          )}
        </div>
      )}

      <div className="max-h-[480px] overflow-y-auto custom-scrollbar p-3">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Spinner size="md" color="warning" />
            <span className="text-sm db-muted">Loading notifications…</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center opacity-40">
             <div className="w-16 h-16 rounded-full border-2 border-dashed border-default-300 flex items-center justify-center mb-4">
                <FiBell size={24} className="text-default-400" />
             </div>
             <p className="text-sm font-medium db-muted">You’re all caught up</p>
          </div>
        ) : (
          <div className="space-y-6 px-1">
            {order.map((bucket) => {
              const items = grouped[bucket] || [];
              if (!items.length) return null;
              return (
                <div key={bucket} className="space-y-2">
                  <div className="flex items-center gap-3 px-2 mb-3">
                     <span className="text-[9px] font-black text-default-400  tracking-[0.25em] whitespace-nowrap">{bucket}</span>
                     <div className="flex-1 h-[1px] bg-gradient-to-r from-default-200 dark:from-white/5 to-transparent" />
                  </div>
                  {items.map((item) => (
                    <button
                      key={item._id}
                      onClick={async () => {
                        if (!item.isRead) await markReadMutation.mutateAsync(item._id);
                        if (item.route) { router.push(item.route); onClose?.(); }
                      }}
                      className={`w-full text-left p-4 rounded-[18px] transition-all duration-500 group relative border ${item.isRead
                        ? "bg-transparent border-transparent hover:bg-default-100/50 dark:hover:bg-white/5 text-default-500"
                        : "bg-obaol-500/5 dark:bg-obaol-500/10 border-obaol-500/20 hover:border-obaol-500/40 shadow-sm"
                        }`}
                    >
                      <div className="flex gap-4">
                        <div className={`mt-1 h-2 w-2 rounded-full shrink-0 transition-all duration-500 ${item.isRead ? "bg-default-200" : "bg-obaol-500 shadow-[0_0_10px_rgba(207,152,60,0.6)] animate-pulse"}`} />
                        <div className="flex-1 min-w-0">
                           <p className={`text-sm font-black leading-snug tracking-tight transition-colors ${item.isRead ? "text-default-600" : "text-[#1F2937] dark:text-white"}`}>
                              {item.title}
                           </p>
                           <p className="mt-1.5 text-xs font-medium text-default-500 line-clamp-2 leading-relaxed">
                              {item.message}
                           </p>
                           {item.type === "INQUIRY_CREATED" && item.payload?.productName ? (
                             <div className="mt-3 rounded-xl bg-default-100/70 px-3 py-2 dark:bg-white/5">
                               <p className="truncate text-[11px] font-bold text-foreground">
                                 {item.payload.productName}{item.payload.variantName ? ` · ${item.payload.variantName}` : ""}
                               </p>
                               <p className="mt-1 truncate text-[10px] font-medium text-default-500">
                                 {item.payload.quantity ? `${item.payload.quantity} ${item.payload.unit || "MT"}` : "Quantity not specified"}
                                 {item.payload.buyerCompanyName || item.payload.buyerName ? ` · ${item.payload.buyerCompanyName || item.payload.buyerName}` : ""}
                               </p>
                             </div>
                           ) : null}
                           <div className="mt-4 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-obaol-700 dark:text-obaol-300  tracking-widest bg-obaol-500/10 px-2 py-0.5 rounded-full">
                                   {item.type.split('_').join(' ')}
                                </span>
                                <span className="text-[9px] font-black text-default-400  tracking-widest tabular-nums flex items-center gap-1">
                                   <FiClock size={10} className="stroke-[2.5px]" />
                                   {dayjs(item.createdAt).fromNow()}
                                </span>
                              </div>
                              <FiExternalLink size={14} className="text-default-300 group-hover:text-obaol-600 dark:group-hover:text-obaol-300 group-hover:translate-x-0.5 transition-all" />
                           </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="px-6 py-5 border-t border-default-200/50 dark:border-white/5 flex items-center justify-between bg-default-50/30 dark:bg-black/20">
        <button
          onClick={() => { router.push("/dashboard/notifications"); onClose?.(); }}
          className="text-[10px] font-bold  tracking-[0.2em] text-[#1F2937] dark:text-white hover:text-obaol-700 dark:hover:text-obaol-300 transition-colors"
        >
          View all notifications
        </button>
        <button 
           onClick={onClose}
           className="px-4 py-2 rounded-xl bg-default-100 dark:bg-white/10 text-[10px] font-black  tracking-widest text-[#1F2937] dark:text-white hover:bg-default-200 dark:hover:bg-white/20 transition-all"
        >
           Close
        </button>
      </div>
    </motion.div>
  );
};

export default NotificationPanel;
