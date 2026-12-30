"use client";

import { FormEvent, MouseEvent, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { browserSupportsWebAuthn, startAuthentication } from "@simplewebauthn/browser";
import { FiArrowLeft, FiCheck, FiEye, FiEyeOff, FiKey, FiLoader, FiMail, FiRefreshCw, FiShield, FiTool, FiUser, FiUsers, FiX } from "react-icons/fi";
import AuthContext from "@/context/AuthContext";
import { postData } from "@/core/api/apiHandler";
import { clearGoogleButton, loadGoogleGsi, renderGoogleButton } from "@/utils/googleGsi";
import { AuthMode, AuthStatus, PublicAuthRole, authDestination, formatAuthCountdown, isValidEmail, normalizeAuthError, safeDashboardReturnTo } from "@/utils/unifiedAuth";
import AuthLayout from "./AuthLayout";
import { isObaolMobileShell, requestMobileAuth } from "@/utils/mobileAuthBridge";

type Stage = "email" | "methods" | "role" | "otp";
type PostAuthPhase = "idle" | "verifying" | "redirecting" | "delayed";
type Props = { initialMode?: AuthMode; initialRole?: PublicAuthRole; prefill?: string; intent?: string; returnTo?: string };

const fieldClass = "h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-brand-abyssal lg:text-sm transition focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-[var(--app-focus)] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-white/[0.04] dark:text-brand-palladian";
const primaryClass = "inline-flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-obaol-400 to-obaol-600 px-5 text-sm font-black text-obaol-950 shadow-lg shadow-obaol-500/15 transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obaol-500 disabled:cursor-not-allowed disabled:opacity-55";
const secondaryClass = "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 transition hover:border-obaol-500/60 hover:bg-obaol-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obaol-500 disabled:opacity-55 dark:border-white/15 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.07]";

export default function UnifiedAuthFlow({ initialRole = "Associate", prefill = "", intent = "", returnTo = "" }: Props) {
  const router = useRouter();
  const { isAuthenticated, loading: sessionLoading, user, refreshUser } = useContext(AuthContext);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [stage, setStage] = useState<Stage>("email");
  const [email, setEmail] = useState(prefill.trim());
  const [otpMethod] = useState<"email">("email");
  const [role, setRole] = useState<PublicAuthRole>(initialRole);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState("");
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [otpExpiresAt, setOtpExpiresAt] = useState(0);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [passkeySupported, setPasskeySupported] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [googleError, setGoogleError] = useState("");
  const [pendingGoogleCredential, setPendingGoogleCredential] = useState("");
  const [mobileShell, setMobileShell] = useState<boolean | null>(null);
  const [nativeGoogleSignup, setNativeGoogleSignup] = useState(false);
  const [isDesktopApp, setIsDesktopApp] = useState(false);
  const [postAuthPhase, setPostAuthPhase] = useState<PostAuthPhase>("idle");
  const [redirectDestination, setRedirectDestination] = useState("/dashboard");
  const emailId = useId();
  const passwordId = useId();
  const otpId = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const redirectHeadingRef = useRef<HTMLHeadingElement>(null);
  const authStateRef = useRef({ email, mode, role, rememberMe });
  authStateRef.current = { email, mode, role, rememberMe };
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
  const googleContainerId = "unified-google-auth";
  const isBusy = Boolean(busy) || postAuthPhase !== "idle";

  const finishAuthentication = useCallback(async (next?: string) => {
    const destination = safeDashboardReturnTo(returnTo) || next || "/dashboard";
    setRedirectDestination(destination);
    setPostAuthPhase("redirecting");
    try {
      const refreshed = await refreshUser();
      if (!refreshed) {
        const cookieError: any = new Error("Session cookie blocked.");
        cookieError.code = "SESSION_COOKIE_BLOCKED";
        throw cookieError;
      }
      router.replace(destination);
      router.refresh();
    } catch (error) {
      setPostAuthPhase("idle");
      throw error;
    }
  }, [refreshUser, returnTo, router]);

  useEffect(() => {
    if (!sessionLoading && isAuthenticated && user && postAuthPhase === "idle") {
      const destination = safeDashboardReturnTo(returnTo) || authDestination(user);
      setRedirectDestination(destination);
      setPostAuthPhase("redirecting");
      router.replace(destination);
      router.refresh();
    }
  }, [isAuthenticated, postAuthPhase, returnTo, router, sessionLoading, user]);

  useEffect(() => {
    if (postAuthPhase !== "redirecting") return;
    redirectHeadingRef.current?.focus();
    const timer = window.setTimeout(() => setPostAuthPhase("delayed"), 10_000);
    return () => window.clearTimeout(timer);
  }, [postAuthPhase]);

  useEffect(() => {
    if (emailRef.current) setEmail(emailRef.current.value);
    const isMobile = isObaolMobileShell();
    setMobileShell(isMobile);
    if (!isMobile && window.matchMedia("(min-width: 1024px)").matches) emailRef.current?.focus();
    try { setPasskeySupported(browserSupportsWebAuthn()); } catch { setPasskeySupported(false); }
    const desktopApp = typeof window !== "undefined" && Boolean(window.obaolDesktop?.isDesktop);
    setIsDesktopApp(desktopApp);
    if (desktopApp || isMobile) {
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (!otpExpiresAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [otpExpiresAt]);

  const beginOtpWindow = () => {
    const timestamp = Date.now();
    setNow(timestamp);
    setOtp("");
    setOtpExpiresAt(timestamp + 3 * 60 * 1000);
    setResendAt(timestamp + 2 * 60 * 1000);
    setStage("otp");
  };

  const showError = (error: any) => setStatus(normalizeAuthError(error));

  const redirectExistingAccountToSignIn = useCallback((accountEmail = authStateRef.current.email) => {
    setMode("signin");
    setStage("methods");
    setPassword("");
    setOtp("");
    const params = new URLSearchParams({ mode: "signin", prefill: accountEmail.trim().toLowerCase(), reason: "account-exists" });
    if (intent) params.set("intent", intent);
    window.history.replaceState(window.history.state, "", `/auth?${params.toString()}`);
    setStatus({
      tone: "info",
      code: "ACCOUNT_EXISTS",
      message: "An account already exists for this email. Sign in to continue.",
    });
  }, [intent]);

  const continueFromEmail = async (event: FormEvent) => {
    event.preventDefault();
    if (isBusy) return;
    if (!isValidEmail(email)) {
      setStatus({ tone: "error", message: "Enter a valid email address." });
      return;
    }
    setStatus(null);
    setBusy("identify");
    try {
      const response = await postData("/auth/identify", { email: email.trim().toLowerCase() });
      const next = String(response.data?.next || "");
      if (next === "SIGN_IN") {
        setMode("signin");
        setStage("methods");
      } else if (next === "RESUME_ONBOARDING") {
        setMode("signin");
        await postData("/verification/send-otp-existing", { method: "email", identifier: email.trim().toLowerCase() });
        beginOtpWindow();
        setStatus({ tone: "info", message: "Enter the email code to resume your onboarding." });
      } else {
        setMode("signup");
        setStage("role");
      }
    } catch (error: any) {
      showError(error);
    } finally {
      setBusy("");
    }
  };

  const handleNativeGoogle = async (intent: "login" | "register") => {
    if (isBusy) return;
    setBusy("google");
    setStatus(null);
    try {
      const result = await requestMobileAuth({ provider: "google", role, intent, rememberMe });
      if (result.ok === true) return; // The native shell installs the session and opens the next page.
      if (intent === "login" && result.code === "ACCOUNT_NOT_FOUND") {
        setNativeGoogleSignup(true);
        setMode("signup");
        setEmail("");
        setStage("role");
        setStatus({ tone: "info", message: "Choose an account type to continue with Google." });
      } else {
        setStatus({ tone: "error", message: result.error });
      }
    } catch {
      setStatus({ tone: "error", message: "Google sign-in could not be completed. Please try again." });
    } finally {
      setBusy("");
    }
  };

  const startNewAccount = async () => {
    if (isBusy) return;
    if (nativeGoogleSignup) return handleNativeGoogle("register");
    setBusy("signup");
    setStatus(null);
    try {
      if (pendingGoogleCredential) {
        const result = await postData("/auth/google", { idToken: pendingGoogleCredential, intent: "register", role, rememberMe });
        setPendingGoogleCredential("");
        await finishAuthentication(result.data?.next || "/dashboard/onboarding");
        return;
      }
      await postData("/auth/onboarding/start", { email: email.trim().toLowerCase(), role });
      beginOtpWindow();
      setStatus({ tone: "info", message: "A verification code has been sent to your email." });
    } catch (error: any) {
      if (error?.response?.data?.code === "ACCOUNT_EXISTS") redirectExistingAccountToSignIn();
      else showError(error);
    } finally {
      setBusy("");
    }
  };

  const passwordSignIn = async (event: FormEvent) => {
    event.preventDefault();
    if (!password || isBusy) return;
    setBusy("password");
    setPostAuthPhase("verifying");
    setStatus(null);
    try {
      const response = await postData("/auth/unified/password", { identifier: email.trim().toLowerCase(), password, rememberMe });
      setStatus({ tone: "success", message: "Signed in. Opening your workspace…" });
      await finishAuthentication(response.data?.next);
    } catch (error) {
      setPostAuthPhase("idle");
      showError(error);
    } finally {
      setBusy("");
    }
  };

  const sendLoginOtp = async () => {
    if (isBusy) return;
    setBusy("send-otp");
    setStatus(null);
    try {
      await postData("/verification/send-otp-existing", { method: "email", identifier: email.trim().toLowerCase() });
      beginOtpWindow();
      setStatus({ tone: "info", message: "If this account is eligible, a code has been sent by email." });
    } catch (error) {
      showError(error);
    } finally {
      setBusy("");
    }
  };

  const resendOtp = async () => {
    if (isBusy || now < resendAt) return;
    setBusy("resend");
    try {
      if (mode === "signin") await postData("/verification/send-otp-existing", { method: otpMethod, identifier: email.trim().toLowerCase() });
      else await postData("/verification/send-otp", { method: otpMethod });
      beginOtpWindow();
      setStatus({ tone: "info", message: "A new verification code has been requested." });
    } catch (error) {
      showError(error);
    } finally {
      setBusy("");
    }
  };

  const verifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    if (otp.length !== 6 || isBusy) return;
    setBusy("verify-otp");
    setPostAuthPhase("verifying");
    setStatus(null);
    try {
      const response = mode === "signin"
        ? await postData("/verification/verify-otp-existing", { code: otp, method: otpMethod, identifier: email.trim().toLowerCase(), rememberMe })
        : await postData("/verification/verify-otp", { code: otp, method: otpMethod });
      setStatus({ tone: "success", message: mode === "signin" ? "Signed in. Opening your workspace…" : "Email verified. Opening onboarding…" });
      await finishAuthentication(response.data?.next || (mode === "signup" ? "/dashboard/onboarding" : undefined));
    } catch (error) {
      setPostAuthPhase("idle");
      showError(error);
    } finally {
      setBusy("");
    }
  };

  const passkeySignIn = async () => {
    if (!passkeySupported || isBusy) return;
    setBusy("passkey");
    setPostAuthPhase("verifying");
    setStatus(null);
    try {
      const options = await postData("/auth/passkeys/authentication/options", { identifier: email.trim().toLowerCase() });
      const credential = await startAuthentication({ optionsJSON: options.data.options });
      const response = await postData("/auth/passkeys/authentication/verify", { identifier: email.trim().toLowerCase(), response: credential, rememberMe });
      await finishAuthentication(response.data?.next);
    } catch (error: any) {
      setPostAuthPhase("idle");
      if (error?.name !== "NotAllowedError") showError(error);
    } finally {
      setBusy("");
    }
  };

  const handleGoogleCredential = useCallback(async (response: { credential?: string }) => {
    if (!response?.credential) return;
    const current = authStateRef.current;
    setBusy("google");
    setPostAuthPhase("verifying");
    setStatus(null);
    try {
      const result = await postData("/auth/google", {
        idToken: response.credential,
        intent: current.mode === "signup" ? "register" : "login",
        ...(current.mode === "signup" ? { role: current.role } : {}),
        rememberMe: current.rememberMe,
      });
      await finishAuthentication(result.data?.next);
    } catch (error: any) {
      setPostAuthPhase("idle");
      if (current.mode === "signin" && Number(error?.response?.status) === 404) {
        setPendingGoogleCredential(response.credential);
        setMode("signup");
        setEmail(String(error?.response?.data?.email || current.email));
        setStage("role");
        setStatus({ tone: "info", message: "Choose the account type you want to create." });
      } else if (current.mode === "signup" && error?.response?.data?.code === "ACCOUNT_EXISTS") redirectExistingAccountToSignIn(current.email);
      else showError(error);
    } finally {
      setBusy("");
    }
  }, [finishAuthentication, redirectExistingAccountToSignIn]);

  useEffect(() => {
    if (mobileShell !== false || !googleClientId || stage !== "email") return;
    let active = true;
    loadGoogleGsi().then(async () => {
      if (!active) return;
      setGoogleReady(true);
      await renderGoogleButton({ containerId: googleContainerId, clientId: googleClientId, width: 340, maxRetries: 6, retryDelayMs: 120, callback: handleGoogleCredential });
    }).catch(() => active && setGoogleError("Google sign-in is temporarily unavailable."));
    return () => { active = false; clearGoogleButton(googleContainerId); };
  }, [googleClientId, handleGoogleCredential, mobileShell, stage]);

  const otpRemaining = otpExpiresAt - now;
  const resendRemaining = resendAt - now;
  const openDesktopPublicPage = (event: MouseEvent<HTMLAnchorElement>, page: "home" | "account-types") => {
    if (typeof window.obaolDesktop?.openPublicPage !== "function") return;
    event.preventDefault();
    window.obaolDesktop.openPublicPage(page);
  };

  return (
    <AuthLayout
      title={stage === "email" ? (isDesktopApp ? "Sign in or create your OBAOL Desktop account" : "Sign in or create your OBAOL account") : stage === "methods" ? "Welcome back" : stage === "role" ? "Choose your account type" : mode === "signup" ? "Verify your email" : "Verify your identity"}
      subtitle={stage === "email" ? "Choose email or Google to sign in or create an account." : stage === "methods" ? "Sign in securely to open your workspace." : stage === "role" ? "Tell us how you want to use OBAOL before onboarding." : mode === "signup" ? "Confirm your email to begin onboarding." : "Confirm your email to continue."}
      cardMaxWidthClass="max-w-[500px]"
      stableContentTop
      leftPanel={{ headline: "OBAOL", highlight: "FROM DISCOVERY TO EXECUTION", description: "Discover commodities, connect with verified trade partners, and manage orders, documents, and execution in one workspace.", points: ["Discover verified opportunities", "Coordinate documents and orders", "Track execution in one workspace"] }}
    >
      <div data-testid="unified-auth" className="space-y-4 lg:space-y-5" aria-busy={postAuthPhase !== "idle"}>
        {postAuthPhase === "redirecting" || postAuthPhase === "delayed" ? (
          <div data-testid="post-auth-transition" className="flex min-h-[390px] flex-col items-center justify-center px-4 py-10 text-center" role="status" aria-live="polite" aria-atomic="true">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-300 bg-emerald-50 text-emerald-600 shadow-lg shadow-emerald-500/10 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              {postAuthPhase === "redirecting" ? <FiLoader className="h-7 w-7 animate-spin" aria-hidden /> : <FiRefreshCw className="h-7 w-7" aria-hidden />}
            </div>
            <h2 ref={redirectHeadingRef} tabIndex={-1} className="mt-6 text-xl font-black text-brand-abyssal outline-none dark:text-brand-palladian">
              {postAuthPhase === "redirecting" ? "Sign-in successful" : "This is taking longer than expected"}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600 dark:text-white/60">
              {postAuthPhase === "redirecting" ? "Opening your workspace…" : "Your sign-in succeeded, but the workspace has not opened yet. You can safely try opening it again."}
            </p>
            {postAuthPhase === "delayed" && (
              <div className="mt-7 grid w-full max-w-sm gap-3 sm:grid-cols-2">
                <button type="button" className={primaryClass} onClick={() => window.location.assign(redirectDestination)}>Open workspace again</button>
                <button type="button" className={secondaryClass} onClick={() => window.location.reload()}>Reload page</button>
              </div>
            )}
          </div>
        ) : (
          <>
        {status && <div data-testid="auth-status-region" aria-live="polite" aria-atomic="true" role={status.tone === "error" ? "alert" : "status"} className={`relative min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold ${status.tone === "error" ? "border-red-300 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300" : status.tone === "success" ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300" : status.tone === "maintenance" ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200" : "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200"}`}>
          {status?.tone === "maintenance" ? (
            <span className="flex items-start gap-2.5">
              <FiTool className="mt-0.5 shrink-0" aria-hidden />
              <span>{status.message}</span>
            </span>
          ) : status?.message}
          {status?.code === "ACCOUNT_EXISTS" && (
            <button type="button" aria-label="Dismiss account notice" onClick={() => setStatus(null)} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-current/70 hover:bg-black/5 dark:hover:bg-white/10">
              <FiX aria-hidden />
            </button>
          )}
        </div>}

        {stage === "email" && (
          <div className="space-y-5">
            <form onSubmit={continueFromEmail} className="space-y-3" data-testid="auth-form">
              <div>
                <label htmlFor={emailId} className="mb-2 block text-xs font-bold text-slate-700 dark:text-white/70">Email address</label>
                <input ref={emailRef} id={emailId} className={fieldClass} type="email" value={email} autoComplete="email webauthn" enterKeyHint="go" placeholder="name@example.com" disabled={isBusy} onChange={(event) => { setEmail(event.target.value); setStatus(null); }} required />
              </div>
              <button data-testid="auth-submit" className={primaryClass} disabled={mobileShell === null || isBusy || !isValidEmail(email)} type="submit">{busy === "identify" ? "Checking…" : "Continue with email"}</button>
            </form>
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-white/70">
              <span aria-hidden="true" className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
              <span>Or use your Google account</span>
              <span aria-hidden="true" className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            </div>
            <div className="min-h-[52px] lg:rounded-xl lg:border lg:border-slate-200 lg:p-1.5 lg:dark:border-white/10">
              {mobileShell === true ? (
                <div className="flex justify-center">
                  <button type="button" data-testid="google-auth-button" className={`${secondaryClass} max-w-[340px] rounded-full text-sm`} disabled={isBusy} onClick={() => void handleNativeGoogle("login")}>
                    {busy === "google" ? "Opening Google…" : "Continue with Google"}
                  </button>
                </div>
              ) : mobileShell === null ? null : googleClientId ? <><div id={googleContainerId} data-testid="google-auth-button" className="mx-auto flex min-h-10 w-full max-w-[340px] justify-center overflow-hidden rounded-full" />{!googleReady && !googleError && <div className="mx-auto h-10 max-w-[340px] animate-pulse rounded-full bg-slate-100 dark:bg-white/[0.05]" />}</> : <p className="py-3 text-center text-xs text-slate-500">Google sign-in is not configured.</p>}
              {googleError && <p className="py-2 text-center text-xs text-red-600">{googleError}</p>}
            </div>
          </div>
        )}

        {stage === "role" && (
          <div className="space-y-4" data-testid="account-type-step">
            <button type="button" onClick={() => { setStage("email"); setMode("signin"); setPendingGoogleCredential(""); setNativeGoogleSignup(false); setStatus(null); }} className="inline-flex items-center gap-2 text-xs font-bold text-obaol-700 dark:text-obaol-300"><FiArrowLeft /> {nativeGoogleSignup ? "Back to sign-in" : "Change email"}</button>
            {email && <div className="rounded-xl border border-slate-200 px-4 py-3 dark:border-white/10"><span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Creating an account for</span><span className="block truncate text-sm font-bold">{email}</span></div>}
            <fieldset>
              <legend className="mb-2 text-xs font-black uppercase tracking-wider text-slate-600 dark:text-white/65">Account type</legend>
              <div className="grid grid-cols-2 gap-2">
                {(["Associate", "Operator"] as PublicAuthRole[]).map((item) => (
                  <label key={item} className={`flex min-h-24 cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${role === item ? "border-obaol-500 bg-obaol-50 ring-2 ring-obaol-500/15 dark:bg-obaol-500/10" : "border-slate-300 dark:border-white/15"}`}>
                    <input className="sr-only" type="radio" name="role" value={item} checked={role === item} onChange={() => setRole(item)} />
                    {item === "Associate" ? <FiUsers aria-hidden /> : <FiUser aria-hidden />}
                    <span><b className="block text-sm">{item}</b><small className="text-[10px] leading-4 text-slate-500 dark:text-white/50">{item === "Associate" ? "Company or trade business" : "Approved execution specialist"}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button className={primaryClass} type="button" disabled={isBusy} onClick={startNewAccount}>{busy === "google" ? "Opening Google…" : busy === "signup" ? "Preparing onboarding…" : nativeGoogleSignup ? "Continue with Google" : "Continue to verification"}</button>
          </div>
        )}

        {stage === "methods" && (
          <div className="space-y-4">
            <button type="button" onClick={() => { setStage("email"); setStatus(null); }} className="inline-flex items-center gap-2 text-xs font-bold text-obaol-700 dark:text-obaol-300"><FiArrowLeft /> Change email</button>
            <div className="rounded-xl border border-slate-200 px-4 py-3 dark:border-white/10"><span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Signing in as</span><span className="block truncate text-sm font-bold">{email}</span></div>
            <form onSubmit={passwordSignIn} className="space-y-3">
              <label htmlFor={passwordId} className="block text-xs font-bold text-slate-700 dark:text-white/70">Password</label>
              <div className="relative"><input id={passwordId} className={`${fieldClass} pr-12`} type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} autoFocus required /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10">{showPassword ? <FiEyeOff /> : <FiEye />}</button></div>
              <div className="flex min-h-10 flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-white/60"><input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} className="h-4 w-4 accent-obaol-500" /> Keep me signed in on this device</label>
                <Link
                  href={`/auth/forgot-password?prefill=${encodeURIComponent(email.trim())}`}
                  className="text-xs font-bold text-obaol-700 underline decoration-obaol-500/20 underline-offset-4 transition-colors hover:text-obaol-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obaol-500 dark:text-obaol-300 dark:hover:text-obaol-200"
                >
                  Forgot password?
                </Link>
              </div>
              <button className={primaryClass} disabled={isBusy || !password} type="submit">{busy === "password" ? "Signing in…" : "Sign in with password"}</button>
            </form>
            <button className={secondaryClass} type="button" disabled={isBusy} onClick={sendLoginOtp}><FiMail /> Email code</button>
            {passkeySupported && <button data-testid="passkey-signin" className={secondaryClass} type="button" disabled={isBusy} onClick={passkeySignIn}><FiKey /> Sign in with passkey</button>}
            <p className="flex items-start gap-2 text-xs leading-5 text-slate-500"><FiShield className="mt-1 shrink-0" /> Your sign-in is protected with encrypted credentials and rate limiting.</p>
          </div>
        )}

        {stage === "otp" && (
          <form onSubmit={verifyOtp} className="space-y-4">
            <button type="button" onClick={() => { setStage(mode === "signin" ? "methods" : "email"); setStatus(null); }} className="inline-flex items-center gap-2 text-xs font-bold text-obaol-700 dark:text-obaol-300"><FiArrowLeft /> Back</button>
            <div><label htmlFor={otpId} className="mb-2 block text-xs font-bold text-slate-700 dark:text-white/70">Six-digit email code</label><input id={otpId} className={`${fieldClass} text-center text-xl font-black tracking-[0.45em]`} type="text" inputMode="numeric" autoComplete="one-time-code" autoFocus value={otp} maxLength={6} placeholder="000000" onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} /></div>
            <div className="flex min-h-8 items-center justify-between gap-3 text-xs text-slate-500"><span>{otpRemaining > 0 ? `Expires in ${formatAuthCountdown(otpRemaining)}` : "Code expired"}</span><button type="button" disabled={resendRemaining > 0 || isBusy} onClick={resendOtp} className="font-bold text-obaol-700 disabled:text-slate-400 dark:text-obaol-300">{resendRemaining > 0 ? `Resend in ${formatAuthCountdown(resendRemaining)}` : "Resend code"}</button></div>
            <button className={primaryClass} disabled={isBusy || otp.length !== 6 || otpRemaining <= 0} type="submit">{busy === "verify-otp" ? "Verifying…" : <span className="inline-flex items-center gap-2"><FiCheck /> Verify and continue</span>}</button>
          </form>
        )}

        <div data-testid="auth-public-navigation" className="hidden flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs dark:border-white/10 lg:flex"><Link href="/" target="_blank" rel="noopener noreferrer" onClick={(event) => openDesktopPublicPage(event, "home")} className="font-semibold text-slate-500 hover:text-obaol-700">Explore OBAOL</Link><Link href="/roles" target="_blank" rel="noopener noreferrer" onClick={(event) => openDesktopPublicPage(event, "account-types")} className="font-semibold text-obaol-700 dark:text-obaol-300">Explore account types</Link></div>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
