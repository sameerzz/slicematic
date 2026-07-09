import { createClient } from "@supabase/supabase-js";

import { MenuCatalog } from "@/lib/types";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/config";

const EMPTY_CATALOG: MenuCatalog = {
  bases: [],
  pizzas: [],
  toppings: []
};

export async function getMenuCatalog(): Promise<MenuCatalog> {
  const adminClient = getSupabaseAdminClient();
  const publicUrl = getSupabaseUrl();
  const publicKey = getSupabaseAnonKey();
  const publicClient = publicUrl && publicKey ? createClient(publicUrl, publicKey) : null;
  const supabase = adminClient ?? publicClient;

  if (!supabase) {
    return EMPTY_CATALOG;
  }

  const { data, error } = await supabase
    .from("menu_items")
    .select("id, category, name, price_inr, is_active")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error || !data || data.length === 0) {
    return EMPTY_CATALOG;
  }

  return {
    bases: data.filter((item) => item.category === "base"),
    pizzas: data.filter((item) => item.category === "pizza"),
    toppings: data.filter((item) => item.category === "topping")
  } as MenuCatalog;
}
