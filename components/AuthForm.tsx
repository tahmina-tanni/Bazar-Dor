"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GitHubIcon, GoogleIcon } from "@/components/SocialIcons";
import { authClient } from "@/lib/auth-client";
import { safeRedirect } from "@/lib/safe-redirect";
import { toast } from "react-hot-toast";

const ERRORS: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "ইমেইল বা পাসওয়ার্ড সঠিক নয়।",
  INVALID_EMAIL: "সঠিক ইমেইল ঠিকানা লিখুন।",
  USER_ALREADY_EXISTS: "এই ইমেইলে আগে থেকেই একটি অ্যাকাউন্ট আছে।",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "এই ইমেইলে আগে থেকেই একটি অ্যাকাউন্ট আছে।",
  PASSWORD_TOO_SHORT: "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।",
  PASSWORD_TOO_LONG: "পাসওয়ার্ড সর্বোচ্চ ১২৮ অক্ষরের হতে পারে।",
  PROVIDER_NOT_FOUND: "এই সোশ্যাল লগইন প্রোভাইডারটি কনফিগার করা নেই।",
};

function errorMessage(error: { code?: string; status?: number }, fallback: string) {
  if (error.status === 429) return "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।";
  return ERRORS[error.code ?? ""] ?? fallback;
}

function buildSuccessPath(redirectTo: string): string {
  const target = new URL(redirectTo, window.location.origin);
  target.searchParams.set("auth", "success");
  return `${target.pathname}${target.search}${target.hash}`;
}

export default function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const redirectTo = safeRedirect(searchParams.get("redirect"));
  // Keeps the originally requested page when moving between sign-in and sign-up.
  const redirectQuery = redirectTo === "/" ? "" : `redirect=${encodeURIComponent(redirectTo)}`;

  function validationError() {
    if (isSignup && !name.trim()) return "আপনার নাম লিখুন।";
    if (!email.trim()) return "আপনার ইমেইল লিখুন।";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return ERRORS.INVALID_EMAIL;
    if (!password) return "আপনার পাসওয়ার্ড লিখুন।";
    if (isSignup && password.length < 8) return ERRORS.PASSWORD_TOO_SHORT;
    if (isSignup && password.length > 128) return ERRORS.PASSWORD_TOO_LONG;
    return null;
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const invalid = validationError();
    if (invalid) {
      toast.error(invalid, { id: "auth-validation" });
      return;
    }
    setBusy(true);
    try {
      const result = isSignup
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) {
        toast.error(errorMessage(result.error, isSignup ? "অ্যাকাউন্ট তৈরি করা যায়নি।" : "সাইন ইন করা যায়নি।"));
        return;
      }
      if (isSignup) {
        // Sign-up opens a session (needed so Better Auth rejects duplicate emails with 422),
        // then ends it so the user continues cleanly on the sign-in page.
        const signOutResult = await authClient.signOut();
        if (signOutResult.error) {
          toast.error("অ্যাকাউন্ট তৈরি হয়েছে, তবে সাইন ইন পেজে যেতে সমস্যা হয়েছে।");
          return;
        }
        router.push(`/signin?registered=1${redirectQuery && `&${redirectQuery}`}`);
        router.refresh();
      } else {
        // Full page load: the client router may have cached the signed-out redirect for this page.
        window.location.assign(buildSuccessPath(redirectTo));
      }
    } catch {
      toast.error("কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  async function social(provider: "google" | "github") {
    const label = provider === "google" ? "Google" : "GitHub";
    setBusy(true);
    try {
      const callbackURL = buildSuccessPath(redirectTo);
      const errorCallbackURL = `/signin${redirectQuery ? `?${redirectQuery}` : ""}`;
      const result = await authClient.signIn.social({ provider, callbackURL, errorCallbackURL });
      if (result.error) {
        toast.error(errorMessage(result.error, `${label} দিয়ে সাইন ইন করা যায়নি।`));
        setBusy(false);
      }
    } catch {
      toast.error(`${label} দিয়ে সাইন ইন করা যায়নি।`);
      setBusy(false);
    }
  }

  return <div className="mx-auto w-full max-w-md px-4 py-10">
    <header className="mb-6 text-center"><h1 className="text-2xl font-bold">{isSignup ? "অ্যাকাউন্ট তৈরি করুন" : "সাইন ইন"}</h1><p className="mt-1 text-sm opacity-70">{isSignup ? "বিনা খরচে সাইন আপ করে সব বিস্তারিত দাম দেখুন।" : "বিস্তারিত দাম, বাজার তুলনা ও প্রোফাইল দেখতে অ্যাকাউন্টে ঢুকুন।"}</p></header>
    <section className="card border border-base-300 bg-base-100"><div className="card-body">
      <form onSubmit={submit} noValidate className="auth-form">
        {isSignup && <label>নাম<input className="input w-full font-normal" autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="যেমন: রহিম উদ্দিন" /></label>}
        <label>ইমেইল<input className="input w-full font-normal" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label>পাসওয়ার্ড<input className="input w-full font-normal" type="password" autoComplete={isSignup ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="কমপক্ষে ৮ অক্ষর" /></label>
        <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>{busy ? "অপেক্ষা করুন…" : isSignup ? "অ্যাকাউন্ট তৈরি করুন" : "সাইন ইন"}</button>
      </form>
      <div className="divider my-1 text-xs">অথবা</div>
      <div className="social-buttons grid gap-2 sm:grid-cols-2"><button type="button" className="btn btn-outline border-base-300 px-2 text-sm" disabled={busy} onClick={() => social("google")}><GoogleIcon />Google দিয়ে চালিয়ে যান</button><button type="button" className="btn btn-outline border-base-300 px-2 text-sm" disabled={busy} onClick={() => social("github")}><GitHubIcon />GitHub দিয়ে চালিয়ে যান</button></div>
      <p className="auth-switch mt-2 text-center text-sm">{isSignup ? "অ্যাকাউন্ট আছে?" : "অ্যাকাউন্ট নেই?"} <Link className="link link-primary link-hover" href={`${isSignup ? "/signin" : "/signup"}${redirectQuery && `?${redirectQuery}`}`}>{isSignup ? "সাইন ইন করুন" : "সাইন আপ করুন"}</Link></p>
    </div></section>
    <p className="mt-6 text-center text-sm opacity-60"><Link href="/">← হোম পেজে ফিরে যান</Link></p>
  </div>;
}
