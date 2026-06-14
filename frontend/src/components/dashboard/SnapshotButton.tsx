import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { postSnapshot } from "@/api/dashboard";
import { queryClient } from "@/lib/queryClient";

export function SnapshotButton() {
  const [showSaved, setShowSaved] = useState(false);

  const mutation = useMutation({
    mutationFn: postSnapshot,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "history"] });
      setShowSaved(true);
    },
  });

  useEffect(() => {
    if (!showSaved) {
      return;
    }

    const timer = window.setTimeout(() => setShowSaved(false), 2000);
    return () => window.clearTimeout(timer);
  }, [showSaved]);

  return (
    <>
      <div className="relative inline-flex">
        <Button onClick={() => mutation.mutate()} disabled={mutation.status === "pending"} size="sm">
          {mutation.status === "pending" ? "Saving..." : "Snapshot"}
        </Button>
      </div>
      {showSaved && (
        <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full border border-slate-700/80 bg-slate-900/95 px-4 py-2 text-sm font-semibold text-slate-100 shadow-lg shadow-slate-950/40 backdrop-blur-md">
          Saved!
        </div>
      )}
    </>
  );
}

export default SnapshotButton;
