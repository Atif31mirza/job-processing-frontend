"use client";

import { useState } from "react";
import { Button, Card, Spinner } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useApi from "../../lib/apiFunctions";
import { handleError } from "../../lib/handleError";
import { setOtpCookie } from "../../lib/store";
import { validatePassword } from "../../lib/passwordValidator";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const router = useRouter();
  const { post } = useApi();

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (value) {
      const validation = validatePassword(value);
      setPasswordErrors(validation.errors);
    } else {
      setPasswordErrors([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validatePassword(password);
    if (!validation.isValid) {
      setPasswordErrors(validation.errors);
      return;
    }

    if (password !== confirmPassword) {
      handleError(new Error("Passwords do not match"));
      return;
    }

    setLoading(true);
    try {
      await post("v1/auth/signup", { name, email, password });
      await setOtpCookie();
      router.push(
        `/auth/verify-otp?email=${encodeURIComponent(email)}&type=signup`,
      );
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <Card.Header className="pb-0 pt-6 px-6 flex-col items-start">
        <h1 className="text-2xl font-bold">Create an account</h1>
        <p className="text-default-500 text-sm mt-1">
          Get started with Job Processing Dashboard
        </p>
      </Card.Header>
      <Card.Content className="px-6 py-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Full name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alice Smith"
              required
              autoComplete="name"
              className="w-full px-3 py-2 rounded-lg border border-default-300 bg-default-50 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
            />
          </div>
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
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
              className="w-full px-3 py-2 rounded-lg border border-default-300 bg-default-50 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
            />
            {passwordErrors.length > 0 && (
              <ul className="text-xs text-danger space-y-0.5 mt-1">
                {passwordErrors.map((err) => (
                  <li key={err}>• {err}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Confirm password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
              className={[
                "w-full px-3 py-2 rounded-lg border bg-default-50 text-sm outline-none focus:ring-2 transition-colors",
                confirmPassword && confirmPassword !== password
                  ? "border-danger focus:border-danger focus:ring-danger/20"
                  : "border-default-300 focus:border-accent focus:ring-accent/20",
              ].join(" ")}
            />
            {confirmPassword && confirmPassword !== password && (
              <p className="text-xs text-danger mt-0.5">Passwords do not match</p>
            )}
          </div>
          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            isDisabled={loading || passwordErrors.length > 0}
          >
            {loading ? <Spinner size="sm" /> : "Create account"}
          </Button>
        </form>
        <p className="text-center text-sm text-default-500 mt-4">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-accent hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </Card.Content>
    </Card>
  );
}
