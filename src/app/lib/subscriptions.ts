import { getSupabaseClient } from "./supabase";

export interface SubscriptionPlan {
  id: string;
  name: string;
  audience: string;
  monthly_price: number;
  yearly_price: number | null;
  max_offers: number | null;
  priority_support: boolean;
}

export async function fetchSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  const { data, error } = await getSupabaseClient()
    .from("SubscriptionPlans")
    .select("id, name, audience, monthly_price, yearly_price, max_offers, priority_support")
    .order("sort_order");

  if (error || !data?.length) {
    throw new Error("Die Tarife konnten nicht geladen werden.");
  }
  return data;
}

export function canPublishOffer(plan: SubscriptionPlan | null, visibleCount: number) {
  return plan !== null && (plan.max_offers === null || visibleCount < plan.max_offers);
}
