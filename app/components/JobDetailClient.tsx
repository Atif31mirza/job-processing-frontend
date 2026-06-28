"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { io, type Socket } from "socket.io-client";
import { Button, Card, ProgressBar, Spinner } from "@heroui/react";
import { StatusChip } from "./StatusChip";
import { API } from "../lib/api";
import type { Job, JobItem, ProgressEvent, PaginatedResult } from "../lib/types";

interface Props {
  initialJob: Job & { progressPercent?: number };
}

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

export function JobDetailClient({ initialJob }: Props) {
  const router = useRouter();
  const [job, setJob] = useState(initialJob);
  const [throughput, setThroughput] = useState(0);
  const [failedItems, setFailedItems] = useState<JobItem[]>([]);
  const [failedTotal, setFailedTotal] = useState(0);
  const [replayLoading, setReplayLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const progress =
    job.totalRows > 0
      ? ((job.processedRows + job.failedRows) / job.totalRows) * 100
      : 0;

  const fetchFailedItems = useCallback(async () => {
    try {
      const res = await fetch(API.jobs.items(job.id, "failed", 1, 50));
      const json = await res.json();
      if (json.success) {
        setFailedItems(json.data?.items ?? []);
        setFailedTotal(json.data?.total ?? 0);
      }
    } catch {
      // ignore
    }
  }, [job.id]);

  const fetchJob = useCallback(async () => {
    try {
      const res = await fetch(API.jobs.get(job.id));
      const json = await res.json();
      if (json.success && json.data) {
        setJob(json.data);
      }
    } catch {
      // ignore
    }
  }, [job.id]);

  useEffect(() => {
    fetchFailedItems();
  }, [fetchFailedItems]);

  useEffect(() => {
    const socket = io(API.socketUrl, {
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join:job", job.id);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("job:progress", (event: ProgressEvent) => {
      if (event.jobId !== job.id) return;
      setJob((prev) => ({
        ...prev,
        processedRows: event.processedRows,
        failedRows: event.failedRows,
        totalRows: event.totalRows,
        status: event.status,
      }));
      setThroughput(event.throughput);
    });

    socket.on(
      "job:item-failed",
      (event: { jobId: string; itemId: string; error: string; rowIndex: number }) => {
        if (event.jobId !== job.id) return;
        fetchFailedItems();
      },
    );

    socket.on(
      "job:completed",
      (event: {
        jobId: string;
        status: string;
        processedRows: number;
        failedRows: number;
        totalRows: number;
      }) => {
        if (event.jobId !== job.id) return;
        setJob((prev) => ({
          ...prev,
          status: "completed",
          processedRows: event.processedRows,
          failedRows: event.failedRows,
        }));
        setThroughput(0);
        fetchJob();
        fetchFailedItems();
      },
    );

    return () => {
      socket.emit("leave:job", job.id);
      socket.disconnect();
    };
  }, [job.id, fetchJob, fetchFailedItems]);

  const handleReplay = async () => {
    setReplayLoading(true);
    try {
      const res = await fetch(API.jobs.replay(job.id), { method: "POST" });
      const json = await res.json();
      if (json.success) {
        await fetchJob();
        await fetchFailedItems();
      }
    } catch {
      // ignore
    } finally {
      setReplayLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" size="sm" onPress={() => router.push("/")}>
          ← Back
        </Button>
        <div
          className={[
            "w-2 h-2 rounded-full",
            connected ? "bg-success" : "bg-default-300",
          ].join(" ")}
          title={connected ? "Live" : "Disconnected"}
        />
        <span className="text-xs text-default-400">
          {connected ? "Live" : "Connecting…"}
        </span>
      </div>

      {/* Job Header */}
      <Card className="p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-bold">{job.filename ?? "Job"}</h1>
            <p className="text-xs text-default-400 font-mono mt-0.5">{job.id}</p>
          </div>
          <StatusChip status={job.status} size="md" />
        </div>

        {/* Progress Bar */}
        <ProgressBar
          value={progress}
          maxValue={100}
          aria-label="Overall job progress"
          color={
            job.status === "failed"
              ? "danger"
              : job.status === "completed"
                ? "success"
                : "accent"
          }
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progress</span>
            <div className="flex items-center gap-2">
              {job.status === "active" && <Spinner size="sm" />}
              <ProgressBar.Output className="text-sm font-mono" />
            </div>
          </div>
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
        </ProgressBar>

        {/* Stats Grid */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard label="Total Rows" value={job.totalRows.toLocaleString()} />
          <StatCard
            label="Completed"
            value={job.processedRows.toLocaleString()}
            color="text-success"
          />
          <StatCard
            label="Failed"
            value={job.failedRows.toLocaleString()}
            color={job.failedRows > 0 ? "text-danger" : undefined}
          />
          <StatCard
            label="Throughput"
            value={
              job.status === "active"
                ? `${throughput.toFixed(1)} /s`
                : job.status === "completed"
                  ? "Done"
                  : "—"
            }
            color={job.status === "active" ? "text-primary" : undefined}
          />
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-default-400">
          <span>Started {formatDate(job.createdAt)}</span>
          <span>Elapsed {elapsed(job.createdAt, job.finishedAt)}</span>
        </div>
      </Card>

      {/* Failed Items */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">
            Failed Items
            {failedTotal > 0 && (
              <span className="ml-2 text-sm text-danger font-normal">
                ({failedTotal})
              </span>
            )}
          </h2>
          {job.failedRows > 0 && (
            <Button
              variant="primary"
              size="sm"
              onPress={handleReplay}
              isDisabled={replayLoading}
            >
              {replayLoading ? (
                <><Spinner size="sm" /> Replaying…</>
              ) : (
                `Replay ${job.failedRows} Failed`
              )}
            </Button>
          )}
        </div>

        {failedItems.length === 0 ? (
          <div className="text-center py-10 text-default-400">
            {job.status === "active" || job.status === "queued" ? (
              <p className="text-sm">Processing… failed items will appear here.</p>
            ) : (
              <>
                <div className="text-3xl mb-2">✅</div>
                <p className="text-sm">No failed items</p>
              </>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-default-400 text-xs border-b border-default-200">
                  <th className="pb-2 pr-4 font-medium">Row</th>
                  <th className="pb-2 pr-4 font-medium">Attempts</th>
                  <th className="pb-2 pr-4 font-medium">Status</th>
                  <th className="pb-2 font-medium">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-default-100">
                {failedItems.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 pr-4 font-mono text-xs">
                      #{item.rowIndex}
                    </td>
                    <td className="py-2 pr-4">{item.attempts}</td>
                    <td className="py-2 pr-4">
                      <StatusChip status={item.status} />
                    </td>
                    <td className="py-2 text-danger text-xs font-mono truncate max-w-xs">
                      {item.error ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {failedTotal > failedItems.length && (
              <p className="text-center text-xs text-default-400 mt-4">
                Showing {failedItems.length} of {failedTotal} failed items
              </p>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="text-center">
      <p className={`text-xl font-bold ${color ?? "text-foreground"}`}>
        {value}
      </p>
      <p className="text-xs text-default-400 mt-0.5">{label}</p>
    </div>
  );
}
