"use client";

import Link from "next/link";
import { FaWindows } from "react-icons/fa";
import { FiArrowDown, FiArrowRight } from "react-icons/fi";

const WINDOWS_DOWNLOAD_URL = process.env.NEXT_PUBLIC_WINDOWS_DESKTOP_URL
  || "https://github.com/yoxaz-verse/obaol-automate-desktop/releases/latest/download/OBAOL-Supreme-Windows-x64.exe";

function trackWindowsDownload() {
  const windowWithDataLayer = window as Window & { dataLayer?: Array<Record<string, unknown>> };
  windowWithDataLayer.dataLayer?.push({
    event: "desktop_download",
    desktop_platform: "windows",
    release_channel: "beta",
  });
}

export default function HeroDesktopPanel() {
  return (
    <aside aria-label="OBAOL for Windows" className="mt-5 max-w-[42rem] border border-[var(--public-border)] bg-[var(--public-surface)]/80 p-4 sm:flex sm:items-center sm:justify-between sm:gap-5 sm:p-5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-abyssal text-brand-palladian dark:bg-brand-palladian dark:text-brand-abyssal">
          <FaWindows aria-hidden="true" size={18} />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-extrabold tracking-tight text-foreground">OBAOL for Windows</p>
            <span className="rounded-full border border-brand-truffle/30 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-brand-truffle dark:border-brand-flame/35 dark:text-brand-flame">Beta</span>
          </div>
          <p className="mt-1 text-xs font-medium leading-relaxed text-foreground/60">Windows 10/11 · 64-bit installer · Workspace notifications</p>
          <p className="mt-1 text-[10px] leading-relaxed text-foreground/45">Unsigned beta. Windows SmartScreen may request confirmation.</p>
        </div>
      </div>
      <div className="mt-4 flex shrink-0 flex-wrap items-center gap-4 sm:mt-0 sm:justify-end">
        <a
          href={WINDOWS_DOWNLOAD_URL}
          onClick={trackWindowsDownload}
          aria-label="Download OBAOL beta for Windows 10 or 11, 64-bit"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-abyssal px-4 text-sm font-extrabold text-brand-palladian transition-colors hover:bg-brand-abyssal/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-flame dark:bg-brand-palladian dark:text-brand-abyssal"
        >
          <FiArrowDown aria-hidden="true" /> Download
        </a>
        <Link href="/auth" className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-foreground/65 underline-offset-4 hover:text-foreground hover:underline">
          Use browser <FiArrowRight aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
