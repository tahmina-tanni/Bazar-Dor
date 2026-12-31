"use client";
import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Toaster, toast } from "react-hot-toast";

const OAUTH_ERRORS: Record<string, string> = {
  access_denied: "সোশ্যাল সাইন ইন বাতিল করা হয়েছে।",
  email_not_found: "সোশ্যাল অ্যাকাউন্ট থেকে ইমেইল পাওয়া যায়নি।",
  state_mismatch: "সাইন ইন সেশনের মেয়াদ শেষ হয়েছে। আবার চেষ্টা করুন।",
  state_not_found: "সাইন ইন সেশনের মেয়াদ শেষ হয়েছে। আবার চেষ্টা করুন।",
  account_not_linked: "এই ইমেইলটি আগে থেকে অন্যভাবে নিবন্ধিত আছে। ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।",
  unable_to_link_account: "সোশ্যাল অ্যাকাউন্টটি লিংক করা যায়নি। ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।",
  PROVIDER_NOT_FOUND: "এই সোশ্যাল লগইন প্রোভাইডারটি কনফিগার করা নেই।",
};

function AuthNotice() {
  // Follows the router, so notices also appear after in-app navigation (e.g. clicking a product card).
  const pathname = usePathname();
  const query = useSearchParams().toString();

  useEffect(() => {
    const params = new URLSearchParams(query);
    let dirty = false;

    if (params.get("reason") === "auth-required") {
      toast("এই পৃষ্ঠাটি দেখতে আগে সাইন ইন করুন।", { id: "auth-required" });
      params.delete("reason");
      dirty = true;
    }
    if (params.get("registered") === "1") {
      toast.success("অ্যাকাউন্ট তৈরি হয়েছে, এবার সাইন ইন করুন।", { id: "registered" });
      params.delete("registered");
      dirty = true;
    }
    if (params.get("auth") === "success") {
      toast.success("সাইন ইন সফল হয়েছে!", { id: "auth-success" });
      params.delete("auth");
      dirty = true;
    }
    if (params.get("signedOut") === "1") {
      toast.success("সাইন আউট সফল হয়েছে।", { id: "signed-out" });
      params.delete("signedOut");
      dirty = true;
    }
    const oauthError = params.get("error");
    if (oauthError) {
      toast.error(OAUTH_ERRORS[oauthError] ?? "সোশ্যাল সাইন ইন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।", { id: "oauth-error" });
      params.delete("error");
      params.delete("error_description");
      dirty = true;
    }

    if (dirty) {
      const rest = params.toString();
      window.history.replaceState(null, "", window.location.pathname + (rest ? `?${rest}` : "") + window.location.hash);
    }
  }, [pathname, query]);

  return null;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return <><Toaster position="top-center" toastOptions={{ duration: 3200, style: { borderRadius: 14, fontFamily: "inherit" } }} /><Suspense><AuthNotice /></Suspense>{children}</>;
}
