import { useEffect, useState } from "react";
import { pageSize, stamps } from "../stamps";

type Sheet = { total: number; entries: { stamp: string; created_at: string }[] };

export function Guestbook() {
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [failed, setFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [cooling, setCooling] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function read() {
      try {
        const res = await fetch("/api/guestbook?page=" + page, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!res.ok) throw Error();
        const data: Sheet = await res.json();
        if (controller.signal.aborted) return;
        setSheet(data);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void read();
    const timer = setInterval(() => {
      if (!document.hidden) void read();
    }, 30000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [page, revision]);

  useEffect(() => {
    if (!cooling) return;
    const timer = setTimeout(() => {
      setCooling(false);
      setMessage("");
    }, 10000);
    return () => clearTimeout(timer);
  }, [cooling]);

  function show(n: number) {
    setPage(n);
    setSheet(null);
    setFailed(false);
    refresh((value) => value + 1);
  }

  async function leave(stamp: string) {
    setSending(true);
    setMessage("");
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stamp }),
      });
      if (res.status === 429) {
        setMessage((await res.json()).error);
        setCooling(true);
      } else if (!res.ok) throw Error();
      else {
        setCooling(true);
        setMessage("Stamp added. Let the ink dry for a few seconds.");
        show(1);
      }
    } catch {
      setMessage("Couldn’t confirm your stamp. Refresh to check.");
    } finally {
      setSending(false);
    }
  }

  const pages = Math.max(1, Math.ceil((sheet?.total ?? 0) / pageSize));
  return (
    <>
      <h2>Guestbook</h2>
      <p role="status">{sending ? "Adding your stamp…" : message || "Leave a stamp for the next visitor."}</p>
      <div className="stamp-tray" role="group" aria-label="Choose a stamp">
        {stamps.map(([mark, name]) => (
          <button
            key={mark}
            className="mark"
            title={name}
            aria-label={name}
            disabled={sending || cooling || !sheet || failed}
            onClick={() => leave(mark)}
          >
            {mark}
          </button>
        ))}
      </div>
      {failed ? (
        <p role="alert">
          Guestbook unavailable. <button onClick={() => show(page)}>Try again ↻</button>
        </p>
      ) : sheet ? (
        <>
          <div className="guest-controls">
            <button onClick={() => show(page)} aria-label="Refresh stamps">
              {sheet.total} {sheet.total === 1 ? "stamp" : "stamps"} ↻
            </button>
            {pages > 1 && (
              <div>
                <button disabled={page === 1} aria-label="Newer stamps" onClick={() => show(page - 1)}>
                  ←
                </button>
                <span>
                  {page} / {pages}
                </span>
                <button disabled={page >= pages} aria-label="Older stamps" onClick={() => show(page + 1)}>
                  →
                </button>
              </div>
            )}
          </div>
          <div className="stamp-history">
            {sheet.entries.map(({ stamp, created_at }, i) => (
              <span key={created_at + i} title={new Date(created_at).toLocaleDateString()}>
                {stamp}
              </span>
            ))}
          </div>
        </>
      ) : (
        <p>Opening guestbook…</p>
      )}
    </>
  );
}
