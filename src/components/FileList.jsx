import FileRow from "@/components/FileRow";

export default function FileList({ files, loading, error, emptyMessage = "No files here yet. Use the Upload button to add some." }) {
  if (loading) {
    return <p className="text-slate-500">Loading files...</p>;
  }
  if (error) {
    return <p className="text-red-500">Could not load files: {error}</p>;
  }
  if (files.length === 0) {
    return <div className="rounded-xl border-2 border-dashed border-slate-300 p-10 text-center text-slate-500">{emptyMessage}</div>;
  }

  return (
    <ul className="divide-y divide-slate-200 rounded-xl bg-white shadow-sm">
      {files.map((file) => (
        <FileRow key={file.$id} file={file} />
      ))}
    </ul>
  );
}
