"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    className="toaster group"
    position="top-right"
    offset={{ top: 72 }}
    mobileOffset={{ top: 72 }}
    style={{ "--width": "min(26rem, calc(100vw - 2rem))" } as React.CSSProperties}
    {...props}
  />
);

export { Toaster };
