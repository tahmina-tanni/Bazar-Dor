"use client";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton() {
  const [busy, setBusy] = useState(false);

  async function signOut() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        toast.error("সাইন আউট করা যায়নি।");
        return;
      }
      // Full navigation clears any cached protected-route RSC payloads in the client router.
      window.location.assign(new URL("/?signedOut=1", window.location.origin));
    } catch {
      toast.error("সাইন আউট করা যায়নি।");
    } finally {
      setBusy(false);
    }
  }

  return <button type="button" className="signout-button text-error" disabled={busy} onClick={signOut}>↩️ {busy ? "সাইন আউট হচ্ছে…" : "সাইন আউট"}</button>;
}
