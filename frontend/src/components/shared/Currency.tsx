'use client';

import { useState, useEffect } from 'react';

// This function now always formats to INR.
export function formatCurrency(amount: number, options?: Intl.NumberFormatOptions): string {
    const defaultOptions = { maximumFractionDigits: 0 };
    try {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            ...defaultOptions,
            ...options,
        }).format(amount);
    } catch (error) {
        // Basic fallback for INR.
        const precision = options?.maximumFractionDigits ?? 0;
        return `₹${amount.toFixed(precision)}`;
    }
}

export function Currency({ amount, className, options }: { amount: number; className?: string; options?: Intl.NumberFormatOptions }) {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const precision = options?.maximumFractionDigits ?? 0;

    // On the server, render a simple string. On the client, after mount, render the fully formatted one.
    // This avoids hydration errors where server and client render different strings initially.
    // The simple version will not have commas, while the Intl version will.
    return (
        <span className={className}>
            {isClient ? formatCurrency(amount, options) : `₹${amount.toFixed(precision)}`}
        </span>
    );
}

export function useCurrency() {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    return {
        formatCurrency: (amount: number, options?: Intl.NumberFormatOptions) => {
            const precision = options?.maximumFractionDigits ?? 0;
            // Return simple format on server/initial render, and full format on client.
            return isClient ? formatCurrency(amount, options) : `₹${amount.toFixed(precision)}`;
        },
    };
}
