import { createClient } from "@supabase/supabase-js";

import { parseMenuFiles } from "./menu-files";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRole) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.");
  }

  const supabase = createClient(url, serviceRole, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  const catalog = await parseMenuFiles();
  const rows = [...catalog.bases, ...catalog.pizzas, ...catalog.toppings].map((item) => ({
    id: item.id,
    category: item.category,
    name: item.name,
    price_inr: item.price_inr,
    is_active: true
  }));

  const { error } = await supabase.from("menu_items").upsert(rows);
  if (error) {
    throw error;
  }

  console.log(`Seeded ${rows.length} menu items.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
