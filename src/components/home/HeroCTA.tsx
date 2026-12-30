import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function HeroCTA() {
  return (
    <div className="mt-8">
      <Link href="/auth/register" className="group inline-flex min-h-12 max-w-full items-center gap-4 rounded-lg bg-brand-abyssal px-5 py-3 text-brand-palladian transition-colors hover:bg-brand-blue dark:bg-brand-flame dark:text-brand-abyssal dark:hover:bg-brand-oatmeal">
        <span>
          <span className="block text-sm font-extrabold">Be part of OBAOL</span>
          <span className="mt-0.5 block text-xs font-semibold">One trade workspace for every role, free to access</span>
        </span>
        <FiArrowRight aria-hidden="true" className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
