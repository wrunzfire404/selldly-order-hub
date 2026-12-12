import { redirect } from "next/navigation";
import { createClient, isSupabaseConfiguredServer } from "@/lib/supabase/server";
import { slugifyStoreName } from "@/lib/format";
import type { Seller } from "@/types/database";

export async function requireSellerSession(): Promise<{
  seller: Seller;
}> {
  if (!isSupabaseConfiguredServer()) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: existingSeller } = await supabase
    .from("sellers")
    .select("id, email, slug, store_name, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (existingSeller) {
    return { seller: existingSeller as Seller };
  }

  // Create seller profile from user metadata if it wasn't created during email-confirmed signup
  const metaStoreName =
    (user.user_metadata?.store_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "My Store";
  const baseSlug =
    slugifyStoreName(
      (user.user_metadata?.slug as string | undefined) || metaStoreName
    ) || `store-${user.id.slice(0, 6)}`;

  let slugCandidate = baseSlug;
  const { data: slugCollision } = await supabase
    .from("sellers")
    .select("id")
    .eq("slug", slugCandidate)
    .maybeSingle();

  if (slugCollision) {
    slugCandidate = `${baseSlug}-${user.id.slice(0, 4)}`;
  }

  const { data: createdSeller, error } = await supabase
    .from("sellers")
    .insert({
      id: user.id,
      email: user.email ?? "",
      slug: slugCandidate,
      store_name: metaStoreName,
    })
    .select("id, email, slug, store_name, created_at")
    .single();

  if (error || !createdSeller) {
    throw new Error(error?.message || "Failed to initialize seller profile.");
  }

  return { seller: createdSeller as Seller };
}
