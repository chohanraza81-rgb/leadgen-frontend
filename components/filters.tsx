"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface FiltersState {
  hasPhone: boolean;
  noWebsite: boolean;
  ratingBelow4: boolean;
  hotOnly: boolean;
  status: string;
  q: string;
}

export function Filters({
  value,
  onChange,
}: {
  value: FiltersState;
  onChange: (v: FiltersState) => void;
}) {
  const set = (patch: Partial<FiltersState>) =>
    onChange({ ...value, ...patch });

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={value.hasPhone}
          onCheckedChange={(c) => set({ hasPhone: !!c })}
        />
        Has Phone
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={value.noWebsite}
          onCheckedChange={(c) => set({ noWebsite: !!c })}
        />
        No Website
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={value.ratingBelow4}
          onCheckedChange={(c) => set({ ratingBelow4: !!c })}
        />
        Rating Below 4
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={value.hotOnly}
          onCheckedChange={(c) => set({ hotOnly: !!c })}
        />
        Hot Only
      </label>

      <Select
        value={value.status || "all"}
        onValueChange={(s) => set({ status: s === "all" ? "" : s })}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="New">New</SelectItem>
          <SelectItem value="Messaged">Messaged</SelectItem>
          <SelectItem value="Replied">Replied</SelectItem>
          <SelectItem value="Interested">Interested</SelectItem>
          <SelectItem value="Client">Client</SelectItem>
          <SelectItem value="Not Interested">Not Interested</SelectItem>
        </SelectContent>
      </Select>

      <Input
        placeholder="Search name, category, phone"
        value={value.q}
        onChange={(e) => set({ q: e.target.value })}
        className="w-64"
      />
    </div>
  );
}
