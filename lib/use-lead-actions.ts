"use client";

import { useState } from "react";
import { api } from "./api";
import { emitLeadsUpdated } from "./events";
import type { LeadStatus } from "./types";

export function useLeadActions() {
  const [saving, setSaving] = useState(false);

  async function updateStatus(leadId: string, status: LeadStatus) {
    setSaving(true);
    try {
      await api.patchLead(leadId, { status });
      emitLeadsUpdated();
    } finally {
      setSaving(false);
    }
  }

  async function updateNote(leadId: string, note: string | null) {
    setSaving(true);
    try {
      await api.patchLead(leadId, { note });
      emitLeadsUpdated();
    } finally {
      setSaving(false);
    }
  }

  async function addFollowUp(
    leadId: string,
    note: string,
    followUpDate: string
  ) {
    setSaving(true);
    try {
      await api.addFollowUp(leadId, { note, followUpDate });
      emitLeadsUpdated();
    } finally {
      setSaving(false);
    }
  }

  return { saving, updateStatus, updateNote, addFollowUp };
}
