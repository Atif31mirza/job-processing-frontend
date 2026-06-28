import Link from "next/link";
import { Card, ProgressBar } from "@heroui/react";
import { StatusChip } from "./StatusChip";
import type { Job } from "../lib/types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString();
}

function elapsed(createdAt: string, finishedAt: string | null) {
  const end = finishedAt ? new Date(finishedAt) : new Date();
  const ms = end.getTime() - new Date(createdAt).getTime();
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

interface Props {
  job: Job & { progressPercent?: number };
}

export function JobCard({ job }: Props) {
  const progress =
    job.progressPercent ??
    (job.totalRows > 0
      ? ((job.processedRows + job.failedRows) / job.totalRows) * 100
      : 0);

  return (
    <Link href={`/jobs/${job.id}`} className="block group">
      <Card className="p-5 hover:shadow-md transition-shadow group-hover:border-primary/30">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">
              {job.filename ?? "Unnamed file"}
            </p>
            <p className="text-xs text-default-400 mt-0.5 font-mono">
              {job.id.slice(0, 8)}…
            </p>
          </div>
          <StatusChip status={job.status} />
        </div>

        <ProgressBar
          value={progress}
          maxValue={100}
          aria-label="Job progress"
          color={
            job.status === "failed"
              ? "danger"
              : job.status === "completed"
                ? "success"
                : "accent"
          }
        >
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
        </ProgressBar>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Stat label="Total" value={job.totalRows} />
          <Stat label="Done" value={job.processedRows} color="text-success" />
          <Stat label="Failed" value={job.failedRows} color="text-danger" />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-default-400">
          <span>{formatDate(job.createdAt)}</span>
          <span>{elapsed(job.createdAt, job.finishedAt)}</span>
        </div>
      </Card>
    </Link>
  );
}

function Stat({
  label,
  value,
  color = "text-foreground",
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <div>
      <p className={`text-base font-bold ${color}`}>{value.toLocaleString()}</p>
      <p className="text-xs text-default-400">{label}</p>
    </div>
  );
}
