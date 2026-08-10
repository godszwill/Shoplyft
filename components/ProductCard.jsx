"use client";
import React from 'react'
import { useState } from "react";
import { toast } from "sonner";
import { deleteProduct } from "@/app/action";
import { Card, CardHeader, CardContent, CardFooter } from "./ui/card";
import { Badge } from './ui/badge';
import { ChevronDown, ChevronUp, ExternalLink, Trash2, TrendingDown } from 'lucide-react';
import { Button } from './ui/button';
import Link from 'next/link';
import PriceChart from './PriceChart';

export default function ProductCard({ product }) {
    const [showChart , setShowChart] = useState(false);
    const [deleting , setDeleting] = useState(false);
    
    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this product?")) return;

        setDeleting(true);
        const result = await deleteProduct(product.id);

        if (result?.success) {
            toast.success(result.message);
        }   
        else {
            toast.error(result?.message || "Failed to delete product!");
        }

        setDeleting(false);
    };

    return (
        <Card className="hover:shadow-lg transition-shadow bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-800">
            <CardHeader className="pb-3">
                <div className='flex gap-4'>
                    {product.image_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-20 h-20 object-contain rounded-md border border-gray-100 dark:border-zinc-700 bg-white"
                        />
                    )}

                    <div className='flex-1 min-w-0'>
                        <h3 className='font-semibold text-gray-900 dark:text-zinc-100 line-clamp-2 mb-2'>
                            {product.name}
                        </h3>

                        <div className='flex items-baseline gap-2'>
                            <span className='text-xl font-bold text-green-600 dark:text-green-400'>
                                {product.currency} {product.current_price}
                            </span>
                        </div> 
                    </div>
                    
                </div>
            </CardHeader>

            <CardContent>
                <div className='flex flex-wrap gap-2'>
                    <Button
                        variant="outline"
                        size='sm'
                        onClick = {() => setShowChart(!showChart)}
                        className="gap-1 cursor-pointer border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-900"
                    >
                        {
                            showChart ? (
                                <>
                                    <ChevronUp className="w-5 h-5 mr-1 " />
                                    Hide Chart
                                </>
                            ) : (
                                <>
                                    <ChevronDown className="w-5 h-5 mr-1 " />    
                                    Show Chart   
                                </>
                            )
                        }
                    </Button>

                    <Button
                        variant="outline"
                        size='sm'
                        asChild
                        className="gap-1 border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-900"
                    >
                        <Link 
                            href={product.url}
                            target='_blank'
                            rel='noopener noreferrer'
                        >
                            <ExternalLink className='w-5 h-5' />
                        </Link>
                    </Button>

                    <Button
                        variant="outline"
                        size='sm'
                        onClick={handleDelete}
                        disabled={deleting}
                        className="gap-1 text-red-500 dark:text-red-400 border-gray-300 dark:border-zinc-700 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
                    >
                        <Trash2 className='w-5 h-5 ' />
                        {deleting ? "Deleting..." : "Delete"}
                    </Button>

                </div>
            </CardContent>

            {showChart && (
                <CardFooter>
                    <PriceChart
                        productId={product.id}
                        currency={product.currency}
                    />
                </CardFooter>
            )}
        </Card>
    )
}