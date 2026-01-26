/**
 * Order Mode Store - Controls whether the ordering UI is active
 * Uses Nano Stores for lightweight, framework-agnostic state
 */
import { atom, computed } from 'nanostores';

import { $cart, $cartTotal } from './cartStore';

// Store - Initialize based on cart state
const initialCartItems = typeof window !== 'undefined' ? $cart.get() : [];
export const $isOrderMode = atom<boolean>(initialCartItems.length > 0);

// Subscribe to cart changes - auto-enable order mode when items are added
let hasAutoEnabled = initialCartItems.length > 0;
$cart.subscribe((items) => {
    // Auto-enable order mode when first item is added (only once per session)
    if (items.length > 0 && !hasAutoEnabled && !$isOrderMode.get()) {
        hasAutoEnabled = true;
        $isOrderMode.set(true);
    }
});

declare global {
    interface Window {
        trackOrderEvent: (eventName: string, items: any[], value?: number, transactionId?: string) => void;
    }
}

// Actions
export function enableOrderMode(): void {
    $isOrderMode.set(true);
}

export function disableOrderMode(): void {
    $isOrderMode.set(false);
}

export function toggleOrderMode(): void {
    $isOrderMode.set(!$isOrderMode.get());
}

// Reactive Analytics has been moved to src/components/analytics/AnalyticsListener.tsx
// to avoid HMR duplicate listener issues and better lifecycle management.
