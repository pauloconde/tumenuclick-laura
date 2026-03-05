/**
 * Order Mode Store - Controls whether the ordering UI is active
 * Uses Nano Stores for lightweight, framework-agnostic state
 */
import { atom } from 'nanostores';

import { $cart, $cartTotal } from './cartStore';

// Store - Always true since catalog mode is removed
export const $isOrderMode = atom<boolean>(true);

declare global {
    interface Window {
        trackOrderEvent: (eventName: string, items: any[], value?: number, transactionId?: string) => void;
    }
}

// Actions (No-op since mode is locked)
export function enableOrderMode(): void {
}

export function disableOrderMode(): void {
}

export function toggleOrderMode(): void {
}

// Reactive Analytics has been moved to src/components/analytics/AnalyticsListener.tsx
// to avoid HMR duplicate listener issues and better lifecycle management.
