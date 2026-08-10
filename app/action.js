"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { scrapeProduct } from "@/lib/firecrawl";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/");
  redirect("/");
}

export async function addProduct(formData) {
  const url = formData.get("url");

  if (!url || typeof url !== "string") {
    return { error: "Please provide a valid URL." };
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { error: "You must be logged in." };

    const scrapeResult = await scrapeProduct(url);
    if (!scrapeResult.success) return { error: scrapeResult.error };

    const productData = scrapeResult.data;
    
    // 1. Upsert the product
    const { data: product, error: upsertError } = await supabase
      .from("products")
      .upsert({
          user_id: user.id,
          url,
          name: productData.name,
          currency: productData.currency,
          image_url: productData.image_url,
          availability: productData.availability,
          last_checked_at: new Date().toISOString(),
        }, 
        { onConflict: "user_id,url" }
      )
      .select()
      .single();

    if (upsertError || !product) {
      console.error("Upsert Error:", upsertError);
      return { error: "Failed to save product to list." };
    }

    // 2. Insert into price_history
    const { error: historyError } = await supabase
      .from("price_history")
      .insert({
        product_id: product.id,
        price: productData.price,
        scraped_at: new Date().toISOString()
      });

    if (historyError) {
      console.error("History Insert Error:", historyError);
      return { error: "Product saved, but failed to record price history." };
    }

    revalidatePath("/");
    return { success: true, message: "Product and price history updated!" };

  } catch (err) {
    console.error("Critical Server Action Error:", err);
    return { error: err.message };
  }
}

export async function deleteProduct(productId) {
    try {
        const supabase = await createClient();
        const { error } = await supabase
            .from("products")
            .delete()
            .eq("id", productId);
        
        if (error) throw error;

        revalidatePath("/");
        return { success: true, message: "Product deleted successfully!" };
    }
    catch (err) {
        return { success: false, message: "Failed to delete product!" };    
    }
}

export async function getProducts() {
    try {
        const supabase = await createClient();
        
        // 1. FIX: Fetch the user FIRST
        const { data: { user } } = await supabase.auth.getUser();

        // 2. If no user, return empty array immediately
        if (!user) return [];

        const { data, error } = await supabase
            .from("products_with_latest_price")
            .select("*, current_price")
            .eq('user_id', user.id) // 3. Now we can safely use user.id
            .order("last_checked_at", { ascending: false });
        
        if (error) throw error;
        return data || [];
    }
    catch (err) {
        console.error("Get products error:", err);
        return [];
    }
}

export async function getPriceHistory(productId) {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("price_history")
            .select("*")
            .eq("product_id", productId)
            .order("scraped_at", { ascending: true });

        if (error) throw error;
        return data || [];
    }
    catch (err) {
        console.error("Get price history error:", err);
        return [];
    }
}