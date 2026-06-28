"use client";

import { useState } from "react";
import { Button, Card, Spinner } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useApi from "../../lib/apiFunctions";
import { handleError } from "../../lib/handleError";
import { setOtpCookie } from "../../lib/store";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const router = useRouter();
  const { post } = useApi();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await post("v1/auth/forgot-password", { email });
      await setOtpCookie();
      setSent(true);
      setTimeout(() => {
        router.push(
          `/auth/verify-otp?email=${encodeURIComponent(email)}&type=reset`,
        );
      }, 1500);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <Card.Header className="pb-0 pt-6 px-6 flex-col items-start">
        <h1 className="text-2xl font-bold">Reset your password</h1>
        <p className="text-default-500 text-sm mt-1">
          Enter your email and we&apos;ll send you a one-time code
        </p>
      </Card.Header>
      <Card.Content className="px-6 py-6">
        {sent ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <div className="text-4xl">📬</div>
            <p className="font-medium">Check your inbox</p>
            <p className="text-default-500 text-sm">
              A reset code was sent to <strong>{email}</strong>
            </p>
            <p className="text-default-400 text-xs">Redirecting to verification…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="w-full px-3 py-2 rounded-lg border border-default-300 bg-default-50 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              isDisabled={loading}
            >
              {loading ? <Spinner size="sm" /> : "Send reset code"}
            </Button>
          </form>
        )}
        <p className="text-center text-sm text-default-500 mt-4">
          Remembered your password?{" "}
          <Link href="/auth/login" className="text-accent hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </Card.Content>
    </Card>
  );
}
