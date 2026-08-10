import Image from "next/image";
import FEATURES from "./const.js"
// 1. Import Orbitron for the "Robotica" look
import { Geom, Orbitron } from 'next/font/google' 
import AddProductForm from "@/components/AddProductForm";
import AuthButton from "@/components/AuthButton";
import { createClient } from "@/utils/supabase/server";
import { getProducts } from "@/app/action.js";
import ProductCard from "@/components/ProductCard.jsx";
import { ThemeToggle } from "@/components/ThemeToggle"; 

// Icons
import { 
  TrendingDown, 
  Github, 
  Linkedin, 
  Search, 
  MousePointerClick, 
  Bell, 
  ChevronDown 
} from "lucide-react";

const geom = Geom({
  subsets: ['latin'],
  weight: ['400', '700'],
})

// 2. Configure the Robotica Font
const orbitron = Orbitron({
    subsets: ['latin'],
    weight: ['400', '600', '800', '900'],
})

export default async function Home() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    const products = user ? await getProducts() : [];

    return (
        <main className="min-h-screen flex flex-col transition-colors duration-300 bg-linear-to-br from-green-50 via-white to-green-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
            
            {/* --- HEADER --- */}
            <header className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm border-b border-gray-200 dark:border-zinc-800 sticky top-0 z-10 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 flex justify-between items-center py-3">
                    
                    {/* 3. GROUPED LOGO & TEXT (Left Side) */}
                    <div className="flex items-center group cursor-pointer">
                        <div className="relative h-11 w-11 md:h-13 md:w-13 transition-transform duration-300 group-hover:rotate-22">
                            <Image
                                src={"/image.png"}
                                alt="PricePulse Logo"
                                width={100} 
                                height={100}
                                className="object-contain w-full h-full drop-shadow-md"
                                loading="eager"
                            />
                        </div>
                        
                        <div className="flex flex-col">
                            <span className={`${orbitron.className} text-lg font-black tracking-widest bg-clip-text text-transparent bg-linear-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300 drop-shadow-sm`}>
                                PricePulse
                            </span>
                        </div>
                    </div>

                    {/* Right Side */}
                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        <AuthButton user={user} />
                    </div>
                </div>
            </header>

            <section className="py-18 px-5 grow">
                <div className="max-w-7xl mx-auto text-center">
                    <h2 className="text-4xl md:text-5xl tracking-wide text-zinc-600 dark:text-zinc-100 mb-8 mt-10">
                        <span className={`${geom.className} font-bold bg-clip-text text-transparent bg-linear-to-r from-teal-400 via-green-400 to-emerald-500`}>Track </span> Prices.
                        <br />
                        <span className={`${geom.className} font-bold bg-clip-text text-transparent bg-linear-to-r from-emerald-400 via-teal-500 to-green-600`}>Save </span> Smarter.
                    </h2>

                    <p className="text-gray-600 dark:text-zinc-400 max-w-2xl mx-auto text-xl md:text-2xl leading-relaxed">
                        Monitor products across top stores, catch drops in real time & buy at the perfect moment.
                    </p>

                    <div className="mt-8">
                        <AddProductForm user={user} />
                    </div>


                    {/* --- DASHBOARD VIEW (If user has products) --- */}
                    {user && products.length > 0 && (
                        <div className="mt-16 text-left">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-zinc-100">
                                    Your Tracked Products
                                </h3>
                                <span className="text-sm text-gray-500 dark:text-zinc-400">
                                    {products.length} {products.length === 1 ? "product" : "products"} being tracked {":)"}
                                </span>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2 items-start">
                                {products.map(product => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        </div>
                    )}


                    {/* --- LANDING PAGE VIEW (If no products) --- */}
                    {products?.length === 0 && (
                        <>
                            {/* 1. Features Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-20 max-w-4xl mx-auto">
                                {FEATURES.map(({ icon: Icon, title, description }) => (
                                    <div
                                        key={title}
                                        className="group hover:scale-105 transition-transform duration-300 bg-white/90 dark:bg-zinc-900/80 p-6 rounded-xl border border-teal-100 dark:border-zinc-800 shadow-sm hover:shadow-md"
                                    >
                                        <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mx-auto mb-5 group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
                                            <Icon className="w-6 h-6 text-green-600 dark:text-green-400" />
                                        </div>
                                        <h3 className="font-semibold text-slate-700 dark:text-zinc-100 mb-3">{title}</h3>
                                        <p className="text-slate-500 dark:text-zinc-400">{description}</p>
                                    </div>
                                ))}
                            </div>


                            {/* 2. Section: How It Works */}
                            <div className="mt-32 max-w-5xl mx-auto">
                                <h3 className="text-3xl font-bold text-gray-800 dark:text-zinc-100 mb-12">How It Works</h3>
                                <div className="grid md:grid-cols-3 gap-8">
                                    {[
                                        { 
                                          icon: Search, 
                                          title: "Find Product", 
                                          desc: "Go to Amazon, Flipkart, or your favorite store & find the item you want." 
                                        },
                                        { 
                                          icon: MousePointerClick, 
                                          title: "Paste URL", 
                                          desc: "Copy the link & paste it into our search bar above to start tracking." 
                                        },
                                        { 
                                          icon: Bell, 
                                          title: "Get Notified", 
                                          desc: "We monitor prices every day. You get an email every morning 8AM if the price drops." 
                                        }
                                    ]
                                    .map((step, idx) => (
                                        <div key={idx} className="flex flex-col items-center group cursor-default">
                                            <div
                                                className="w-16 h-16 bg-white dark:bg-zinc-800 rounded-full flex items-center justify-center shadow-md border border-gray-100 dark:border-zinc-700 mb-4 text-emerald-500 dark:text-emerald-400 transition-transform duration-300 group-hover:scale-125 cursor-pointer">
                                                <step.icon size={32} />
                                            </div>
                                            <h4 className="text-xl font-semibold text-gray-700 dark:text-zinc-200 mb-2">{step.title}</h4>
                                            <p className="text-gray-500 dark:text-zinc-400 text-sm leading-relaxed max-w-xs">{step.desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>


                            {/* 3. Section: FAQ */}
                            <div className="mt-32 mb-10 max-w-3xl mx-auto text-left bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-gray-100 dark:border-zinc-800 shadow-sm">
                                <h3 className="text-2xl font-bold text-gray-800 dark:text-zinc-100 mb-6 text-center">Frequently Asked Questions</h3>
                                <div className="space-y-4">
                                   
                                    <details className="group [&_summary::-webkit-details-marker]:hidden">
                                        <summary className="flex cursor-pointer items-center justify-between gap-1.5 rounded-lg bg-gray-50 dark:bg-zinc-800/50 p-4 text-gray-900 dark:text-zinc-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors">
                                            <h2 className="font-medium">Which websites do you support?</h2>
                                            <ChevronDown className="h-5 w-5 shrink-0 transition duration-300 group-open:-rotate-180 text-gray-500" />
                                        </summary>
                                        <p className="mt-4 px-4 leading-relaxed text-gray-700 dark:text-zinc-400">
                                            Our system supports almost all types of websites, but strict scraping protections or frequent updates may cause Firecrawl to occasionally miss the exact price or product image. Otherwise, it performs reliably & works as expected.
                                        </p>
                                    </details>


                                    <details
                                        className="group [&_summary::-webkit-details-marker]:hidden"
                                    >
                                        <summary
                                            className="flex cursor-pointer items-center justify-between gap-1.5 rounded-lg bg-gray-50 dark:bg-zinc-800/50 p-4 text-gray-900 dark:text-zinc-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors">
                                            <h2 className="font-medium">How often are prices checked?</h2>
                                            <ChevronDown className="h-5 w-5 shrink-0 transition duration-300 group-open:-rotate-180 text-gray-500" />
                                        </summary>

                                        <p
                                            className="mt-4 px-4 leading-relaxed text-gray-700 dark:text-zinc-400"
                                        >
                                            Our scrapers check for price updates every morning 8:00 AM. If a flash sale occurs or a price drops significantly, you will be notified via email within minutes!
                                        </p>
                                    </details>


                                     <details
                                        className="group [&_summary::-webkit-details-marker]:hidden">
                                        <summary
                                            className="flex cursor-pointer items-center justify-between gap-1.5 rounded-lg bg-gray-50 dark:bg-zinc-800/50 p-4 text-gray-900 dark:text-zinc-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                                        >
                                            <h2 className="font-medium">Do I need to keep the tab open?</h2>
                                            <ChevronDown className="h-5 w-5 shrink-0 transition duration-300 group-open:-rotate-180 text-gray-500" />
                                        </summary>

                                        <p
                                            className="mt-4 px-4 leading-relaxed text-gray-700 dark:text-zinc-400"
                                        >
                                            No! Once you add a product, our backend handles everything in the cloud. You can close the site & just wait for the email notification.
                                        </p>
                                    </details>
                                </div>
                            </div>
                        </>
                    )}

                    {/* --- EMPTY STATE (Logged in but no products) --- */}
                    {user && products.length === 0 && (
                        <div className="max-w-2xl mx-auto mt-20">
                            <div className="bg-white dark:bg-zinc-900 rounded-xl border-2 border-dashed border-gray-300 dark:border-zinc-700 p-12">
                                <TrendingDown className="w-16 h-16 text-gray-400 dark:text-zinc-600 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-zinc-100 mb-2">No products yet.</h3>
                                <p className="text-gray-600 dark:text-zinc-400">Add a product now to monitor price changes instantly.</p>
                            </div>
                        </div>
                    )}
                </div>
            </section>


            {/* --- FOOTER --- */}
            <footer className="bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 py-8 mt-auto transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 flex flex-col items-center gap-4 text-center">
                    
                    <p className="text-gray-600 dark:text-zinc-400 font-medium">
                        Made with ❤️ by Priyanshu Jajal
                    </p>

                    <div className="flex items-center gap-6">
                        <span className="text-gray-500 dark:text-zinc-500 text-sm">
                            © 2026 PricePulse • All rights reserved.
                        </span>
                    </div>

                    <div className="flex gap-4">
                            <a 
                                href="https://github.com/PriyanshuJajal" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-gray-400 dark:text-zinc-500 hover:text-gray-900 dark:hover:text-white hover:scale-110 transition-all"
                            >
                                <Github className="w-5 h-5" />
                            </a>
                            <a 
                                href="https://www.linkedin.com/in/priyanshu-jajal-617a83324" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-gray-400 dark:text-zinc-500 hover:text-blue-500 dark:hover:text-blue-400 hover:scale-110 transition-all"
                            >
                                <Linkedin className="w-5 h-5" />
                            </a>
                        </div>
                </div>
            </footer>   
        </main>
    )
}