"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";

type CopyState = "idle" | "copied" | "failed";

const RESET_MS = 2000;

/**
 * A fenced code block (`<pre>`) with a button that copies its code to the
 * clipboard. Used by MarkdownView in place of react-markdown's plain `<pre>`.
 */
export function CodeBlock({
  children,
  // react-markdown passes its syntax-tree node; it isn't a valid DOM attribute.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  node,
  ...preProps
}: ComponentProps<"pre"> & { node?: unknown }) {
  const preRef = useRef<HTMLPreElement>(null);
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), RESET_MS);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    const code = preRef.current?.querySelector("code") ?? preRef.current;
    try {
      await navigator.clipboard.writeText(code?.textContent ?? "");
      setState("copied");
    } catch {
      // No clipboard API (e.g. an insecure origin) or permission was denied.
      setState("failed");
    }
  }

  return (
    <div className="relative">
      <pre ref={preRef} {...preProps}>
        {children}
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy code"
        className="absolute top-2 right-2 rounded border px-2 py-1 text-sm"
      >
        {state === "copied" ? "Copied!" : state === "failed" ? "Copy failed" : "Copy"}
      </button>
    </div>
  );
}
