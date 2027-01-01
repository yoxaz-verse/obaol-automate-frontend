import Link from "next/link";
import { FiArrowRight, FiClipboard, FiPackage, FiTruck } from "react-icons/fi";
import { LuFlaskConical, LuHandshake, LuShip, LuSprout, LuWarehouse } from "react-icons/lu";
import RoleCardLink from "./RoleCardLink";

const roles = [
  { title: "Buyer", detail: "Source commodities and coordinate purchasing.", slug: "traders", icon: LuHandshake },
  { title: "Supplier", detail: "List available commodities and connect with buyers.", slug: "suppliers", icon: LuSprout },
  { title: "Quality Lab", detail: "Test samples and share quality reports.", slug: "quality-testing-labs", icon: LuFlaskConical },
  { title: "Warehouse", detail: "Store, handle, and stage commodities.", slug: "warehouse-owners", icon: LuWarehouse },
  { title: "Packaging", detail: "Pack, label, and prepare goods for dispatch.", slug: "packaging-companies", icon: FiPackage },
  { title: "Logistics", detail: "Coordinate inland transport, freight, and shipping.", slug: "logistics-providers", icon: FiTruck },
  { title: "Freight Forwarders", detail: "Arrange international shipments and coordinate carrier bookings.", slug: "freight-forwarders", icon: LuShip },
  { title: "Procurement", detail: "Coordinate sourcing, stock checks, and pickup.", slug: "procurement-partners", icon: FiClipboard },
] as const;

export default function JoinRolesSection() {
  return (
    <section aria-labelledby="join-roles-heading" className="border-b border-[var(--public-border)] bg-[var(--public-bg)]">
      <div className="public-layout-container px-6 py-9 sm:px-12 lg:py-12">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <h2 id="join-roles-heading" className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Who can join OBAOL?
            </h2>
            <p className="mt-2 text-sm font-medium leading-relaxed text-foreground/70 sm:text-base">
              Find your place in the trade, from sourcing and testing to storage and delivery.
            </p>
          </div>
          <Link
            href="/roles/associate"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-extrabold text-brand-truffle hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-brand-flame"
          >
            Explore more roles <FiArrowRight aria-hidden="true" />
          </Link>
        </div>

        <ul role="list" className="mt-6 grid grid-cols-1 gap-4 min-[380px]:grid-cols-2 lg:grid-cols-4">
          {roles.map(({ title, detail, slug, icon: Icon }) => (
            <li key={slug}>
              <RoleCardLink
                href={`/roles/associate/${slug}`}
                icon={<Icon aria-hidden="true" className="text-brand-truffle dark:text-brand-flame" size={28} />}
                className="flex h-full flex-col items-center rounded-xl border border-[var(--public-border)] bg-[var(--public-surface)] px-4 py-5 text-center sm:px-5 sm:py-6 transition-colors hover:border-brand-truffle hover:bg-brand-truffle/5 focus-visible:border-brand-truffle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-truffle motion-reduce:transition-none dark:hover:border-brand-flame dark:hover:bg-brand-flame/5 dark:focus-visible:border-brand-flame dark:focus-visible:outline-brand-flame"
              >
                <h3 className="mt-3 text-base font-extrabold sm:text-lg text-foreground">{title}</h3>
                <p className="mt-2 text-sm font-medium leading-relaxed text-foreground/70">{detail}</p>
              </RoleCardLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
