import { useEffect, useState } from "react";

let visitRequest: Promise<number | null> | null = null;

export function useVisits() {
  const [visitCount, setVisitCount] = useState<number | null>(null);
  useEffect(() => {
    let active = true;
    visitRequest ??= fetch("/api/visits", { method: "POST", credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) return null;
        const data: unknown = await response.json();
        if (typeof data !== "object" || data === null || !("count" in data)) return null;
        const count = data.count;
        return typeof count === "number" && Number.isFinite(count) ? count : null;
      })
      .catch(() => null);
    visitRequest.then((count) => {
      if (active) setVisitCount(count);
    });
    return () => {
      active = false;
    };
  }, []);

  return visitCount;
}
