export function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name-asc", label: "Name (A to Z)" },
  { value: "name-desc", label: "Name (Z to A)" },
  { value: "size-desc", label: "Largest first" },
  { value: "size-asc", label: "Smallest first" },
];

const SORTERS = {
  newest: (a, b) => new Date(b.$createdAt) - new Date(a.$createdAt),
  oldest: (a, b) => new Date(a.$createdAt) - new Date(b.$createdAt),
  "name-asc": (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
  "name-desc": (a, b) => b.name.localeCompare(a.name, undefined, { sensitivity: "base" }),
  "size-desc": (a, b) => b.size - a.size,
  "size-asc": (a, b) => a.size - b.size,
};

export function filterAndSort(files, query = "", sort = "newest") {
  const q = query.trim().toLowerCase();
  const list = q ? files.filter((f) => f.name.toLowerCase().includes(q)) : [...files];
  return list.sort(SORTERS[sort] || SORTERS.newest);
}