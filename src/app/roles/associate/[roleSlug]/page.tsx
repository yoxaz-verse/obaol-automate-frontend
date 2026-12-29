import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/home/header";
import Footer from "@/components/home/footer";
import ThemedContentWrapper from "@/components/layout/ThemedContentWrapper";
import { getPublishedRoleScenarios } from "@/data/realLifeScenarios";
import { buildMetadata, buildWebPageJsonLd } from "@/utils/seo";
import {
  type AssociateRoleDefinition,
  associateRoleGroups,
  associateRoleSlugs,
  getAssociateRoleBySlug,
  getAssociateRolePath,
} from "@/data/associateRoles";
import {
  FiArrowLeft,
  FiArrowRight,
  FiBriefcase,
  FiCheck,
  FiCheckCircle,
  FiHelpCircle,
  FiMapPin,
  FiShield,
  FiStar,
  FiUsers,
} from "react-icons/fi";

type Params = { roleSlug: string };
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return associateRoleSlugs.map((roleSlug) => ({ roleSlug }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const role = getAssociateRoleBySlug(params.roleSlug);
  if (!role)
    return buildMetadata({
      title: "Associate Business Roles | OBAOL",
      description:
        "Explore the verified business roles that participate in OBAOL commodity workflows.",
      path: "/roles/associate",
    });
  return buildMetadata({
    title: role.seo.title,
    description: role.seo.description,
    keywords: role.seo.keywords,
    path: getAssociateRolePath(role.slug),
    type: "article",
  });
}

const capabilityStatuses = [
  {
    field: "availableNow",
    label: "Live capability",
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  {
    field: "comingNext",
    label: "Planned",
    badge: "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-400",
  },
  {
    field: "collaborationOpportunities",
    label: "Open to collaboration",
    badge: "border-purple-500/25 bg-purple-500/10 text-purple-700 dark:text-purple-300",
  },
] as const;

const capabilityColumns = ["Problem", "Solution", "Status"] as const;
const capabilityColumnsLayout = "md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_11rem] md:gap-8 md:px-6 lg:gap-10 lg:px-8";
const capabilityMobileLabel = "mb-1 block text-xs font-semibold tracking-wide text-[var(--public-muted)] md:hidden";

function CapabilityTable({
  role,
  registrationHref,
}: {
  role: AssociateRoleDefinition;
  registrationHref: string;
}) {
  return (
    <div
      role="table"
      aria-labelledby="capability-status-heading"
      data-testid="associate-capability-sections"
      className="public-surface-card overflow-hidden rounded-2xl border"
    >
      <div
        role="row"
        className={`sr-only md:not-sr-only md:grid md:border-b md:border-[var(--public-border)] md:bg-[var(--public-inset)] md:py-4 ${capabilityColumnsLayout}`}
      >
        {capabilityColumns.map((column) => (
          <div key={column} role="columnheader" className="text-sm font-bold tracking-wide text-[var(--public-text)]">
            {column}
          </div>
        ))}
      </div>
      {capabilityStatuses.flatMap(({ field, label, badge }) =>
        role[field].map(({ problem, solution }) => (
          <div
            key={problem}
            role="row"
            className={`grid gap-4 border-b border-default-200/70 px-5 py-5 last:border-b-0 md:py-6 ${capabilityColumnsLayout}`}
          >
            <div role="cell" className="min-w-0 text-sm font-semibold leading-6 text-foreground md:text-base">
              <span aria-hidden="true" className={capabilityMobileLabel}>Problem</span>
              {problem}
            </div>
            <div role="cell" className="min-w-0 text-sm leading-6 text-foreground/80 md:text-base">
              <span aria-hidden="true" className={capabilityMobileLabel}>Solution</span>
              {field === "collaborationOpportunities" && (
                <strong className="block text-foreground">Share your workflow needs</strong>
              )}
              {solution}
              {field === "collaborationOpportunities" && (
                <Link href={registrationHref} className="mt-2 block w-fit font-semibold text-foreground underline underline-offset-4">
                  Register and discuss collaboration
                </Link>
              )}
            </div>
            <div role="cell">
              <span aria-hidden="true" className={capabilityMobileLabel}>Status</span>
              <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${badge}`}>
                {label}
              </span>
            </div>
          </div>
        )),
      )}
    </div>
  );
}

export default async function AssociateRoleDetailPage({
  params,
}: {
  params: Params;
}) {
  const role = getAssociateRoleBySlug(params.roleSlug);
  if (!role) notFound();
  const realLifeScenarios = await getPublishedRoleScenarios(role.slug);

  const group = associateRoleGroups.find((item) => item.key === role.group);
  const relatedRoles = role.relatedRoles
    .map(getAssociateRoleBySlug)
    .filter(Boolean);
  const registrationHref = `/auth/register?intent=${role.registrationIntent}&prefill=${encodeURIComponent(role.displayName)}`;

  const webPageJsonLd = buildWebPageJsonLd({
    title: role.seo.title,
    description: role.seo.description,
    path: getAssociateRolePath(role.slug),
  });
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: role.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Roles", item: "https://obaol.com/roles" },
      { "@type": "ListItem", position: 2, name: "Associates", item: "https://obaol.com/roles/associate" },
      {
        "@type": "ListItem",
        position: 3,
        name: role.displayName,
        item: `https://obaol.com${getAssociateRolePath(role.slug)}`,
      },
    ],
  };

  return (
    <section className="min-h-screen overflow-hidden bg-background text-foreground selection:bg-orange-500/30">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header />
      <ThemedContentWrapper>
        <main>
          {/* Hero Section */}
          <section className="public-hero relative overflow-hidden">
            <div className="absolute left-1/2 top-0 h-96 w-full max-w-4xl -translate-x-1/2 rounded-full bg-orange-500/5 blur-[120px] public-decoration" />
            <div className="container mx-auto max-w-6xl px-4 public-layout-container relative z-10">
              <Link
                href="/roles/associate"
                className="public-back-link group"
              >
                <FiArrowLeft className="transition-transform group-hover:-translate-x-1" />
                Back to Associate roles
              </Link>
              <div className="public-hero-content max-w-4xl space-y-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-orange-500/25 bg-orange-500/10 px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-orange-500">
                    {group?.label}
                  </span>
                  {role.participationModes.map((mode) => (
                    <span
                      key={mode}
                      className="rounded-full border border-default-200/80 bg-content1/80 px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.15em] text-foreground/60"
                    >
                      {mode === "SERVICE" ? "Trade services" : mode}
                    </span>
                  ))}
                </div>

                <h1 className="public-hero-title">
                  {role.displayName}{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-500 to-orange-600 italic">
                    on OBAOL
                  </span>
                </h1>

                <p className="public-hero-description max-w-3xl">
                  {role.longDescription}
                </p>

                <div className="relative overflow-hidden rounded-2xl border border-default-200/80 border-l-4 border-l-orange-500 bg-content1/50 p-5 backdrop-blur-xs max-w-3xl shadow-2xs">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-orange-500">
                    <FiStar className="h-3.5 w-3.5" /> Best suited to
                  </div>
                  <p className="mt-2 font-semibold leading-7 text-foreground/85">
                    {role.bestFor}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href={registrationHref}
                    className="public-button public-button--primary group shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/30 transition-all"
                  >
                    {role.ctaLabel}{" "}
                    <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                  </Link>
                  <a
                    href="#qualification"
                    className="public-button public-button--secondary"
                  >
                    Check eligibility
                  </a>
                </div>
              </div>
            </div>
          </section>

          {role.serviceJourney && (
            <section
              aria-labelledby="service-journey-heading"
              className="public-standard-section border-y border-default-200/60 bg-foreground/[0.025] py-16"
              data-testid="associate-service-journey"
            >
              <div className="container mx-auto max-w-6xl px-4 public-layout-container">
                <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
                  <div className="lg:sticky lg:top-24">
                    <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/25 bg-orange-500/10 px-3.5 py-1 text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                      <FiMapPin className="h-3.5 w-3.5" /> {role.serviceJourney.eyebrow}
                    </span>
                    <h2 id="service-journey-heading" className="mt-4 text-3xl font-black tracking-tight md:text-5xl">
                      {role.serviceJourney.title}
                    </h2>
                    <p className="mt-5 max-w-xl text-base leading-7 text-foreground/65">
                      {role.serviceJourney.description}
                    </p>
                    <div className="mt-8 rounded-3xl border border-orange-500/20 bg-orange-500/[0.06] p-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm shadow-orange-500/25">
                        <FiCheckCircle className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-lg font-black">{role.serviceJourney.completionTitle}</h3>
                      <p className="mt-2 text-sm leading-6 text-foreground/65">
                        {role.serviceJourney.completionDescription}
                      </p>
                    </div>
                  </div>

                  <ol className="grid gap-4 sm:grid-cols-2">
                    {role.serviceJourney.steps.map((step, index) => (
                      <li
                        key={step.title}
                        className="public-surface-card group relative overflow-hidden rounded-3xl border border-default-200/70 bg-background p-6 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-orange-500/35 hover:shadow-md"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-sm font-black text-orange-500 transition-colors group-hover:bg-orange-500 group-hover:text-white">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="text-[10px] font-black uppercase tracking-[0.16em] text-foreground/35">
                            Step {index + 1}
                          </span>
                        </div>
                        <h3 className="mt-5 text-xl font-black tracking-tight">{step.title}</h3>
                        <p className="mt-3 text-sm leading-6 text-foreground/65">{step.description}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </section>
          )}

          {/* Capabilities & Features Section */}
          <section
            aria-labelledby="capability-status-heading"
            className="public-standard-section border-y border-default-200/60 bg-content1/30 py-16"
          >
            <div className="container mx-auto max-w-6xl px-4 public-layout-container">
              <h2
                id="capability-status-heading"
                className="mb-6 text-3xl font-black tracking-tight md:text-5xl"
              >
                Features for {role.displayName}
              </h2>
              <CapabilityTable role={role} registrationHref={registrationHref} />
            </div>
          </section>

          {realLifeScenarios.length > 0 && (
            <section aria-labelledby="real-life-scenarios-heading" className="public-standard-section border-b border-default-200/60 py-16">
              <div className="container mx-auto max-w-6xl px-4 public-layout-container">
                <div className="mb-10 max-w-3xl">
                  <span className="inline-flex rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-orange-500">Real-life scenarios</span>
                  <h2 id="real-life-scenarios-heading" className="mt-3 text-3xl font-black tracking-tight md:text-5xl">Real-Life Scenarios for {role.displayName}</h2>
                  <p className="mt-4 leading-7 text-foreground/65">Explore illustrative situations based on challenges businesses in this role commonly face, and see how a more accountable workflow can help.</p>
                </div>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {realLifeScenarios.map((scenario) => (
                    <article key={scenario._id} className="public-surface-card flex flex-col rounded-3xl border border-default-200/70 bg-content1/30 p-6 shadow-2xs transition-all hover:-translate-y-1 hover:border-orange-500/35 hover:shadow-md">
                      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-orange-500">Industry scenario</span>
                      <h3 className="mt-4 text-xl font-black leading-7">{scenario.h1}</h3>
                      <p className="mt-3 flex-1 text-sm leading-6 text-foreground/65">{scenario.excerpt}</p>
                      <Link href={`${getAssociateRolePath(role.slug)}/real-life-scenarios/${scenario.slug}`} className="mt-6 inline-flex items-center gap-2 font-bold text-orange-500">Read scenario <FiArrowRight /></Link>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Qualification Section */}
          <section
            id="qualification"
            aria-labelledby="qualification-heading"
            className="public-standard-section scroll-mt-24 py-16"
          >
            <div className="container mx-auto grid max-w-6xl gap-8 px-4 public-layout-container lg:grid-cols-[0.85fr_1.15fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-orange-500">
                  Qualification
                </span>
                <h2
                  id="qualification-heading"
                  className="mt-3 text-3xl font-black tracking-tight md:text-5xl"
                >
                  Is this your business?
                </h2>
                <p className="mt-4 text-base leading-7 text-foreground/65">
                  This role fits when the registered company—not only the person applying—meets these conditions.
                </p>
              </div>
              <div className="public-surface-card rounded-[2rem] border border-default-200/70 bg-background p-6 md:p-8 shadow-sm">
                <div className="grid gap-3.5">
                  {role.eligibility.map((item) => (
                    <div
                      key={item}
                      className="group flex items-start gap-3.5 rounded-xl border border-default-200/60 bg-content1/30 p-4 transition-all hover:bg-content1/60 hover:border-orange-500/30"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                        <FiCheck className="h-4 w-4 stroke-[3]" />
                      </div>
                      <span className="text-sm font-semibold leading-6 text-foreground/80">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Registration choices */}
          <section
            aria-labelledby="business-account-heading"
            className="public-standard-section border-y border-default-200/60 bg-content1/30 py-16"
          >
            <div className="container mx-auto max-w-6xl px-4 public-layout-container">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="group rounded-[2rem] border border-orange-500/30 bg-background p-8 shadow-sm transition-all hover:shadow-md hover:border-orange-500/50">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                    <FiBriefcase className="text-2xl" />
                  </div>
                  <h2
                    id="business-account-heading"
                    className="text-2xl font-black"
                  >
                    Register as an Associate
                  </h2>
                  <p className="mt-4 leading-7 text-foreground/65">
                    Choose this route when you are authorized to register the company and can provide its legal and operating details.
                  </p>
                  <Link
                    href={registrationHref}
                    className="public-button public-button--primary mt-6 group/btn inline-flex items-center gap-2 shadow-md shadow-orange-500/20"
                  >
                    Register as an Associate{" "}
                    <FiArrowRight className="transition-transform group-hover/btn:translate-x-1" />
                  </Link>
                </div>
                <div className="group rounded-[2rem] border border-default-200/70 bg-background p-8 shadow-sm transition-all hover:shadow-md hover:border-default-300">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-foreground/5 text-foreground/60 group-hover:bg-foreground group-hover:text-background transition-colors">
                    <FiUsers className="text-2xl" />
                  </div>
                  <h2 className="text-2xl font-black">Joining as an individual?</h2>
                  <p className="mt-4 leading-7 text-foreground/65">
                    Individuals who build relationships and coordinate trade execution should review the Operator role instead.
                  </p>
                  <Link
                    href="/roles/operator"
                    className="mt-6 inline-flex items-center gap-2 font-bold text-orange-500 hover:text-orange-600 transition-colors group/link"
                  >
                    Explore Operator{" "}
                    <FiArrowRight className="transition-transform group-hover/link:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* FAQs */}
          <section
            aria-labelledby="faq-heading"
            className="public-standard-section py-16"
          >
            <div className="container mx-auto max-w-6xl px-4 public-layout-container">
              <div className="mb-10 flex items-center gap-4">
                <div className="rounded-xl bg-orange-500/10 p-3 text-orange-500">
                  <FiHelpCircle className="h-6 w-6" />
                </div>
                <h2 id="faq-heading" className="text-3xl font-black">
                  Frequently asked questions
                </h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {role.faqs.map((faq) => (
                  <article
                    key={faq.question}
                    className="public-surface-card rounded-3xl border border-default-200/70 bg-content1/30 p-7 shadow-2xs transition-all hover:border-orange-500/30 hover:shadow-sm"
                  >
                    <h3 className="text-xl font-bold leading-7 text-foreground">
                      {faq.question}
                    </h3>
                    <p className="mt-3 leading-7 text-foreground/65">
                      {faq.answer}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Related roles */}
          {relatedRoles.length > 0 && (
            <section
              aria-labelledby="related-heading"
              className="public-standard-section border-t border-default-200/60 bg-foreground/[0.025] py-16"
            >
              <div className="container mx-auto max-w-6xl px-4 public-layout-container">
                <h2 id="related-heading" className="text-3xl font-black">
                  Companies you may work alongside
                </h2>
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedRoles.map(
                    (relatedRole) =>
                      relatedRole && (
                        <Link
                          key={relatedRole.slug}
                          href={getAssociateRolePath(relatedRole.slug)}
                          className="public-surface-card group rounded-3xl border border-default-200/70 bg-background p-6 transition-all hover:-translate-y-1 hover:border-orange-500/40 hover:shadow-md"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-bold text-foreground">
                              {relatedRole.displayName}
                            </span>
                            <FiArrowRight className="text-orange-500 transition-transform group-hover:translate-x-1" />
                          </div>
                          <p className="mt-3 text-sm leading-6 text-foreground/65">
                            {relatedRole.shortDescription}
                          </p>
                        </Link>
                      )
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Final CTA */}
          <section className="public-standard-section text-center py-20">
            <div className="container mx-auto max-w-3xl px-4 public-layout-container">
              <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10 text-2xl text-orange-500 border border-orange-500/20 shadow-2xs">
                <FiShield />
              </div>
              <h2 className="text-3xl font-black md:text-5xl">
                Ready to register the company?
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-foreground/65">
                Complete the business profile, select the right participation mode, and provide the capabilities that should shape the company&apos;s workspace.
              </p>
              <Link
                href={registrationHref}
                className="public-button public-button--primary group mt-8 shadow-lg shadow-orange-500/25 hover:shadow-orange-500/35 transition-all"
              >
                {role.ctaLabel}{" "}
                <FiArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </section>
        </main>
      </ThemedContentWrapper>
      <Footer />
    </section>
  );
}

