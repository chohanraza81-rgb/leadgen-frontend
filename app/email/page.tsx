"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { SetupMessage } from "@/components/setup-message";
import { Send, Upload, Loader2 } from "lucide-react";

export default function EmailPage() {
  const [status, setStatus] = useState<{
    keyPresent: boolean;
    senderEmail: string | null;
    senderName: string | null;
  } | null>(null);

  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const [files, setFiles] = useState<
    { filename: string; size: number; url: string }[]
  >([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.getEmailStatus().then(setStatus).catch(() => {});
    api.listUploads().then((r) => setFiles(r.files)).catch(() => {});
  }, []);

  async function onSend() {
    if (!to || !subject || !body) {
      toast("To, subject, body required", "error");
      return;
    }
    setSending(true);
    try {
      await api.sendEmail({
        to,
        subject,
        htmlContent: body.replace(/\n/g, "<br/>"),
      });
      toast("Email sent");
      setTo("");
      setSubject("");
      setBody("");
    } catch (e: any) {
      toast(e?.message || "Send failed", "error");
    } finally {
      setSending(false);
    }
  }

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      await api.uploadFile(f);
      toast("Uploaded");
      const r = await api.listUploads();
      setFiles(r.files);
    } catch (e: any) {
      toast(e?.message || "Upload failed", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  if (status && !status.keyPresent) {
    return (
      <AppShell title="Email">
        <SetupMessage
          title="Brevo API key missing"
          message="Add BREVO_API_KEY and BREVO_SENDER_EMAIL in backend .env and restart."
        />
      </AppShell>
    );
  }

  return (
    <AppShell title="Email">
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Brevo Status</h2>
          <span className="text-xs text-muted-foreground">
            Sender: {status?.senderEmail || "—"}
          </span>
        </div>
      </Card>

      <Card className="p-4 space-y-3">
        <h2 className="text-sm font-semibold">Send Email</h2>
        <Input
          placeholder="To (email)"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
        <Input
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
        <Textarea
          placeholder="Message"
          rows={6}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <Button onClick={onSend} disabled={sending}>
          {sending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Send
            </>
          )}
        </Button>
      </Card>

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Uploads</h2>
          <label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={onUpload}
              className="hidden"
            />
            <Button asChild disabled={uploading}>
              <span>
                <Upload className="mr-2 h-4 w-4" />
                {uploading ? "Uploading" : "Upload"}
              </span>
            </Button>
          </label>
        </div>
        {files.length === 0 ? (
          <p className="text-xs text-muted-foreground">No files yet.</p>
        ) : (
          <div className="space-y-1">
            {files.map((f) => (
              <div
                key={f.filename}
                className="flex items-center justify-between text-xs border rounded px-2 py-1.5"
              >
                <a
                  href={f.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline truncate"
                >
                  {f.filename}
                </a>
                <span className="text-muted-foreground">
                  {(f.size / 1024).toFixed(0)} KB
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </AppShell>
  );
}
