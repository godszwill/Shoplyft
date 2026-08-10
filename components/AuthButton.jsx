"use client";

import { useState } from "react";
import React from 'react'
import { Button } from "@/components/ui/button";
import { LogIn, LogOut } from "lucide-react";
import AuthModal from "./AuthModal";
import { signOut } from "@/app/action";

const AuthButton = ({ user }) => {
    const [showAuthModal, setShowAuthModal] = useState(false);

    if (user) { 
        return (
            <form action={signOut}>
                <Button
                    variant="ghost"
                    size="lg"
                    type="submit"
                    className="cursor-pointer bg-green-400 hover:bg-linear-to-bl from-teal-400 via-green-500 to-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white gap-2"
                >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                </Button>
            </form>
        );
    }

    return (
        <>
            <Button
                onClick={() => setShowAuthModal(true)}
                variant="default"
                size="lg"
                className="cursor-pointer bg-green-400 hover:bg-linear-to-bl from-teal-400 via-green-500 to-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 gap-2 text-white"
            >
                <LogIn className="w-5 h-5" />
                Sign In
            </Button>

            <AuthModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
            />
        </>
    )
}

export default AuthButton