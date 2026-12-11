import { useParams, useSearchParams, Navigate } from "react-router-dom";
import FileList from "@/components/FileList";
import { useFiles } from "@/hooks/useFiles";
import { formatBytes, filterAndSort, SORT_OPTIONS } from "@/lib/utils";

const validTypes = ["documents", "images", "media", "others", "shared"];
const titles = { shared: "Shared with me" };

export default function FilesPage() {
  const { type } = useParams();

  if (!validTypes.includes(type)) {
    return <Navigate to="/" replace />;
  }

  return <FilesContent key={type} type={type} />;
}

function FilesContent({ type }) {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const sort = params.get("sort") || "newest";

  const { files, loading, error } = useFiles(type);
  const shown = filterAndSort(files, query, sort);
  const totalSize = shown.reduce((sum, f) => sum + f.size, 0);

  const changeSort = (value) => {
    const next = new URLSearchParams(params);
    next.set("sort", value);
    setParams(next, { replace: true });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold capitalize text-slate-800">{titles[type] || type}</h1>
          {!loading && !error && (
            <p className="text-sm text-slate-500">
              {shown.length} file{shown.length === 1 ? "" : "s"} · {formatBytes(totalSize)}
              {query && ` matching "${query}"`}
            </p>
          )}
        </div>

        <select value={sort} onChange={(e) => changeSort(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-red-500">
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <FileList files={shown} loading={loading} error={error} emptyMessage={query ? `No files match "${query}".` : undefined} />
    </div>
  );
}
