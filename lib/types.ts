export type LeadStatus =
  | "New"
  | "Messaged"
  | "Replied"
  | "Interested"
  | "Client"
  | "Not Interested";

export interface Lead {
  _id: string;
  placeId: string;
  name: string;
  category: string | null;
  rating: number | null;
  reviews: number | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  social: string[];
  address: string | null;
  city: string;
  country: string;
  niche: string;
  leadScore: number;
  scoreReasons: string[];
  status: LeadStatus;
  note: string | null;
  followUpDate: string | null;
  contactedAt: string | null;
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface Stats {
  totalLeads: number;
  hotLeads: number;
  contactedToday: number;
  replies: number;
  clientsWon: number;
  remainingSearches: number | null;
}

export interface ConnectionStatus {
  backend: boolean;
  internet: boolean;
  serpapi: {
    keyPresent: boolean;
    reachable: boolean;
    remainingSearches: number | null;
  };
  gemini: {
    keyPresent: boolean;
  };
  checkedAt: string;
}

export interface CustomerLead {
  _id: string;
  link: string;
  title: string;
  platform: string | null;
  date: string | null;
  snippet: string;
  whatTheyNeed: string;
  company: string | null;
  location: string | null;
  isDirectEmployer: boolean;
  source: "google" | "google_jobs";
  query: string;
  city: string;
  service: string;
  createdAt: string;
}

export interface BusinessSearchResponse {
  cached: boolean;
  creditsUsed: number;
  inserted?: number;
  leads: Lead[];
}

export interface IntentSearchResponse {
  cached: boolean;
  creditsUsed: number;
  inserted?: number;
  items: CustomerLead[];
}
