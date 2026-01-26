/**
 * OrderFAB - Floating Action Button to enable order mode on mobile
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@nanostores/react';
import { $isOrderMode, enableOrderMode, disableOrderMode } from '../../stores/orderModeStore';
import { $cart, $cartItemCount } from '../../stores/cartStore';
import MobileCartBar from './MobileCartBar';
import MobileCartSheet from './MobileCartSheet';

import { type FulfillmentConfig } from './FulfillmentModal';

interface OrderFABProps {
    currency: string;
    phone: string;
    restaurantName?: string;
    whatsappButtonText?: string;
    whatsappFooterText?: string;
    logoUrl?: string;
    fulfillmentConfig: FulfillmentConfig;
}

export default function OrderFAB({ currency, phone, restaurantName, whatsappButtonText, whatsappFooterText, logoUrl, fulfillmentConfig }: OrderFABProps) {
    const isOrderMode = useStore($isOrderMode);
    const items = useStore($cart);
    const itemCount = useStore($cartItemCount);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const handleFabClick = () => {
        if (isOrderMode) {
            // If already in order mode with items, open the sheet
            if (items.length > 0) {
                setIsSheetOpen(true);
            } else {
                disableOrderMode();
            }
        } else {
            enableOrderMode();
        }
    };

    return (
        <>
            {/* FAB Container - Hidden when cart has items (MobileCartBar shows instead) */}
            {items.length === 0 && (
                <div className="fixed bottom-6 right-6 z-40 lg:hidden flex items-center justify-end pointer-events-none">
                    {/* 
                  Label "Hacer Pedido" 
                  - z-index: 30 (below button's 40)
                  - Slides x: 0 (visible) to x: 50 (hidden behind button)
                  - pointer-events-auto so it can be clicked
                */}
                    <AnimatePresence>
                        {!isOrderMode && (
                            <motion.button
                                initial={{ scaleX: 0, opacity: 0 }}
                                animate={{ scaleX: 1, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 25 } }}
                                exit={{ scaleX: 0, opacity: 0, transition: { duration: 0.2 } }}
                                style={{ transformOrigin: 'right center' }}
                                onClick={handleFabClick}
                                className="
                                pointer-events-auto
                                absolute right-2 
                                z-30
                                h-10
                                pr-14 pl-4
                                flex items-center
                                bg-[var(--color-btn-mobile-bg-inactive)]
                                text-[var(--color-btn-mobile-text-inactive)]
                                rounded-lg
                                shadow-md shadow-black/20
                                font-bold text-sm tracking-normal whitespace-nowrap
                            "
                            >
                                Hacer Pedido
                            </motion.button>
                        )}
                    </AnimatePresence>

                    {/* 
                   Main Circle Button 
                   - z-index: 40 (Top)
                   - Always visible
                */}
                    <AnimatePresence mode="wait">
                        <motion.button
                            key={isOrderMode ? 'close' : 'open'}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            transition={{ duration: 0.2 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleFabClick}
                            className={`
                            pointer-events-auto
                            relative z-40
                            w-14 h-14
                            ${isOrderMode
                                    ? 'bg-[var(--color-btn-mobile-bg-active)] text-[var(--color-btn-mobile-text-active)]'
                                    : 'bg-[var(--color-btn-mobile-bg-inactive)] text-[var(--color-btn-mobile-text-inactive)]'
                                }
                            rounded-full
                            shadow-lg shadow-black/30
                            flex items-center justify-center
                        `}
                            aria-label={isOrderMode ? 'Cancelar pedido' : 'Iniciar pedido'}
                        >
                            {isOrderMode ? (
                                /* Close/Cancel Icon */
                                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : (
                                /* Shopping Bag Icon Container */
                                <div className=" rounded-full w-10 h-10 flex items-center justify-center">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                    </svg>
                                </div>
                            )}

                            {/* Item count badge (Only show on 'open' state, or handle its animation?) 
                            Ideally, if closing, it disappears with the button. 
                            If opening, it appears with the button. 
                         */}
                            {itemCount > 0 && (
                                <motion.span
                                    key={`badge-${itemCount}`}
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="
                                    absolute -top-1 -right-1
                                    bg-[var(--color-fab-badge-bg,white)]
                                    text-[var(--color-fab-badge-text,var(--color-navbar-select-border))]
                                    text-xs font-bold
                                    w-5 h-5
                                    flex items-center justify-center
                                    rounded-full
                                    shadow-sm
                                "
                                >
                                    {itemCount}
                                </motion.span>
                            )}
                        </motion.button>
                    </AnimatePresence>
                </div>
            )}

            {/* Mobile Cart Bar - Visible when cart has items */}
            {items.length > 0 && (
                <MobileCartBar
                    currency={currency}
                    onViewOrder={() => setIsSheetOpen(true)}
                />
            )}

            {/* Mobile Cart Sheet */}
            <MobileCartSheet
                isOpen={isSheetOpen}
                onClose={() => setIsSheetOpen(false)}
                currency={currency}
                phone={phone}
                restaurantName={restaurantName}
                whatsappButtonText={whatsappButtonText}
                whatsappFooterText={whatsappFooterText}
                logoUrl={logoUrl}
                fulfillmentConfig={fulfillmentConfig}
            />
        </>
    );
}
