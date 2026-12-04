"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { FiLoader } from "react-icons/fi";

type NavigationActionLinkProps = Omit<ComponentProps<typeof Link>, "children"> & {
  children: ReactNode;
  loadingText: ReactNode;
};

const plainPrimaryClick = (event: MouseEvent<HTMLAnchorElement>, target?: string) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && target !== "_blank";

/** Internal link with immediate, contextual feedback while its route is committing. */
export default function NavigationActionLink({ children, loadingText, className = "", onClick, target, href, ...props }: NavigationActionLinkProps) {
  const pathname = usePathname();
  const [pending, setPending] = useState(false);
  const originRef = useRef(pathname);

  useEffect(() => {
    if (pending && pathname !== originRef.current) setPending(false);
  }, [pathname, pending]);

  useEffect(() => {
    if (!pending) return;
    const watchdog = window.setTimeout(() => setPending(false), 15000);
    return () => window.clearTimeout(watchdog);
  }, [pending]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || !plainPrimaryClick(event, target)) return;
    if (pending) {
      event.preventDefault();
      return;
    }
    const destination = typeof href === "string" ? href : href.pathname || "";
    if (!destination || destination.split(/[?#]/)[0] === pathname) return;
    originRef.current = pathname;
    setPending(true);
  };

  return (
    <Link
      {...props}
      href={href}
      target={target}
      onClick={handleClick}
      aria-busy={pending || undefined}
      aria-disabled={pending || undefined}
      className={`navigation-action-link ${pending ? "navigation-action-link--loading" : ""} ${className}`.trim()}
    >
      {pending ? <FiLoader aria-hidden="true" className="shrink-0 animate-spin" /> : null}
      {pending ? <span>{loadingText}</span> : children}
      {pending ? <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{typeof loadingText === "string" ? loadingText : "Opening destination"}</span> : null}
    </Link>
  );
}
