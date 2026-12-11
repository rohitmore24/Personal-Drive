import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { uploadFile, MAX_FILE_SIZE } from "@/lib/files";

export default function FileUploader() {
  const inputRef = useRef(null);
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    setMessage("");
    const errors = [];

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name} is larger than 10 MB`);
        continue;
      }
      try {
        await uploadFile({ file, accountId: user.$id });
      } catch (err) {
        errors.push(`${file.name}: ${err.message}`);
      }
    }

    // tell the rest of the app that files changed
    window.dispatchEvent(new Event("files:changed"));

    setUploading(false);
    setMessage(errors.length ? errors.join(" | ") : "Upload complete");
    e.target.value = ""; // lets you pick the same file again
  };

  return (
    <div className="flex items-center gap-4">
      <input ref={inputRef} type="file" multiple hidden onChange={handleChange} />
      <button onClick={() => inputRef.current.click()} disabled={uploading} title="Upload files" className="flex items-center gap-2 rounded-lg bg-red-500 px-3 py-2 font-semibold text-white hover:bg-red-600 disabled:opacity-60 sm:px-4">
        <Upload size={18} />
        <span className="hidden sm:inline">{uploading ? "Uploading..." : "Upload"}</span>
      </button>
      {message && <p className="hidden max-w-md truncate text-sm text-slate-600 md:block">{message}</p>}
    </div>
  );
}
