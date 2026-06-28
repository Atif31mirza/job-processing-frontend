import { VerifyOtpClient } from "./VerifyOtpClient";

export default async function VerifyOtpPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; type?: string }>;
}) {
  const { email = "", type = "signup" } = await searchParams;
  return <VerifyOtpClient email={email} type={type as "signup" | "reset"} />;
}
