"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/score-ring";
import { RatingStars } from "@/components/rating-stars";
import { StatusBadge } from "@/components/status-badge";
import { WebsiteBadge } from "@/components/website-badge";
import { StatusDropdown } from "@/components/status-dropdown";
import { CopyButton } from "@/components/saas-capture/copy-button";
import {
  Phone,
  Mail,
  Globe,
  MapPin,
  Star,
  MessageCircle,
  StickyNote,
  CalendarPlus,
} from "lucide-react";
import type { Lead } from "@/lib/types";
import { buildWhatsAppLink, normalizePhoneE164 } from "@/lib/phone";
import { toast } from "@/lib/toast";

export function LeadDetailDrawer({
  lead,
  open,
  onOpenChange,
}: {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  if (!lead) return null;

  function onWhatsApp() {
    const e164 = normalizePhoneE164(lead!.phone);
    if (!e164) {
      toast("Lead has no valid phone number", "error");
      return;
    }
    const link = buildWhatsAppLink(
      lead!.phone,
      `Hello ${lead!.name}, I noticed your business in ${lead!.city}.`
    );
    if (link) window.open(link, "_blank");
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{lead.name}</SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-4">
          {/* Score + Status */}
          <div className="flex items-center justify-between">
            <ScoreRing score={lead.leadScore} size={56} reasons={lead.scoreReasons} />
            <StatusDropdown
              leadId={lead._id}
              current={lead.status}
              onChanged={() => {}}
            />
          </div>

          {/* Score reasons */}
          {lead.scoreReasons.length > 0 && (
            <div className="rounded-md bg-muted p-3 text-xs">
              <p className="font-medium mb-1">Score reasons</p>
              {lead.scoreReasons.map((r, i) => (
                <p key={i} className="text-muted-foreground">
                  · {r}
                </p>
              ))}
            </div>
          )}

          {/* Business info */}
          <div className="space-y-2 text-sm">
            {lead.category && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Category:</span>
                <span>{lead.category}</span>
              </div>
            )}
            {lead.city && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>
                  {lead.city}
                  {lead.country ? `, ${lead.country}` : ""}
                </span>
              </div>
            )}
            {lead.rating !== null && (
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-muted-foreground" />
                <RatingStars rating={lead.rating} />
                <span className="text-xs text-muted-foreground">
                  ({lead.reviews ?? 0} reviews)
                </span>
              </div>
            )}
          </div>

          {/* Contact */}
          <div className="space-y-2 text-sm">
            {lead.phone && (
              <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="truncate">{lead.phone}</span>
                </div>
                <CopyButton text={lead.phone} size="icon" />
              </div>
            )}
            {lead.email && (
              <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="truncate">{lead.email}</span>
                </div>
                <CopyButton text={lead.email} size="icon" />
              </div>
            )}
            {lead.website && (
              <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                  <a
                    href={lead.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {lead.website}
                  </a>
                </div>
                <CopyButton text={lead.website} size="icon" />
              </div>
            )}
          </div>

          {/* Note */}
          {lead.note && (
            <div className="rounded-md bg-muted p-3 text-xs">
              <p className="font-medium mb-1">Note</p>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {lead.note}
              </p>
            </div>
          )}

          {/* Follow-up */}
          {lead.followUpDate && (
            <div className="rounded-md bg-muted p-3 text-xs">
              <p className="font-medium mb-1">Follow-up</p>
              <p className="text-muted-foreground">
                {new Date(lead.followUpDate).toLocaleDateString()}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-2">
            <Button onClick={onWhatsApp} disabled={!lead.phone} size="sm">
              <MessageCircle className="mr-2 h-4 w-4" />
              WhatsApp
            </Button>
            {lead.email && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  window.open(`mailto:${lead.email}`, "_blank");
                }}
              >
                <Mail className="mr-2 h-4 w-4" />
                Email
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
