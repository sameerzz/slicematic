import { promises as fs } from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

import { MenuCatalog, MenuCategory, MenuItem } from "@/lib/types";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/config";

const MENU_FILES: Array<{ category: MenuCategory; file: string }> = [
  { category: "base", file: "Types_of_Base.txt" },
  { category: "pizza", file: "Types_of_Pizza.txt" },
  { category: "topping", file: "Types_of_Toppings.txt" }
];

function normalizeMenuItem(category: MenuCategory, line: string): MenuItem | null {
  const [id, name, priceRaw] = line.split(";").map((part) => part?.trim());
  if (!id || !name || !priceRaw) {
    return null;
  }

  const price = Number(priceRaw);
  if (!Number.isFinite(price)) {
    return null;
  }

  return {
    id,
    category,
    name,
    price_inr: price,
    is_active: true
  };
}

export async function parseMenuFiles(): Promise<MenuCatalog> {
  const rootDir = path.resolve(process.cwd(), "..");
  const grouped: MenuCatalog = { bases: [], pizzas: [], toppings: [] };

  for (const entry of MENU_FILES) {
    const fullPath = path.join(rootDir, entry.file);
    const content = await fs.readFile(fullPath, "utf8");
    const items = content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, index) => {
        const item = normalizeMenuItem(entry.category, line);
        if (!item) {
          throw new Error(`Malformed menu line in ${entry.file} at line ${index + 1}.`);
        }
        return item;
      });

    if (items.length === 0) {
      throw new Error(`${entry.file} does not contain any valid menu records.`);
    }

    if (entry.category === "base") grouped.bases = items;
    if (entry.category === "pizza") grouped.pizzas = items;
    if (entry.category === "topping") grouped.toppings = items;
  }

  return grouped;
}

export async function getMenuCatalog(): Promise<MenuCatalog> {
  const adminClient = getSupabaseAdminClient();
  const publicUrl = getSupabaseUrl();
  const publicKey = getSupabaseAnonKey();
  const publicClient = publicUrl && publicKey ? createClient(publicUrl, publicKey) : null;
  const supabase = adminClient ?? publicClient;

  if (supabase) {
    const { data, error } = await supabase
      .from("menu_items")
      .select("id, category, name, price_inr, is_active")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (!error && data && data.length > 0) {
      return {
        bases: data.filter((item) => item.category === "base"),
        pizzas: data.filter((item) => item.category === "pizza"),
        toppings: data.filter((item) => item.category === "topping")
      } as MenuCatalog;
    }
  }

  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    return { bases: [], pizzas: [], toppings: [] };
  }

  return parseMenuFiles();
}
