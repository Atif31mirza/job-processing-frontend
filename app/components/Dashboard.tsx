"use client";

import { useState, useEffect } from "react";
import { Button, Spinner } from "@heroui/react";
import { UploadZone } from "./UploadZone";
import { JobCard } from "./JobCard";
import { API } from "../lib/api";
import type { Job, PaginatedResult } from "../lib/types";

interface Props {
  initialJobs: (Job & { progressPercent?: number })[];
}

export function Dashboard({ initialJobs }: Props) {
  const [jobs, setJobs] = useState(initialJobs);
  const [loading, setLoading] = useState(false);

  const fetchJobs = async () => {
    try {
      const res = await fetch(API.jobs.list(1, 20));
      const json = await res.json();
      if (json.success) {
        setJobs(json.data?.items ?? []);
      }
    } catch {
      // silently ignore poll errors
    }
  };

  useEffect(() => {
    const interval = setInterval(fetchJobs, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    await fetchJobs();
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Job Processing Dashboard
          </h1>
          <p className="text-default-500 mt-1 text-sm">
            Upload a CSV or JSON dataset and watch your worker process it in
            real time.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onPress={handleRefresh}
          isDisabled={loading}
        >
          {loading ? <Spinner size="sm" /> : "Refresh"}
        </Button>
      </header>

      <UploadZone />

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">
            Jobs{" "}
            <span className="text-default-400 font-normal text-sm">
              ({jobs.length})
            </span>
          </h2>
        </div>

        {jobs.length === 0 ? (
          <div className="text-center py-20 text-default-400">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-lg font-medium">No jobs yet</p>
            <p className="text-sm mt-1">Upload a file above to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
