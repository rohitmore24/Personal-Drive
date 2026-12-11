import { Link } from "react-router-dom";
import { FileText, Image as ImageIcon, Film, Folder } from "lucide-react";
import { useStorageUsage } from "@/hooks/useStorageUsage";
import { formatBytes } from "@/lib/utils";

// Display limit for the progress bar. Change it to whatever you like.
const STORAGE_LIMIT = 2 * 1024 * 1024 * 1024; // 2 GB

const GROUPS = [
  { key: "documents", label: "Documents", icon: FileText, color: "bg-blue-50 text-blue-500" },
  { key: "images", label: "Images", icon: ImageIcon, color: "bg-green-50 text-green-500" },
  { key: "media", label: "Media", icon: Film, color: "bg-purple-50 text-purple-500" },
  { key: "others", label: "Others", icon: Folder, color: "bg-slate-100 text-slate-500" },
];

export default function StorageSummary() {
  const { usage, loading } = useStorageUsage();
  const percent = Math.min(100, (usage.total / STORAGE_LIMIT) * 100);

  return (
    <div className="flex flex-col gap-4">
      {/* total used */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm text-slate-500">Storage used</p>
            <p className="text-3xl font-bold text-slate-800">{loading ? "..." : formatBytes(usage.total)}</p>
          </div>
          <p className="text-sm text-slate-500">
            of {formatBytes(STORAGE_LIMIT)} · {usage.count} file{usage.count === 1 ? "" : "s"}
          </p>
        </div>

        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-red-500 transition-all" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-xs text-slate-500">{percent.toFixed(1)}% used</p>
      </div>

      {/* per type */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {GROUPS.map(({ key, label, icon: Icon, color }) => (
          <Link key={key} to={`/${key}`} className="rounded-xl bg-white p-4 shadow-sm transition hover:shadow-md">
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
              <Icon size={20} />
            </div>
            <p className="font-semibold text-slate-800">{label}</p>
            <p className="text-sm text-slate-600">{loading ? "..." : formatBytes(usage.groups[key].size)}</p>
            <p className="text-xs text-slate-500">{loading ? "" : `${usage.groups[key].count} file${usage.groups[key].count === 1 ? "" : "s"}`}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
