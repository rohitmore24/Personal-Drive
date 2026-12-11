import { useState } from "react";
import { X } from "lucide-react";
import { shareFile, unshareFile } from "@/lib/files";

export default function ShareDialog({ file, onClose }) {
  const [email, setEmail] = useState("");
  const [people, setPeople] = useState(file.sharedWith || []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      const data = await action();
      setPeople(data.sharedWith);
      window.dispatchEvent(new Event("files:changed"));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async (e) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean) return;
    const ok = await run(() => shareFile(file, clean));
    if (ok) setEmail("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-800">Share file</h2>
            <p className="truncate text-sm text-slate-500">{file.name}</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleShare} className="flex gap-2">
          <input type="email" placeholder="Their email address" value={email} onChange={(e) => setEmail(e.target.value)} required className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-red-500" />
          <button type="submit" disabled={busy} className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-60">
            {busy ? "..." : "Share"}
          </button>
        </form>

        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

        <div className="mt-5">
          <p className="mb-2 text-sm font-semibold text-slate-700">Shared with ({people.length})</p>
          {people.length === 0 ? (
            <p className="text-sm text-slate-500">Not shared with anyone yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {people.map((p) => (
                <li key={p} className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 text-sm">
                  <span className="truncate">{p}</span>
                  <button disabled={busy} onClick={() => run(() => unshareFile(file, p))} className="ml-3 shrink-0 text-red-500 hover:underline disabled:opacity-50">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
