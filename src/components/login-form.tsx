"use client";

import { useState } from "react";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import { Button, TextField } from "@/components/ui";

type LoginFormProps = {
  next: string;
  passkeyCount: number;
  maxPasskeys: number;
};

export function LoginForm({ next, passkeyCount, maxPasskeys }: LoginFormProps) {
  const [password, setPassword] = useState("");
  const [setupSecret, setSetupSecret] = useState("");
  const [deviceName, setDeviceName] = useState("");
  const [showRegister, setShowRegister] = useState(passkeyCount === 0);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canRegister = passkeyCount < maxPasskeys;

  async function loginWithPasskey() {
    setError(null);
    setSubmitting(true);
    try {
      const optRes = await fetch("/api/auth/passkey/login/options", { method: "POST" });
      if (!optRes.ok) {
        const data = await optRes.json().catch(() => ({}));
        setError(data.error ?? "Could not start passkey login");
        return;
      }
      const options = await optRes.json();
      const credential = await startAuthentication({ optionsJSON: options });

      const verifyRes = await fetch("/api/auth/passkey/login/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential }),
      });
      if (!verifyRes.ok) {
        const data = await verifyRes.json().catch(() => ({}));
        setError(data.error ?? "Passkey verification failed");
        return;
      }
      window.location.replace(next);
    } catch (err) {
      if (err instanceof Error && err.name === "NotAllowedError") {
        setError("Passkey prompt was cancelled");
      } else {
        setError("Passkey login failed");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function registerPasskey(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const optRes = await fetch("/api/auth/passkey/register/options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ setupSecret }),
      });
      if (!optRes.ok) {
        const data = await optRes.json().catch(() => ({}));
        setError(data.error ?? "Could not start passkey registration");
        return;
      }
      const options = await optRes.json();
      const credential = await startRegistration({ optionsJSON: options });

      const verifyRes = await fetch("/api/auth/passkey/register/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ setupSecret, deviceName, credential }),
      });
      if (!verifyRes.ok) {
        const data = await verifyRes.json().catch(() => ({}));
        setError(data.error ?? "Passkey registration failed");
        return;
      }
      window.location.replace(next);
    } catch (err) {
      if (err instanceof Error && err.name === "NotAllowedError") {
        setError("Passkey prompt was cancelled");
      } else {
        setError("Passkey registration failed");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Login failed");
        return;
      }
      window.location.replace(next);
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {passkeyCount > 0 ? (
        <Button type="button" onClick={loginWithPasskey} disabled={submitting}>
          {submitting ? "Checking…" : "Unlock with Passkey"}
        </Button>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="m3-body-medium rounded-s bg-error-container px-4 py-3 text-on-error-container"
        >
          {error}
        </p>
      ) : null}

      {canRegister ? (
        <div className="flex flex-col gap-4 rounded-m border border-outline-variant p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="m3-label-large text-on-surface">
              Register device ({passkeyCount}/{maxPasskeys})
            </span>
            {passkeyCount > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setShowRegister((v) => !v);
                  setError(null);
                }}
                className="m3-label-medium text-primary hover:underline"
              >
                {showRegister ? "Hide" : "Add device"}
              </button>
            ) : null}
          </div>

          {showRegister ? (
            <form onSubmit={registerPasskey} className="flex flex-col gap-4">
              <TextField
                label="Setup secret"
                type="password"
                name="setupSecret"
                value={setupSecret}
                onChange={(e) => setSetupSecret(e.target.value)}
                placeholder="SETUP_SECRET"
                required
              />
              <TextField
                label="Device name"
                type="text"
                name="deviceName"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                placeholder="e.g. Laptop or HP"
                required
              />
              <Button type="submit" variant="tonal" disabled={submitting}>
                {submitting ? "Registering…" : "Register Passkey"}
              </Button>
            </form>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => {
            setShowPassword((v) => !v);
            setError(null);
          }}
          className="m3-label-medium self-center text-on-surface-variant hover:text-primary"
        >
          {showPassword ? "Hide password fallback" : "Use password instead"}
        </button>

        {showPassword ? (
          <form onSubmit={submitPassword} className="flex flex-col gap-4">
            <TextField
              label="Password"
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Write password"
              required
            />
            <Button type="submit" variant="outlined" disabled={submitting}>
              {submitting ? "Checking…" : "Unlock with Password"}
            </Button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
