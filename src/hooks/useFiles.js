import { useEffect, useState } from "react";
import { Query } from "appwrite";
import { tablesDB, appwriteConfig } from "@/lib/appwrite";
import { useAuth } from "@/hooks/useAuth";

// which "type" values each page should show
const PAGE_TYPES = {
  documents: ["document"],
  images: ["image"],
  media: ["video", "audio"],
  others: ["other"],
};

export function useFiles(page = "all", limit = 100) {
  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        // "shared" = files other people shared with my email
        // everything else = files I own
        const queries = page === "shared" ? [Query.contains("sharedWith", user.email.toLowerCase())] : [Query.equal("accountId", user.$id)];

        queries.push(Query.orderDesc("$createdAt"), Query.limit(limit));
        if (PAGE_TYPES[page]) queries.push(Query.equal("type", PAGE_TYPES[page]));

        const res = await tablesDB.listRows({
          databaseId: appwriteConfig.databaseId,
          tableId: appwriteConfig.filesTableId,
          queries,
        });
        if (!ignore) {
          setFiles(res.rows);
          setError("");
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    setLoading(true);
    load();

    window.addEventListener("files:changed", load);
    return () => {
      ignore = true;
      window.removeEventListener("files:changed", load);
    };
  }, [user.$id, user.email, page, limit]);

  return { files, loading, error };
}
