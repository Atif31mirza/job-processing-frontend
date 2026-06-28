import { Dashboard } from "../components/Dashboard";
import type { Job } from "../lib/types";

async function getInitialJobs(): Promise<(Job & { progressPercent?: number })[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/jobs?page=1&limit=20`,
      { cache: "no-store" },
    );
    const json = await res.json();
    return json.data?.items ?? [];
  } catch {
    return [];
  }
}

export default async function DashboardPage() {
  const initialJobs = await getInitialJobs();
  return <Dashboard initialJobs={initialJobs} />;
}
