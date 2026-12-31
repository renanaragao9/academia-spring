"use client";

import { useLayoutEffect, useRef } from "react";

export function BrandStyle({ css }: { css: string }) {
  const styleRef = useRef<HTMLStyleElement>(null);

  useLayoutEffect(() => {
    const style = styleRef.current;
    if (!style) return;

    style.media = "all";
    return () => {
      style.media = "not all";
    };
  }, []);

  return <style ref={styleRef} dangerouslySetInnerHTML={{ __html: css }} />;
}
