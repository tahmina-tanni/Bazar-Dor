import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { auth } from "@/lib/auth";
import { safeRedirect } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "সাইন ইন" };
type Props = { searchParams: Promise<{ redirect?: string | string[] }> };

export default async function SignInPage({ searchParams }: Props) {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null);
  if (session?.user) redirect(safeRedirect((await searchParams).redirect));
  return <main className="auth-page"><Suspense><AuthForm mode="signin" /></Suspense></main>;
}
