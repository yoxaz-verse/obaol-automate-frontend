"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition, type MouseEvent, type ReactNode } from "react";

type RoleCardLinkProps = {
  href: string;
  className: string;
  icon: ReactNode;
  children: ReactNode;
};

export default function RoleCardLink({ href, className, icon, children }: RoleCardLinkProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    if (isPending) return;

    startTransition(() => router.push(href));
  }

  return (
    <Link href={href} prefetch={false} className={className} onClick={handleClick}>
      {isPending ? (
        <span
          aria-hidden="true"
          className="h-7 w-7 shrink-0 rounded-full border-2 border-current border-r-transparent text-brand-truffle motion-safe:animate-spin dark:text-brand-flame"
        />
      ) : icon}
      {children}
      <span role="status" className="sr-only">{isPending ? "Opening role page…" : ""}</span>
    </Link>
  );
}
