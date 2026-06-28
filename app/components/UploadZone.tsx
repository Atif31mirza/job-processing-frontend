"use client";

import { useState, useRef, useCallback } from "react";
import { Button, Card, Spinner } from "@heroui/react";
import { useRouter } from "next/navigation";
import { API } from "../lib/api";

type UploadState = "idle" | "uploading" | "error";

export function UploadZone() {
  const [state, setState] = useState<UploadState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFile = useCallback((file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "csv" && ext !== "json") {
      setError("Only CSV and JSON files are supported.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("File size must be under 50 MB.");
      return;
    }
    setError(null);
    setSelectedFile(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleUpload = async () => {
    if (!selectedFile) return;
    setState("uploading");
    setError(null);

    try {
      const form = new FormData();
      form.append("file", selectedFile);

      const res = await fetch(API.jobs.upload, { method: "POST", body: form });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error ?? "Upload failed");
      }

      setSelectedFile(null);
      setState("idle");
      router.push(`/jobs/${json.data.job.id}`);
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Upload failed");
    }
  };

  return (
    <Card className="p-6 mb-8">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !selectedFile && inputRef.current?.click()}
        className={[
          "border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer select-none",
          dragOver
            ? "border-primary bg-primary/5"
            : "border-default-300 hover:border-primary/50",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = "";
          }}
        />

        {state === "uploading" ? (
          <div className="flex flex-col items-center gap-3">
            <Spinner size="lg" />
            <p className="text-default-500 text-sm">Uploading and parsing…</p>
          </div>
        ) : selectedFile ? (
          <div className="flex flex-col items-center gap-4">
            <div className="text-4xl">📄</div>
            <p className="font-medium">{selectedFile.name}</p>
            <p className="text-default-500 text-sm">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="sm"
                onPress={() => setSelectedFile(null)}
              >
                Remove
              </Button>
              <Button variant="primary" size="sm" onPress={handleUpload}>
                Upload & Process
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="text-5xl">📂</div>
            <p className="font-medium text-lg">Drop a CSV or JSON file here</p>
            <p className="text-default-500 text-sm">
              or click to browse · Max 50 MB · Up to 10,000 rows
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-3 text-danger text-sm text-center">{error}</p>
      )}
    </Card>
  );
}
