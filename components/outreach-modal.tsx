"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useOutreach, OutreachStyle, OutreachLanguage } from "@/lib/use-outreach";
import { buildWhatsAppLink } from "@/lib/phone";
import { copyToClipboard } from "@/lib/clipboard";
import { toast } from "@/lib/toast";
import type { Lead } from "@/lib/types";
import { Copy, Loader2, MessageCircle, Sparkles } from "lucide-react";

export function OutreachModal({
  lead,
  open,
  onOpenChange,
}: {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { generate, loading, error, message, setMessage } = useOutreach();
  const [style, setStyle] = useState<OutreachStyle>("friendly");
  const [language, setLanguage] = useState<OutreachLanguage>("en");

  if (!lead) return null;

  async function onGenerate() {
    await generate(lead!._id, style, language);
  }

  async function onCopy() {
    const ok = await copyToClipboard(message);
    toast(ok ? "Message copied" : "Copy failed", ok ? "success" : "error");
  }

  function onWhatsApp() {
    const link = buildWhatsAppLink(lead!.phone, message);
    if (!link) {
      toast("Lead has no valid phone number", "error");
      return;
    }
    window.open(link, "_blank");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Outreach — {lead.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["short", "friendly", "professional"] as OutreachStyle[]).map(
              (s) => (
                <Button
                  key={s}
                  variant={style === s ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStyle(s)}
                >
                  {s[0].toUpperCase() + s.slice(1)}
                </Button>
              )
            )}
          </div>

          <div className="flex gap-2">
            {(["en", "ur"] as OutreachLanguage[]).map((l) => (
              <Button
                key={l}
                variant={language === l ? "default" : "outline"}
                size="sm"
                onClick={() => setLanguage(l)}
              >
                {l === "en" ? "English" : "Urdu"}
              </Button>
            ))}
          </div>

          <Button onClick={onGenerate} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Message
              </>
            )}
          </Button>

          {error && (
            <div className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          {message && (
            <>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                className="text-sm"
              />
              <div className="flex gap-2">
                <Button onClick={onCopy} variant="outline" className="flex-1">
                  <Copy className="mr-2 h-4 w-4" />
                  Copy
                </Button>
                <Button onClick={onWhatsApp} className="flex-1">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Open WhatsApp
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
