"use client";

import { Chip } from "@heroui/react";
import type { JobStatus, ItemStatus } from "../lib/types";

type Status = JobStatus | ItemStatus;

const colorMap: Record<Status, "default" | "accent" | "success" | "warning" | "danger"> = {
  queued: "default",
  pending: "default",
  active: "accent",
  completed: "success",
  failed: "danger",
};

const labelMap: Record<Status, string> = {
  queued: "Queued",
  pending: "Pending",
  active: "Active",
  completed: "Completed",
  failed: "Failed",
};

interface Props {
  status: Status;
  size?: "sm" | "md" | "lg";
}

export function StatusChip({ status, size = "sm" }: Props) {
  return (
    <Chip color={colorMap[status]} size={size} variant="soft">
      {labelMap[status]}
    </Chip>
  );
}
