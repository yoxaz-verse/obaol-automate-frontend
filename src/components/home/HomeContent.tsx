import { FiCheckCircle, FiFileText, FiLink, FiMapPin, FiShield, FiTruck, FiUsers } from "react-icons/fi";
import Header from "@/components/home/header";
import HeroSection, { HERO_STAGES } from "@/components/home/HeroSectionServer";
import DesktopDownloadSection from "@/components/home/DesktopDownloadSection";
import JoinRolesSection from "@/components/home/JoinRolesSection";
import WorkflowExplorer from "@/components/home/WorkflowExplorer";
import PerspectiveGateway from "@/components/home/PerspectiveGateway";
import CTASection from "@/components/home/ctasection";
import Footer from "@/components/home/footer";

const systemRoles = [
  { title: "Commercial alignment", description: "Buyers and suppliers agree the product, specification, quantity, terms, and delivery expectations.", icon: FiUsers },
  { title: "Independent verification", description: "Inspectors, laboratories, and documentation specialists produce evidence at the points that matter.", icon: FiShield },
  { title: "Coordinated movement", description: "Procurement, packaging, warehousing, transport, and freight partners work from one visible sequence.", icon: FiTruck },
] as const;

const trustSignals = [
  { title: "Verified participation", detail: "Distinct responsibilities and evidence for every party.", icon: FiCheckCircle },
  { title: "Operational records", detail: "Documents and handoffs stay connected to the trade.", icon: FiFileText },
  { title: "Visible coordination", detail: "Progress is shared across commercial and execution roles.", icon: FiLink },
  { title: "India-first reach", detail: "Domestic execution with support for global export markets.", icon: FiMapPin },
] as const;

export default function HomeContent() {
  return (
    <>
      <Header />
      <HeroSection />
      <JoinRolesSection />
      <DesktopDownloadSection />

      <section aria-labelledby="shared-system-heading" className="home-section border-b border-[var(--public-border)] bg-[var(--public-surface)]">
        <div className="public-layout-container px-6 py-16 sm:px-12 lg:py-24">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div>
              <p className="home-kicker">A shared trade system</p>
              <h2 id="shared-system-heading" className="home-heading mt-4">Specialists keep their role. The trade gains one operating structure.</h2>
            </div>
            <p className="max-w-2xl text-lg font-medium leading-relaxed text-foreground/70 lg:pt-8">
              OBAOL does not replace the people who source, verify, document, store, or move commodities. It connects their work so each handoff has context, ownership, and a visible next step.
            </p>
          </div>

          <div data-home-scroll-fade className="mt-12 grid border-y border-[var(--public-border)] md:grid-cols-3">
            {systemRoles.map(({ title, description, icon: Icon }, index) => (
              <article key={title} className="border-b border-[var(--public-border)] px-1 py-7 md:border-b-0 md:border-r md:px-7 md:last:border-r-0 first:md:pl-0 last:md:pr-0">
                <div className="flex items-center gap-3">
                  <Icon aria-hidden="true" className="text-brand-truffle dark:text-brand-flame" size={21} />
                  <span className="text-xs font-bold tabular-nums text-foreground/40">0{index + 1}</span>
                </div>
                <h3 className="mt-6 text-xl font-extrabold tracking-tight text-foreground">{title}</h3>
                <p className="mt-3 text-sm font-medium leading-relaxed text-foreground/65">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="execution-lifecycle" aria-labelledby="workflow-heading" className="home-section scroll-mt-24 border-b border-[var(--public-border)] bg-[var(--public-bg)]">
        <div className="public-layout-container px-6 py-16 sm:px-12 lg:py-24">
          <div data-home-scroll-fade className="max-w-3xl">
            <p className="home-kicker">From requirement to receipt</p>
            <h2 id="workflow-heading" className="home-heading mt-4">Ten execution stages. Four phases you can follow.</h2>
            <p className="mt-5 max-w-2xl text-base font-medium leading-relaxed text-foreground/70 sm:text-lg">
              Explore the operating journey without losing the details. Each phase shows the work, evidence, and handoff required to move a trade forward.
            </p>
          </div>
          <WorkflowExplorer stages={HERO_STAGES} />
        </div>
      </section>

      <PerspectiveGateway />

      <section aria-labelledby="trust-heading" className="home-section border-y border-[var(--public-border)] bg-brand-abyssal text-brand-palladian">
        <div className="public-layout-container px-6 py-16 sm:px-12 lg:py-24">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div>
              <p className="home-kicker !text-brand-flame">Trust is operational</p>
              <h2 id="trust-heading" className="mt-4 text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl lg:text-5xl">Confidence comes from visible work, not decorative claims.</h2>
            </div>
            <p className="max-w-xl text-lg font-medium leading-relaxed text-brand-palladian/70 lg:pt-8">
              OBAOL is built around accountable participation, documented evidence, and an India-first execution network that supports international trade.
            </p>
          </div>
          <div className="mt-12 grid border-y border-white/15 sm:grid-cols-2 lg:grid-cols-4">
            {trustSignals.map(({ title, detail, icon: Icon }) => (
              <article key={title} className="border-b border-white/15 px-1 py-6 sm:border-r sm:px-6 lg:border-b-0 lg:first:pl-0 lg:last:border-r-0">
                <Icon aria-hidden="true" className="text-brand-flame" size={20} />
                <h3 className="mt-5 font-extrabold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-palladian/60">{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CTASection eyebrow="Continue the explanation" title="See how OBAOL works in practice." description="Review the complete execution model, responsibilities, and handoffs before choosing how you want to participate." href="/how-it-works" label="Explore how OBAOL works" />
      <Footer />
    </>
  );
}
