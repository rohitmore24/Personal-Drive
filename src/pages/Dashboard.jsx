import { useSearchParams } from "react-router-dom";
import FileList from "@/components/FileList";
import StorageSummary from "@/components/StorageSummary";
import { useFiles } from "@/hooks/useFiles";
import { filterAndSort } from "@/lib/utils";

export default function Dashboard() {
  const [params] = useSearchParams();
  const query = params.get("q") || "";

  const { files, loading, error } = useFiles("all", 100);
  // no search: show the 10 newest. searching: look through everything.
  const shown = query ? filterAndSort(files, query) : files.slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      {/* usage cards are hidden while searching */}
      {!query && <StorageSummary />}

      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold text-slate-800">{query ? `Search results for "${query}"` : "Recent files"}</h2>
        <FileList files={shown} loading={loading} error={error} emptyMessage={query ? `No files match "${query}".` : undefined} />
      </div>
    </div>
  );
}
