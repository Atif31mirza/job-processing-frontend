export type JobStatus = "queued" | "active" | "completed" | "failed";
export type ItemStatus = "pending" | "active" | "completed" | "failed";

export interface Job {
  id: string;
  type: "csv" | "json";
  status: JobStatus;
  filename: string;
  totalRows: number;
  processedRows: number;
  failedRows: number;
  createdAt: string;
  finishedAt: string | null;
}

export interface JobItem {
  id: string;
  jobId: string;
  rowIndex: number;
  payload: Record<string, unknown>;
  status: ItemStatus;
  error: string | null;
  attempts: number;
  createdAt: string;
  updatedAt: string;
}

export interface DeadLetter {
  id: string;
  jobId: string;
  itemId: string;
  payload: Record<string, unknown>;
  lastError: string;
  movedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ProgressEvent {
  jobId: string;
  processedRows: number;
  failedRows: number;
  totalRows: number;
  status: JobStatus;
  throughput: number;
}
