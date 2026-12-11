import { useState } from "react";
import { FileText, Image as ImageIcon, Film, Music, File, Eye, Download, Pencil, Trash2, Check, X, Share2 } from "lucide-react";
import { formatBytes, formatDate } from "@/lib/utils";
import { openFile, downloadFile, renameFile, deleteFile } from "@/lib/files";
import { useAuth } from "@/hooks/useAuth";
import ShareDialog from "@/components/ShareDialog";
import FileThumbnail from "@/components/FileThumbnail";

const ICONS = {
  document: { icon: FileText, color: "text-blue-500 bg-blue-50" },
  image: { icon: ImageIcon, color: "text-green-500 bg-green-50" },
  video: { icon: Film, color: "text-purple-500 bg-purple-50" },
  audio: { icon: Music, color: "text-orange-500 bg-orange-50" },
  other: { icon: File, color: "text-slate-500 bg-slate-100" },
};

// "report.pdf" -> "report" (we keep the extension fixed when renaming)
function stripExtension(file) {
  const suffix = file.extension ? `.${file.extension}` : "";
  return suffix && file.name.toLowerCase().endsWith(suffix) ? file.name.slice(0, -suffix.length) : file.name;
}

function refreshList() {
  window.dispatchEvent(new Event("files:changed"));
}

export default function FileRow({ file }) {
  const { user } = useAuth();
  const isOwner = file.accountId === user.$id;
  const sharedCount = file.sharedWith?.length || 0;

  const { icon: Icon, color } = ICONS[file.type] || ICONS.other;
  const [editing, setEditing] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const startRename = () => {
    setNewName(stripExtension(file));
    setEditing(true);
  };

  const handleRename = (e) => {
    e.preventDefault();
    const base = newName.trim();
    if (!base) return;
    const suffix = file.extension ? `.${file.extension}` : "";
    run(async () => {
      await renameFile(file, base + suffix);
      setEditing(false);
      refreshList();
    });
  };

  const handleDelete = () => {
    if (!window.confirm(`Delete "${file.name}"? This cannot be undone.`)) return;
    run(async () => {
      await deleteFile(file);
      refreshList();
    });
  };

  const iconButton = "rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40";

  return (
    <li className="p-4">
      {/* phones: icon + name on top, buttons below. larger screens: all in one line */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        {/* icon + name */}
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <FileThumbnail file={file}>
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${color}`}>
              <Icon size={22} />
            </div>
          </FileThumbnail>

          <div className="min-w-0 flex-1">
            {editing ? (
              <form onSubmit={handleRename} className="flex items-center gap-2">
                <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm outline-none focus:border-red-500" />
                {file.extension && <span className="text-sm text-slate-500">.{file.extension}</span>}
                <button type="submit" disabled={busy} className={iconButton} title="Save">
                  <Check size={18} />
                </button>
                <button type="button" onClick={() => setEditing(false)} className={iconButton} title="Cancel">
                  <X size={18} />
                </button>
              </form>
            ) : (
              <>
                <p className="truncate font-medium text-slate-800">{file.name}</p>
                <p className="text-xs text-slate-500">
                  {formatDate(file.$createdAt)}
                  <span className="sm:hidden"> · {formatBytes(file.size)}</span>
                  {isOwner && sharedCount > 0 && ` · Shared with ${sharedCount}`}
                  {!isOwner && " · Shared with you"}
                </p>
              </>
            )}
          </div>

          <span className="hidden shrink-0 text-sm text-slate-600 sm:block">{formatBytes(file.size)}</span>
        </div>

        {/* action buttons: under the name on phones (aligned with the name), at the right on larger screens */}
        {!editing && (
          <div className="flex shrink-0 items-center pl-[60px] sm:pl-0">
            <button disabled={busy} onClick={() => run(() => openFile(file))} className={iconButton} title="Open">
              <Eye size={18} />
            </button>
            <button disabled={busy} onClick={() => run(() => downloadFile(file))} className={iconButton} title="Download">
              <Download size={18} />
            </button>
            {isOwner && (
              <>
                <button disabled={busy} onClick={() => setSharing(true)} className={iconButton} title="Share">
                  <Share2 size={18} />
                </button>
                <button disabled={busy} onClick={startRename} className={iconButton} title="Rename">
                  <Pencil size={18} />
                </button>
                <button disabled={busy} onClick={handleDelete} className={`${iconButton} hover:text-red-500`} title="Delete">
                  <Trash2 size={18} />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

      {sharing && <ShareDialog file={file} onClose={() => setSharing(false)} />}
    </li>
  );
}
