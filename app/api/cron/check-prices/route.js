import { scrapeProduct } from "@/lib/firecrawl";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { sendPriceDropAlert } from "@/lib/email";

// 1. Critical Vercel Config (Keep this!)
export const maxDuration = 60; 
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
    return NextResponse.json({
        message: "Price check cron job is working! Use POST to trigger price checks."
    });
}

export async function POST(request) {
    try {
        // --- 1. Authentication ---
        const authHeader = request.headers.get("authorization");
        const cronSecret = process.env.CRON_SECRET;

        if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // --- 2. Database Connection ---
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL,
            process.env.SUPABASE_SERVICE_ROLE_KEY
        );

        const { data: products, error } = await supabase
            .from("products_with_latest_price") 
            .select("*");

        if (error) throw error;

        const results = {
            total: products.length,
            updated: 0,
            failed: 0,
            priceChanges: 0,
            alertsSent: 0
        };

        // --- 3. Processing Loop ---
        for (const product of products) {
            try {
                // A. Scrape the Product
                const productData = await scrapeProduct(product.url);
                
                if (!productData.success || !productData.data || !productData.data.price) {
                    console.error(`Scrape failed for ${product.name}: ${productData.error}`);
                    results.failed++;
                    continue; 
                }

                const scrapedData = productData.data;
                const newPrice = Number(scrapedData.price);
                
                // fallback to newPrice if current_price is null (first run)
                const oldPrice = product.current_price ? Number(product.current_price) : newPrice;

                // B. Update Product Details (Name, Image, Availability, Last Checked)
                // This runs EVERY time to ensure "Last Checked" is fresh
                const { error: updateError } = await supabase.from("products")
                    .update({
                        name: scrapedData.name || product.name,
                        image_url: scrapedData.image_url || product.image_url,
                        currency: scrapedData.currency || product.currency,
                        availability: scrapedData.availability,
                        last_checked_at: new Date().toISOString(), 
                    })
                    .eq("id", product.id);
                
                if (updateError) {
                    console.error(`DB Update Error for ${product.name}:`, updateError);
                    throw updateError;
                }

                // C. Handle Price Changes
                if (newPrice !== oldPrice) {
                    console.log(`Price change for ${product.name}: ${oldPrice} -> ${newPrice}`);
                    
                    // 1. Log to History Table
                    await supabase.from("price_history").insert({
                        product_id: product.id,
                        price: newPrice,
                        scraped_at: new Date().toISOString(),
                    });

                    results.priceChanges++;

                    // 2. Send Alert if Price DROPPED
                    if (newPrice < oldPrice) {
                        const { data: { user } } = await supabase.auth.admin.getUserById(product.user_id);

                        if (user && user.email) {
                            const emailResult = await sendPriceDropAlert(
                                user.email,
                                { 
                                    ...product, 
                                    name: scrapedData.name, 
                                    url: product.url,
                                    image_url: scrapedData.image_url || product.image_url,
                                    currency: scrapedData.currency || product.currency
                                }, 
                                oldPrice,
                                newPrice
                            );

                            if (emailResult.success) {
                                results.alertsSent++;
                            } else {
                                console.error(`Email failed for ${user.email}:`, emailResult.error);
                            }
                        }
                    }
                }
                results.updated++;
            }
            catch (innerError) {
                console.error(`Failed to process product ${product.id}:`, innerError);
                results.failed++;
            }
        }

        return NextResponse.json({
            success: true,
            results,
            message: "Price check cron job completed!"
        });
    }
    catch (error) {
        console.error("Cron Job Fatal Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });  
    }
}