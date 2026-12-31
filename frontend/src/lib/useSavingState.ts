import { useLayoutEffect, useState } from "react";

export function useSavingState(): [boolean, (isSaving: boolean) => void] {
  const [isSaving, setIsSaving] = useState(false);

  useLayoutEffect(() => () => setIsSaving(false), []);

  return [isSaving, setIsSaving];
}
