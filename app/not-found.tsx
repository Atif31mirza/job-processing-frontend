import Link from "next/link";
import { Button } from "@heroui/react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
      <div className="text-6xl">🔍</div>
      <h1 className="text-2xl font-bold">Job Not Found</h1>
      <p className="text-default-500 text-sm max-w-xs">
        This job doesn't exist or may have been removed.
      </p>
      <Link href="/">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  );
}
