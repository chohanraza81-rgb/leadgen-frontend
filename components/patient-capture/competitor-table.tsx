"use client";

import { Card } from "@/components/ui/card";
import { RatingStars } from "@/components/rating-stars";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Globe, ExternalLink } from "lucide-react";
import type { Competitor } from "@/lib/types";

export function CompetitorTable({
  competitors,
}: {
  competitors: Competitor[];
}) {
  if (competitors.length === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm font-medium">No competitors yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Run full capture to analyze competitors.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Competitors</h2>
        <span className="text-xs text-muted-foreground">
          {competitors.length} nearby
        </span>
      </div>

      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Business</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Reviews</TableHead>
              <TableHead className="text-right">Website</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {competitors.map((c) => (
              <TableRow key={c.placeId}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell className="text-sm">{c.category || "—"}</TableCell>
                <TableCell>
                  <RatingStars rating={c.rating} />
                </TableCell>
                <TableCell className="text-sm">{c.reviews ?? "—"}</TableCell>
                <TableCell className="text-right">
                  {c.website ? (
                    <a
                      href={c.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <Globe className="h-3 w-3" />
                      Visit
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    "—"
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
