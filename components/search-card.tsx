"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Search } from "lucide-react";

export function SearchCard() {
  const [niche, setNiche] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");

  return (
    <Card className="p-4">
      <div className="grid gap-3 md:grid-cols-4">
        <Input
          placeholder="Niche (e.g. restaurants)"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
        />
        <Input
          placeholder="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <Input
          placeholder="Country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        />
        <Button disabled title="Search wiring comes in Step 3">
          <Search className="mr-2 h-4 w-4" />
          Find Leads
        </Button>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        Search is wired in Step 3. Backend endpoint is ready at
        <code className="mx-1">POST /api/search/business</code>.
      </p>
    </Card>
  );
}
