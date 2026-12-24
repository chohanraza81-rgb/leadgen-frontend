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

export interface BusinessSearchResponse {
  cached: boolean;
  creditsUsed: number;
  inserted?: number;
  leads: Lead[];
}

export interface GbpAudit {
  _id: string;
  leadId: string;
  placeId: string;
  businessName: string;
  city: string;
  country: string;
  categories: string[];
  services: string[];
  photosCount: number;
  qaCount: number;
  reviewsCount: number;
  rating: number | null;
  missingItems: string[];
  score: number;
  auditedAt: string;
}

export interface Competitor {
  name: string;
  rating: number | null;
  reviews: number | null;
  category: string | null;
  placeId: string;
  website: string | null;
}

export interface CompetitorReport {
  _id: string;
  leadId: string;
  competitors: Competitor[];
  generatedAt: string;
}

export interface SeoContentItem {
  _id: string;
  leadId: string;
  query: string;
  intent: string;
  suggestedContent: string;
  createdAt: string;
}

export interface ReviewRequest {
  _id: string;
  leadId: string;
  patientName: string;
  patientPhone: string;
  status: "pending" | "sent" | "reviewed";
  sentAt: string | null;
  reviewedAt: string | null;
  reviewLink: string | null;
  createdAt: string;
}

export interface FullCaptureResponse {
  gbp: any;
  competitors: any;
  seo: any[];
}
