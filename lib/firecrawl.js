import Firecrawl from "@mendable/firecrawl-js";

const firecrawl = new Firecrawl({
  apiKey: process.env.FIRECRAWL_API_KEY,
});

export async function scrapeProduct(rawUrl) {
  try {
    const url = cleanUrl(rawUrl);
    const targetCountry = detectCountryFromUrl(url);
    console.log(`🌍 Target URL: ${url} | Detected Country: ${targetCountry}`);

    const isHeavySite = url.includes("ajio.com") || url.includes("myntra.com");
    
    const result = await firecrawl.scrape(url, {
      formats: [
        {
          type: "json",
          // UPDATED PROMPT WITH "LOWEST PRICE" RULE
          prompt: `Extract the main product details.
              
              1. "name": The exact Product Title.
                 - IGNORE: "Main Buying Details", "Product Details", "Redirecting".
                 - RULE: If the page title is generic, look for the boldest text next to the image.

              2. "price": The CURRENT SELLING price.
                 - CRITICAL RULE: If multiple prices are shown (e.g. MRP 2999 and Deal 699), YOU MUST SELECT THE LOWEST NUMBER.
                 - AJIO SPECIFIC: The real price is usually inside the class "prod-sp". The higher price is "prod-cp" (Ignore it).
                 - FORMAT: Return the number only (e.g. "699").
                 - IGNORE: "M.R.P.", "List Price", "Save", "EMI".

              3. "meta_image": (CRITICAL PRIORITY)
                 - EXTRACT STRICTLY from the HTML tag <meta property="og:image" content="...">.
                 - Return the value of the 'content' attribute. 

              4. "visual_image": (FALLBACK)
                 - Only if meta_image is missing, find the largest image on the page.
                 - STRICT PROHIBITION: Do NOT select images from "Complete the Look", "Footer", or icons.

              5. "currency": The 3-letter currency code (e.g. INR, USD).
              
              6. "availability": Boolean.`,
          
          schema: {
            type: "object",
            properties: {
              name: { type: "string" },
              price: { type: "string" },
              currency: { type: "string" },
              meta_image: { type: "string" },
              visual_image: { type: "string" },
              availability: { type: "boolean" },
            },
            required: ["name", "price"],
          },
        },
      ],

      location: {
        country: targetCountry,
      },
      
      // Keep waitFor at 5000 for stability on Ajio
      waitFor: isHeavySite ? 5000 : 0, 
    });

    if (!result || result.success === false) {
      console.error(`Firecrawl fatal error for ${url}:`, result.error);
      return { success: false, error: result.error || "Firecrawl failed to load page." };
    }

    const data = result.json || result.data;

    // Validation
    if (!data || !data.name || data.name.includes("Buying Details") || data.price == null) {
      return { success: false, error: `AI extraction failed. Name found: "${data?.name}"` };
    }

    // --- Price Cleaning ---
    let cleanPrice = 0;
    if (typeof data.price === "number") {
        cleanPrice = data.price;
    }
    else if (typeof data.price === "string") {
        const numericString = data.price.replace(/[^\d.]/g, "");
        cleanPrice = parseFloat(numericString);
    }

    if (isNaN(cleanPrice) || cleanPrice <= 0) {
      return { success: false, error: `Invalid price: ${data.price}` };
    }

    let currency = data.currency?.toUpperCase();
    if (!currency || currency.length !== 3) {
      if (targetCountry === "IN") currency = "INR";
      else currency = "USD";
    }

    // --- Image Selection Logic ---
    let finalImageUrl = data.meta_image || data.visual_image;
    
    if (finalImageUrl) {
      try {
        finalImageUrl = new URL(finalImageUrl, url).href;
      }
      catch (e) { finalImageUrl = null; }
    }

    return {
      success: true,
      data: {
        name: data.name.trim(),
        price: cleanPrice,
        currency,
        image_url: finalImageUrl,
        availability: data.availability,
        url,
      },
    };

  }
  catch (err) {
    return { success: false, error: err.message };
  }
}

function detectCountryFromUrl(url) {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    const pathname = urlObj.pathname.toLowerCase();

    if (hostname.includes("ajio") || 
        hostname.includes("myntra") || 
        hostname.includes("flipkart") || 
        hostname.includes("tatacliq")) {
      return "IN";
    }

    if (hostname.endsWith(".in")) return "IN";
    if (hostname.endsWith(".co.uk") || hostname.endsWith(".uk")) return "GB";
    if (pathname.startsWith("/in/")) return "IN";

    return "US";
  } catch (error) {
    return "US";
  }
}

function cleanUrl(url) {
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname.includes('amazon')) {
      const asinMatch = url.match(/(?:dp|gp\/product)\/([A-Z0-9]{10})/);
      if (asinMatch && asinMatch[1]) {
        return `https://${urlObj.hostname}/dp/${asinMatch[1]}`;
      }
    }
    if (urlObj.hostname.includes('ajio') || urlObj.hostname.includes('myntra')) {
        return `${urlObj.origin}${urlObj.pathname}`;
    }
    return `${urlObj.origin}${urlObj.pathname}`; 
  } catch (e) {
    return url;
  }
}