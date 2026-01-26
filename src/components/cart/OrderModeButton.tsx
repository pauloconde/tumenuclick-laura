/**
 * OrderModeButton - Desktop button to toggle order mode
 */
import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@nanostores/react';
import { $isOrderMode, toggleOrderMode } from '../../stores/orderModeStore';
import { $cartItemCount } from '../../stores/cartStore';

export default function OrderModeButton() {
    const isOrderMode = useStore($isOrderMode);
    const itemCount = useStore($cartItemCount);

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => toggleOrderMode()}
            className={`
        hidden lg:flex
        items-center gap-2
        px-4 py-2
        rounded-lg
        border
        font-bold text-sm
        transition-colors duration-200
        relative
        ${isOrderMode
                    ? 'bg-[var(--color-btn-desktop-bg-active)] text-[var(--color-btn-desktop-text-active)] border-[var(--color-btn-desktop-border-active)]'
                    : 'bg-[var(--color-btn-desktop-bg-inactive)] text-[var(--color-btn-desktop-text-inactive)] border-[var(--color-btn-desktop-border-inactive)] hover:bg-[var(--color-btn-desktop-bg-hover)] hover:text-[var(--color-btn-desktop-text-hover)] hover:border-[var(--color-btn-desktop-border-hover)]'
                }
      `}
        >
            {/* Bag Icon */}
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>

            <span>
                {isOrderMode ? 'Ordenando' : 'Hacer Pedido'}
            </span>

            {/* Item count badge - positioned in top-right corner */}
            {itemCount > 0 && (
                <motion.span
                    key={itemCount}
                    initial={{ scale: 1.3 }}
                    animate={{ scale: 1 }}
                    className={`
                    absolute -top-2 -right-2
                    w-5 h-5
                    flex items-center justify-center
                    text-xs font-bold
                    rounded-full
                    ${isOrderMode
                            ? 'bg-[var(--color-ordering-btn-badge-bg,var(--color-bg-main))] text-[var(--color-ordering-btn-badge-text,var(--color-navbar-select-border))]'
                            : 'bg-[var(--color-ordering-btn-badge-bg,var(--color-navbar-select-border))] text-[var(--color-ordering-btn-badge-text,var(--color-bg-main))]'
                        }
                `}
                >
                    {itemCount}
                </motion.span>
            )}
        </motion.button>
    );
}
