import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";

export default function SearchBar() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";

  const update = (value) => {
    const next = new URLSearchParams(params);
    if (value) next.set("q", value);
    else next.delete("q");
    setParams(next, { replace: true });
  };

  return (
    <div className="relative w-full max-w-md">
      <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input type="text" value={query} onChange={(e) => update(e.target.value)} placeholder="Search files by name" className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-9 text-sm outline-none focus:border-red-500" />
      {query && (
        <button onClick={() => update("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" title="Clear search">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
