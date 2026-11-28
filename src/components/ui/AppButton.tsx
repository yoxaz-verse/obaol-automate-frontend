"use client";

import { Button, type ButtonProps } from "@nextui-org/react";
import type { ReactNode } from "react";

export type AppButtonIntent =
  | "primary"
  | "secondary"
  | "tertiary"
  | "danger"
  | "success"
  | "warning"
  | "icon";

type LoadingContract =
  | { isLoading: boolean; loadingText: ReactNode }
  | { isLoading?: undefined; loadingText?: never };

export type AppButtonProps = Omit<ButtonProps, "isLoading"> & LoadingContract & {
  intent?: AppButtonIntent;
};

const intentProps: Record<AppButtonIntent, Pick<ButtonProps, "color" | "variant">> = {
  primary: { color: "primary", variant: "solid" },
  secondary: { color: "primary", variant: "bordered" },
  tertiary: { color: "default", variant: "flat" },
  danger: { color: "danger", variant: "solid" },
  success: { color: "success", variant: "solid" },
  warning: { color: "warning", variant: "solid" },
  icon: { color: "default", variant: "light" },
};

/**
 * The application-wide action primitive. It keeps NextUI's polymorphic/link,
 * loading, icon, keyboard, and press behavior while enforcing one visual
 * hierarchy across public, authentication, and dashboard surfaces.
 */
export function AppButton({ intent = "primary", className = "", isLoading, loadingText, children, isDisabled, ...props }: AppButtonProps) {
  const defaults = intentProps[intent];
  const label = isLoading ? loadingText : children;
  return (
    <Button
      {...defaults}
      {...props}
      className={`app-button app-button--${intent} ${isLoading ? "app-button--loading" : ""} ${className}`.trim()}
      isDisabled={Boolean(isDisabled) || Boolean(isLoading)}
      isLoading={isLoading}
      aria-busy={isLoading || undefined}
    >
      <span className="app-button__label">{label}</span>
      {isLoading ? <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{typeof loadingText === "string" ? loadingText : "Action in progress"}</span> : null}
    </Button>
  );
}

export default AppButton;
