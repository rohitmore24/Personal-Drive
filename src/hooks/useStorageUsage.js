import { useEffect, useState } from "react";
import { Query } from "appwrite";
import { tablesDB, appwriteConfig } from "@/lib/appwrite";
import { useAuth } from "@/hooks/useAuth";

const GROUP_OF_TYPE = {
  document: "documents",
  image: "images",
  video: "media",
  audio: "media",
  other: "others",
};

const emptyUsage = () => ({
  total: 0,
  count: 0,
  groups: {
    documents: { size: 0, count: 0 },
    images: { size: 0, count: 0 },
    media: { size: 0, count: 0 },
    others: { size: 0, count: 0 },
  },
});

export function useStorageUsage() {
  const { user } = useAuth();
  const [usage, setUsage] = useState(emptyUsage());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        // read all my files, 100 at a time
        const rows = [];
        let cursor = null;
        while (true) {
          const queries = [Query.equal("accountId", user.$id), Query.select(["$id", "type", "size"]), Query.limit(100)];
          if (cursor) queries.push(Query.cursorAfter(cursor));

          const res = await tablesDB.listRows({
            databaseId: appwriteConfig.databaseId,
            tableId: appwriteConfig.filesTableId,
            queries,
          });
          rows.push(...res.rows);
          if (res.rows.length < 100) break;
          cursor = res.rows[res.rows.length - 1].$id;
        }

        const next = emptyUsage();
        for (const row of rows) {
          const group = next.groups[GROUP_OF_TYPE[row.type] || "others"];
          group.size += row.size;
          group.count += 1;
          next.total += row.size;
          next.count += 1;
        }
        if (!ignore) setUsage(next);
      } catch (err) {
        console.error("Could not load storage usage:", err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    window.addEventListener("files:changed", load);
    return () => {
      ignore = true;
      window.removeEventListener("files:changed", load);
    };
  }, [user.$id]);

  return { usage, loading };
}
