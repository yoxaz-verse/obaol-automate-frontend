import Link from "next/link";
import { FiArrowUpRight, FiMail, FiShield, FiTrash2 } from "react-icons/fi";
import Header from "@/components/home/header";
import Footer from "@/components/home/footer";
import ThemedContentWrapper from "@/components/layout/ThemedContentWrapper";
import IndiaFirstNote from "@/components/seo/IndiaFirstNote";
import { BUSINESS_IDENTITY } from "@/utils/businessIdentity";
import { buildMetadata, buildWebPageJsonLd } from "@/utils/seo";

const SUPPORT_EMAIL = BUSINESS_IDENTITY.email;

const ACCOUNT_DELETION_HREF = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
  "Account Deletion Request",
)}&body=${encodeURIComponent(
  "Registered name:\nRegistered email address:\nRegistered phone number:\nRequest: Please permanently delete my OBAOL account and associated personal data.",
)}`;

const DATA_DELETION_HREF = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
  "Personal Data Deletion Request",
)}&body=${encodeURIComponent(
  "Registered email address:\nDetails of the personal data I wish to delete:",
)}`;

export const metadata = buildMetadata({
  title: "Account & Data Deletion | OBAOL Supreme",
  description:
    "Request permanent account deletion or selective personal data removal for your OBAOL Supreme Private Limited account.",
  keywords: [
    "delete account",
    "data deletion",
    "OBAOL Supreme Private Limited",
    "privacy request",
  ],
  path: "/delete-account",
});

const webPageJsonLd = buildWebPageJsonLd({
  title: "Account & Data Deletion | OBAOL Supreme",
  description:
    "Official account and personal data deletion instructions for OBAOL Supreme Private Limited.",
  path: "/delete-account",
});

export default function DeleteAccountPage() {
  return (
    <section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <Header />
      <ThemedContentWrapper className="public-reading-page">
        <div className="mb-8">
          <IndiaFirstNote />
        </div>

        <h1>Account &amp; Data Deletion</h1>
        <p>
          <strong>OBAOL Supreme Private Limited</strong> provides users with a transparent way to
          request permanent deletion of their OBAOL account or deletion of specific personal data.
        </p>

        <div className="not-prose my-6 rounded-2xl border border-obaol-500/35 bg-obaol-500/10 p-4 text-sm text-foreground">
          <p className="flex items-start gap-2.5 font-semibold">
            <FiShield className="mt-0.5 shrink-0 text-obaol-600 dark:text-obaol-300" size={18} />
            <span>
              Security notice: Never send passwords, passkeys, or one-time passcodes (OTPs) by
              email. Our support team will never ask for them.
            </span>
          </p>
        </div>

        <div className="not-prose my-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-2xl border border-default-200 bg-content1 p-6 shadow-sm">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-obaol-500/15 px-3 py-1 text-xs font-bold text-obaol-700 dark:text-obaol-300">
                <FiTrash2 size={13} />
                Full Account Closure
              </span>
              <h2 className="mt-3 text-xl font-bold text-foreground">
                1. Account and Associated Data Deletion
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-default-600">
                Request permanent deletion of your OBAOL account and associated personal data by
                emailing{" "}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="font-semibold text-obaol-700 underline underline-offset-4 dark:text-obaol-300"
                >
                  {SUPPORT_EMAIL}
                </a>
                .
              </p>
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-default-500">
                Include in your email
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground/85">
                <li>Registered name</li>
                <li>Registered email address</li>
                <li>Registered phone number</li>
                <li>Request for permanent account deletion</li>
              </ul>
            </div>
            <a
              href={ACCOUNT_DELETION_HREF}
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-obaol-500 px-4 py-2.5 text-sm font-extrabold text-obaol-950 transition-colors hover:bg-obaol-400"
            >
              <FiMail size={16} />
              <span>Email: Account Deletion Request</span>
            </a>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-default-200 bg-content1 p-6 shadow-sm">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-obaol-500/15 px-3 py-1 text-xs font-bold text-obaol-700 dark:text-obaol-300">
                <FiMail size={13} />
                Selective Data Removal
              </span>
              <h2 className="mt-3 text-xl font-bold text-foreground">
                2. Data Deletion Without Account Deletion
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-default-600">
                Request deletion of specific personal data while keeping your OBAOL account active
                by emailing{" "}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="font-semibold text-obaol-700 underline underline-offset-4 dark:text-obaol-300"
                >
                  {SUPPORT_EMAIL}
                </a>
                .
              </p>
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-default-500">
                Include in your email
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground/85">
                <li>Registered email address</li>
                <li>Details of the data you wish to delete</li>
              </ul>
            </div>
            <a
              href={DATA_DELETION_HREF}
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-obaol-500/40 bg-obaol-500/10 px-4 py-2.5 text-sm font-extrabold text-obaol-700 transition-colors hover:bg-obaol-500/20 dark:text-obaol-300"
            >
              <FiMail size={16} />
              <span>Email: Personal Data Deletion Request</span>
            </a>
          </article>
        </div>

        <h2>Request Processing</h2>
        <p>
          Our team reviews every submission, verifies the identity of the registered account holder,
          and processes eligible deletion requests. You will receive confirmation or further
          instructions directly via your registered email address.
        </p>

        <h2>Data Retention</h2>
        <p>
          In accordance with our{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>, data deletion and retention follow
          these rules:
        </p>
        <ul>
          <li>
            <strong>Personal data deleted:</strong> Registered personal profile details (name, email
            address, phone numbers, account preferences), passkey and sign-in session credentials,
            and non-statutory personal engagement data are deleted or de-identified upon request
            verification.
          </li>
          <li>
            <strong>Short-lived security and telemetry records:</strong> Authentication sessions
            expire automatically at session expiry (<code>expiresAt</code>); authentication
            challenges, authorization intents, and verification tokens automatically expire after{" "}
            <strong>1 hour</strong>; trade document decision verification records expire after{" "}
            <strong>24 hours</strong>; and inland vehicle location logs expire after{" "}
            <strong>90 days</strong>.
          </li>
          <li>
            <strong>Retained trade, legal, and taxation records:</strong> Where an account is tied
            to executed or in-progress commercial trades, enquiries, contracts, invoices, audit logs,
            or regulatory compliance files, OBAOL Supreme Private Limited must retain only those
            specific records for the period required by applicable legal, taxation, regulatory, or
            contractual obligations. Once no longer required, stored data is removed during
            periodic retention reviews.
          </li>
        </ul>

        <div className="not-prose mt-8 flex flex-wrap items-center gap-4 border-t border-default-200 pt-6 text-sm">
          <Link
            href="/privacy-policy"
            className="inline-flex items-center gap-1.5 font-semibold text-obaol-700 underline underline-offset-4 hover:text-obaol-500 dark:text-obaol-300"
          >
            <span>Read Privacy Policy</span>
            <FiArrowUpRight size={15} />
          </Link>
          <Link
            href="/terms-and-conditions"
            className="inline-flex items-center gap-1.5 font-semibold text-foreground/75 underline underline-offset-4 hover:text-foreground"
          >
            <span>Terms &amp; Conditions</span>
            <FiArrowUpRight size={15} />
          </Link>
        </div>
      </ThemedContentWrapper>
      <Footer />
    </section>
  );
}
