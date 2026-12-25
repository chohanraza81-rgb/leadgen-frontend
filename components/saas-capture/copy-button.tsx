"use client";

import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { toast } from "@/lib/toast";
import { useState } from "react";

export function CopyButton({
  text,
  label = "Copy",
  size = "sm",
}: {
  text: string;
  label?: string;
  size?: "sm" | "icon";
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      toast("Copied");
      setTimeout(() => setCopied(false), 1500);
    } else {
      toast("Copy failed", "error");
    }
  }

  if (size === "icon") {
    return (
      <Button variant="ghost" size="icon" onClick={onCopy} title={label}>
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </Button>
    );
  }

  return (
    <Button variant="outline" size="sm" onClick={onCopy}>
      {copied ? (
        <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-500" />
      ) : (
        <Copy className="mr-1.5 h-3.5 w-3.5" />
      )}
      {copied ? "Copied" : label}
    </Button>
  );
}
