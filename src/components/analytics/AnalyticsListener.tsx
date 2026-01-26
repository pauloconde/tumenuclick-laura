import { useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { $cart, $cartTotal } from '../../stores/cartStore';
import { $isOrderMode } from '../../stores/orderModeStore';

export default function AnalyticsListener() {
    const items = useStore($cart);
    const isOrderMode = useStore($isOrderMode);
    const total = useStore($cartTotal);

    useEffect(() => {
        // Flag to track if we've fired for the current session state
        // We use a ref concept here but since we want to persist across renders 
        // until logic resets it, local var in useEffect closure + deps is tricky.
        // Actually, we can just use a module-level variable or a ref, BUT
        // simplest is to implement the same logic cleanly inside the effect.
    }, []);

    // We need a robust way to track "Fire Once per Session" without using module constants that leak.
    // Let's use a standard useEffect that runs when dependencies change.

    useEffect(() => {
        // Guard: Analytics must be ready
        if (typeof window === 'undefined' || !window.trackOrderEvent) return;

        const hasItems = items.length > 0;

        // Storage key to track session state for this specific event to avoid duplicates
        // We use sessionStorage to persist "checkout_began" state until cart is cleared
        const SESSION_KEY = 'ga4_checkout_began';
        const hasFired = sessionStorage.getItem(SESSION_KEY) === 'true';

        // Reset if cart is empty
        if (!hasItems) {
            if (hasFired) sessionStorage.removeItem(SESSION_KEY);
            return;
        }

        // Fire begin_checkout
        if (isOrderMode && hasItems && !hasFired) {
            window.trackOrderEvent('begin_checkout', [...items], total);
            sessionStorage.setItem(SESSION_KEY, 'true');
        }

    }, [items.length, isOrderMode, total]); // Dep array controls when this check runs

    return null; // Headless component
}
