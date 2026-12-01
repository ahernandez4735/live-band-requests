"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserClient } from "@/lib/supabase/browser";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [codeState, setCodeState] = useState<"idle" | "checking" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const { error } = await getBrowserClient().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/band` },
    });
    setState(error ? "error" : "sent");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setCodeState("checking");
    const { error } = await getBrowserClient().auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "email",
    });
    if (error) {
      setCodeState("error");
      return;
    }
    router.replace("/band");
    router.refresh();
  }

  if (state === "sent") {
    return (
      <div className="stack">
        <p className="notice" role="status">
          Check {email} for your sign-in link. You can open it on any device, or type the code from the email here.
        </p>
        <form className="stack" onSubmit={verify}>
          <div className="field">
            <label htmlFor="code">Code from the email</label>
            <input
              id="code"
              className="input"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,10}"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          {codeState === "error" ? <p className="error">That code didn&apos;t work or has expired. Check it, or request a new one.</p> : null}
          <button className="btn btn-primary btn-big" disabled={codeState === "checking"}>
            {codeState === "checking" ? "Checking…" : "Sign in with code"}
          </button>
          <button type="button" className="btn" onClick={() => { setState("idle"); setCode(""); setCodeState("idle"); }}>
            Use a different email
          </button>
        </form>
      </div>
    );
  }

  return (
    <form className="stack" onSubmit={submit}>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          className="input"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {state === "error" ? <p className="error">We couldn&apos;t send the link. Check the address and try again.</p> : null}
      <button className="btn btn-primary btn-big" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
