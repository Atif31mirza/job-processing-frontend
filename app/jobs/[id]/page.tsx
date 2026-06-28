import { notFound } from "next/navigation";
import { JobDetailClient } from "../../components/JobDetailClient";
import type { Job } from "../../lib/types";

async function getJob(id: string): Promise<(Job & { progressPercent?: number }) | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/jobs/${id}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: PageProps) {
  const { id } = await params;
  const job = await getJob(id);

  if (!job) {
    notFound();
  }

  return <JobDetailClient initialJob={job} />;
}

export function generateMetadata({ params }: PageProps) {
  return { title: "Job Detail — Job Processing Dashboard" };
}
