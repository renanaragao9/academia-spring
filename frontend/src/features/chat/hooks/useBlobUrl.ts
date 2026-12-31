import { useEffect, useState } from "react";

export function useBlobUrl(path: string, isEnabled = true): { url: string | null; hasFailed: boolean } {
  const [url, setUrl] = useState<string | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (!isEnabled) return;

    let isActive = true;
    let created: string | null = null;
    fetch(path, { credentials: "same-origin" })
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error("Arquivo indisponível."))))
      .then((blob) => {
        if (!isActive) return;
        created = URL.createObjectURL(blob);
        setUrl(created);
        setHasFailed(false);
      })
      .catch(() => isActive && setHasFailed(true));

    return () => {
      isActive = false;
      if (created) URL.revokeObjectURL(created);
    };
  }, [path, isEnabled]);

  return { url, hasFailed };
}
