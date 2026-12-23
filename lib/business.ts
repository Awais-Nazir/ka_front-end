"use client";

import { useCallback, useEffect, useState } from "react";
import { useApiClient } from "./auth-context";
import { handleApiError } from "./api";

export const industries = [
  ["education", "Education"],
  ["healthcare", "Healthcare"],
  ["retail", "Retail & e-commerce"],
  ["hospitality", "Food & hospitality"],
  ["technology", "Technology"],
  ["services", "Professional services"],
  ["real_estate", "Real estate"],
  ["finance", "Finance & insurance"],
  ["manufacturing", "Manufacturing"],
  ["construction", "Construction"],
  ["logistics", "Transport & logistics"],
  ["personal_services", "Personal services"],
  ["nonprofit", "Nonprofit"],
  ["other", "Other"],
] as const;

export interface BusinessProfile {
  name: string;
  industry: string;
  description?: string | null;
  contact_email: string | null;
  phone: string | null;
  whatsapp: string | null;
  website: string | null;
  languages: string[];
}
export interface BusinessState {
  profile: BusinessProfile | null;
  public_contacts?:Record<string,string>
  booking_zone?:string
  time_zone: string;
  setup: {
    business_saved: boolean;
    total_sources: number;
    ready_sources: number;
    selected_sources: number;
    answer_tested: boolean;
    published: boolean;
    completed_at: string | null;
  };
}
export function useBusiness() {
  const api = useApiClient();
  const [state, setState] = useState<BusinessState>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    setError("");
    try {
      const { data } = await api.get<BusinessState>("/business", {
        timeout: 15000,
      });
      setState(data);
      return data;
    } catch (cause) {
      setError(handleApiError(cause).message);
    } finally {
      setLoading(false);
    }
  }, [api]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return { state, setState, loading, error, refresh };
}
