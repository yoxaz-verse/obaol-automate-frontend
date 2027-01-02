"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button, Card, CardBody, Chip, Spinner } from "@nextui-org/react";
import { FiAlertTriangle, FiArrowRight, FiBriefcase, FiCompass, FiSettings, FiTruck } from "react-icons/fi";
import { useTransportCompany } from "./TransportCompanyScope";

export const transportNavigation = [
  { label: "Overview", icon: FiCompass, links: [["Control center", "/dashboard/inland-transportation"]] },
  { label: "Discover", icon: FiBriefcase, links: [["Truck directory", "/dashboard/partners-directory?tab=transport"], ["Opportunities", "/dashboard/inland-transportation/opportunities"]] },
  { label: "Operate", icon: FiTruck, links: [["Trips", "/dashboard/inland-transportation/trips"], ["Documents", "/dashboard/inland-transportation/documents"]] },
  { label: "Manage", icon: FiSettings, links: [["Fleet & drivers", "/dashboard/inland-transportation/fleet"], ["Transport profile", "/dashboard/inland-transportation/profile"]] },
] as const;
const activeRoute = (pathname: string, href: string) => {
  if (href.includes("?tab=transport")) return pathname.startsWith("/dashboard/inland-transportation/directory/");
  return pathname === href || (href !== "/dashboard/inland-transportation" && pathname.startsWith(`${href}/`));
};
export function TransportHeader({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  const {companyId}=useTransportCompany(),pathname=usePathname();
  return <><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-obaol-600"><FiTruck /> Transportation workspace</p><h1 className="mt-2 text-3xl font-black tracking-tight">{title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-default-500">{description}</p></div>{action}</div><nav className="grid gap-2 rounded-2xl border border-default-200 bg-content1 p-2 md:grid-cols-4" aria-label="Transportation lifecycle">{transportNavigation.map(group=>{const Icon=group.icon,groupActive=group.links.some(([,href])=>activeRoute(pathname,href));return <div key={group.label} className={`rounded-xl p-2 ${groupActive?"bg-obaol-50":""}`}><p className={`mb-1 flex items-center gap-2 px-2 text-[11px] font-black uppercase tracking-wider ${groupActive?"text-obaol-700":"text-default-400"}`}><Icon/>{group.label}</p><div className="flex gap-1 overflow-x-auto md:flex-col">{group.links.map(([label,href])=>{const active=activeRoute(pathname,href),publicRoute=href.includes("?tab=transport");return <Link key={href} aria-current={active?"page":undefined} href={`${href}${companyId&&!publicRoute?`?companyId=${companyId}`:""}`} className={`whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-bold transition ${active?"bg-obaol-600 text-white":"text-default-600 hover:bg-default-100 hover:text-obaol-700"}`}>{label}</Link>})}</div></div>})}</nav></>;
}
export function TransportLoading(){return <div className="grid min-h-56 place-items-center"><Spinner label="Loading transport workspace"/></div>}
export function TransportError({ retry, error }: { retry?:()=>void; error?:any }){const status=error?.response?.status;const message=error?.response?.data?.message||error?.message;return <Card className="border-danger-200"><CardBody className="items-center gap-3 py-12 text-center"><FiAlertTriangle className="text-3xl text-danger"/><h2 className="font-black">{status===403?"Transport access is restricted":"This transport data could not be loaded"}</h2><p className="text-sm text-default-500">{message||"Check your access or connection and try again."}</p>{retry&&<Button onPress={retry}>Retry</Button>}</CardBody></Card>}
export function TransportScopeRequired(){const {companies,loading,staff}=useTransportCompany();if(loading)return <TransportLoading/>;return <TransportEmpty title={companies.length?"Select a transport company":"Transport capability is not configured"} description={companies.length?"Choose the transporter you want to manage. Trips, fleet, documents, opportunities, and profile data will stay scoped to that company.":staff?"No approved inland-logistics company is available in your management scope.":"Your company must be approved for Inland Logistics before this workspace can be used."}/>}
export function TransportEmpty({title,description,href,label}:{title:string;description:string;href?:string;label?:string}){return <Card><CardBody className="items-center gap-3 py-14 text-center"><FiTruck className="text-4xl text-default-300"/><h2 className="text-xl font-black">{title}</h2><p className="max-w-lg text-sm text-default-500">{description}</p>{href&&<Button as={Link} href={href} color="primary" endContent={<FiArrowRight/>}>{label||"Continue"}</Button>}</CardBody></Card>}
export function TripStatus({value}:{value:string}){const color:any=value==="COMPLETED"?"success":value==="EXCEPTION"?"danger":["IN_TRANSIT","DISPATCHED"].includes(value)?"primary":value==="CANCELLED"?"default":"warning";return <Chip size="sm" color={color} variant="flat">{String(value||"PLANNED").replaceAll("_"," ")}</Chip>}
