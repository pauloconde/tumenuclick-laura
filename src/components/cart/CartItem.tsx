/**
 * CartItem - Individual item display in the cart
 */
import React from 'react';
import { motion } from 'framer-motion';
import type { CartItem as CartItemType } from '../../stores/cartStore';
import { calculateItemSubtotal, incrementQuantity, decrementQuantity, removeFromCart } from '../../stores/cartStore';
import QuantityControl from './QuantityControl';
import { formatProductTitle } from '../../lib/stringUtils';

interface CartItemProps {
    item: CartItemType;
    currency: string;
}

export default function CartItem({ item, currency }: CartItemProps) {
    const subtotal = calculateItemSubtotal(item);
    const formattedName = formatProductTitle(item.name);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="flex gap-3 p-3 bg-[var(--color-menu-item-bg)] rounded-xl"
        >
            {/* Image */}
            {item.imageUrl && (
                <img
                    src={item.imageUrl}
                    alt={formattedName}
                    className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                    loading="lazy"
                    decoding="async"
                />
            )}

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                    <h4 className="font-bold text-[var(--color-text-title)] truncate">
                        {formattedName}
                    </h4>
                    <button
                        onClick={() => removeFromCart(item.uniqueId)}
                        className="text-red-400 hover:text-red-300 p-1 -m-1"
                        aria-label="Eliminar del carrito"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Extras */}
                {item.extras.length > 0 && (
                    <ul className="text-xs text-[var(--color-text-subtitle)] opacity-70 mt-1">
                        {item.extras.map((extra, idx) => (
                            <li key={idx}>+ {extra.name}</li>
                        ))}
                    </ul>
                )}

                {/* Price & Quantity */}
                <div className="flex justify-between items-center mt-2">
                    <QuantityControl
                        quantity={item.quantity}
                        onIncrement={() => incrementQuantity(item.uniqueId)}
                        onDecrement={() => decrementQuantity(item.uniqueId)}
                        size="sm"
                        showZero
                    />
                    <span className="font-bold text-[var(--color-cart-item-price)]">
                        {currency}{subtotal.toFixed(2)}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}
