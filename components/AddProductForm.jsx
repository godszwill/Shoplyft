"use client";

import { useState } from "react";
import React from 'react'
import { Input } from './ui/input'
import { Button } from "./ui/button";
import { Loader2 } from "lucide-react";
import AuthModal from "./AuthModal";
import { addProduct } from "@/app/action";
import { toast } from "sonner";

const AddProductForm = ({ user }) => {
    const [url , setUrl] = useState("");
    const [loading , setLoading] = useState(false);
    const [showAuthModal , setShowAuthModal] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!user) {
            setShowAuthModal(true);
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append("url" , url);

        const result = await addProduct(formData);

        if (result.error) {
            toast.error(result.error);
        }
        else {
            toast.success(result.message || "Product added successfully!");
            setUrl("");
        }

        setLoading(false);
    };

    return (
        <>
            <form onSubmit={handleSubmit} className="w-full mt-8 max-w-2xl mx-auto">
                <div className='flex flex-col sm:flex-row gap-2'>
                    <Input
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder={user ? "Enter product URL to track..." : "Sign in to add products..."}
                        className="h-12 bg-white dark:bg-zinc-800 border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500"
                        required
                        disabled={loading}
                    />

                    <Button
                        className="cursor-pointer font-extrabold text-white bg-emerald-500 hover:bg-linear-to-tl from-emerald-400 via-teal-600 to-green-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 h-10 sm:h-12 gap-2"
                        disabled={loading}
                        type="submit"
                        size="lg"
                    >
                    
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                                Adding...
                            </>
                        ) : (
                            "Track Price..."
                        )}
                    </Button>
                </div>
            </form>


            <AuthModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
            />
        </>
    )
}

export default AddProductForm