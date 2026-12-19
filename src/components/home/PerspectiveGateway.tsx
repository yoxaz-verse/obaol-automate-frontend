import Link from "next/link";
import { FiArrowRight, FiBriefcase, FiPackage, FiShoppingBag } from "react-icons/fi";

const roles = [
  {
    title: "Buyers",
    description: "Move from a requirement to verified supply, evidence, logistics, and destination receipt with a visible operating record.",
    href: "/roles/associate/importers",
    cta: "Explore the buyer role",
    icon: FiShoppingBag,
  },
  {
    title: "Suppliers & exporters",
    description: "Present supply clearly, align terms, coordinate verification, and prepare the commercial path to delivery.",
    href: "/roles/associate/suppliers",
    cta: "Explore the supplier role",
    icon: FiPackage,
  },
  {
    title: "Execution partners",
    description: "Contribute specialist work through clear assignments, evidence, and accountable handoffs across the trade journey.",
    href: "/roles",
    cta: "Explore partner roles",
    icon: FiBriefcase,
  },
] as const;

export default function PerspectiveGateway() {
  return (
    <section aria-labelledby="role-paths-heading" className="home-section border-b border-[var(--public-border)] bg-[var(--public-surface)]">
      <div className="public-layout-container px-6 py-16 sm:px-12 lg:py-24">
        <div className="max-w-3xl">
          <p className="home-kicker">Choose your perspective</p>
          <h2 id="role-paths-heading" className="home-heading mt-4">One trade journey. A clear place for every participant.</h2>
          <p className="mt-5 max-w-2xl text-base font-medium leading-relaxed text-foreground/70 sm:text-lg">Start with the shared workflow, then see the responsibilities, decisions, and value that apply to your role.</p>
        </div>

        <div className="mt-12 grid border-y border-[var(--public-border)] lg:grid-cols-3">
          {roles.map(({ title, description, href, cta, icon: Icon }, index) => (
            <article key={title} className="flex min-h-72 flex-col border-b border-[var(--public-border)] px-1 py-7 lg:border-b-0 lg:border-r lg:px-8 lg:last:border-r-0 lg:first:pl-0 lg:last:pr-0">
              <div className="flex items-center justify-between">
                <Icon aria-hidden="true" className="text-brand-truffle dark:text-brand-flame" size={22} />
                <span className="text-xs font-bold tabular-nums text-foreground/35">0{index + 1}</span>
              </div>
              <h3 className="mt-8 text-2xl font-extrabold tracking-tight text-foreground">{title}</h3>
              <p className="mt-4 flex-1 text-sm font-medium leading-relaxed text-foreground/65">{description}</p>
              <Link href={href} className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-brand-truffle hover:underline dark:text-brand-flame">
                {cta}<FiArrowRight aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
