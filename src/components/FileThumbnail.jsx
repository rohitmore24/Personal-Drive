import { useEffect, useState } from "react";
import { getThumbnailUrl, THUMB_MAX_SIZE } from "@/lib/files";

// Shows a small picture for images. For everything else (or if loading
// fails), it shows whatever is passed inside it, which is the type icon.
export default function FileThumbnail({ file, children }) {
  const canPreview = file.type === "image" && file.size <= THUMB_MAX_SIZE;
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!canPreview) return;
    let ignore = false;
    getThumbnailUrl(file)
      .then((u) => {
        if (!ignore) setUrl(u);
      })
      .catch(() => {}); // on failure we simply keep the icon
    return () => {
      ignore = true;
    };
  }, [file.bucketFileId, canPreview]); // eslint-disable-line react-hooks/exhaustive-deps

  if (url) {
    return <img src={url} alt={file.name} className="h-11 w-11 shrink-0 rounded-lg object-cover" />;
  }
  return children;
}
