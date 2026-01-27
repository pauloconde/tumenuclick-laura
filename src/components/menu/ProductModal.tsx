/**
 * ProductModal - Transactional modal for product details and extras selection
 */
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { addToCart } from '../../stores/cartStore';
import type { CartExtra } from '../../stores/cartStore';
import QuantityControl from '../cart/QuantityControl';

interface Extra {
    name: string;
    price: string;
}

interface SectionExtras {
    extras1?: Extra[];
    extras2?: Extra[];
    extras1title?: string;
    extras2title?: string;
}

interface ProductData {
    name: string;
    slug?: string;
    price: string;
    price2?: string;
    description: string;
    image: string;
    currency: string;
    bestSeller?: boolean;
    section: string;
    sectionExtras?: SectionExtras;
}

interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: ProductData | null;
    currency: string;
    bestSellerLabel?: string;
}

export default function ProductModal({
    isOpen,
    onClose,
    product,
    currency,
    bestSellerLabel = 'Favorito'
}: ProductModalProps) {
    const [selectedExtras, setSelectedExtras] = useState<CartExtra[]>([]);
    const [quantity, setQuantity] = useState(1);

    // Reset state when modal opens with new product
    useEffect(() => {
        if (isOpen && product) {
            setSelectedExtras([]);
            setQuantity(1);
        }
    }, [isOpen, product?.slug]);

    // Calculate total price
    const basePrice = product
        ? parseFloat(product.price.replace(/[^0-9.,]/g, '').replace(',', '.')) || 0
        : 0;

    const extrasTotal = selectedExtras.reduce((sum, e) => sum + e.price, 0);
    const itemTotal = (basePrice + extrasTotal) * quantity;

    // Toggle extra selection
    const toggleExtra = useCallback((extra: Extra) => {
        const price = parseFloat(extra.price.replace(/[^0-9.,]/g, '').replace(',', '.')) || 0;

        setSelectedExtras(prev => {
            const exists = prev.find(e => e.name === extra.name);
            if (exists) {
                return prev.filter(e => e.name !== extra.name);
            }
            return [...prev, { name: extra.name, price }];
        });
    }, []);

    // Check if an extra is selected
    const isExtraSelected = (name: string) => {
        return selectedExtras.some(e => e.name === name);
    };

    // Handle add to cart
    const handleAddToCart = () => {
        if (!product) return;

        addToCart(
            {
                productSlug: product.slug || product.name,
                name: product.name,
                unitPrice: basePrice,
                extras: selectedExtras,
                sectionName: product.section,
                imageUrl: product.image
            },
            quantity
        );

        onClose();
    };

    // Close on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = '';
        };
    }, [isOpen, onClose]);

    if (!product) return null;

    const hasExtras = product.sectionExtras && (
        (product.sectionExtras.extras1 && product.sectionExtras.extras1.length > 0) ||
        (product.sectionExtras.extras2 && product.sectionExtras.extras2.length > 0)
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-[60] bg-[var(--color-modal-overlay)] backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="
              fixed inset-0 z-[70]
              flex items-center justify-center
              p-4
            "
                    >
                        <div
                            className="
                relative w-full max-w-lg 
                bg-[var(--color-product-modal-bg)] 
                rounded-2xl shadow-2xl 
                flex flex-col 
                max-h-[90vh] 
                overflow-hidden
              "
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="
                  absolute top-4 right-4 z-10
                  w-10 h-10
                  bg-[var(--color-modal-close-bg)]
                  hover:bg-[var(--color-modal-close-hover)]
                  rounded-full
                  flex items-center justify-center
                  text-[var(--color-modal-close-icon)]
                  transition-colors
                "
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>

                            {/* Image */}
                            <div className="w-full relative flex-shrink-0">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-full h-48 sm:h-64 object-cover"
                                    decoding="async"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-modal-gradient-from)] to-transparent" />

                                {/* Title overlay on image */}
                                <div className="absolute bottom-4 left-4 right-4">
                                    <h3 className="text-2xl font-bold text-white drop-shadow-lg">
                                        {product.name}
                                    </h3>
                                    {product.bestSeller && (
                                        <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-[var(--color-modal-price-bg)] text-[var(--color-modal-price-text)] text-sm font-bold rounded-full">
                                            ⭐ {bestSellerLabel}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 sm:space-y-4">
                                {/* Price */}
                                <div className="flex flex-wrap gap-2">
                                    <span className="px-4 py-2 bg-[var(--color-modal-price-bg)] text-[var(--color-modal-price-text)] font-bold rounded-full">
                                        {currency}{product.price}
                                    </span>
                                    {product.price2 && (
                                        <span className="px-4 py-2 bg-[var(--color-modal-price-bg)] text-[var(--color-modal-price-text)] font-bold rounded-full">
                                            {currency}{product.price2}
                                        </span>
                                    )}
                                </div>

                                {/* Description */}
                                <p className="text-[var(--color-modal-description,var(--color-text-subtitle))] leading-relaxed whitespace-pre-line">
                                    {product.description}
                                </p>

                                {/* Extras Selection */}
                                {hasExtras && (
                                    <div className="space-y-4 pt-4 border-t border-white/10">
                                        {/* Extras Group 1 */}
                                        {product.sectionExtras?.extras1 && product.sectionExtras.extras1.length > 0 && (
                                            <div>
                                                <h4 className="font-bold text-[var(--color-text-subtitle)] mb-3">
                                                    {product.sectionExtras.extras1title || 'Extras'}
                                                </h4>
                                                <div className="grid grid-cols-2 gap-2">
                                                    {product.sectionExtras.extras1.map((extra, idx) => (
                                                        <button
                                                            key={idx}
                                                            onClick={() => toggleExtra(extra)}
                                                            className={`
                                flex justify-between items-center gap-2
                                p-3 rounded-lg
                                border-2 transition-all
                                ${isExtraSelected(extra.name)
                                                                    ? 'border-[var(--color-product-extra-selected)] bg-[var(--color-product-extra-selected)]'
                                                                    : 'border-[var(--color-product-extra-bg)] bg-[var(--color-product-extra-bg)] hover:brightness-110'
                                                                }
                              `}
                                                        >
                                                            <span className={`text-sm text-left flex-1 ${isExtraSelected(extra.name) ? 'text-white' : 'text-[var(--color-product-extra-text)]'}`}>
                                                                {extra.name}
                                                            </span>
                                                            <div className={`flex items-center gap-1 text-sm font-bold shrink-0 ${isExtraSelected(extra.name) ? 'text-white' : 'text-[var(--color-product-extra-text)]'}`}>
                                                                {isExtraSelected(extra.name) ? (
                                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                ) : (
                                                                    <span>+</span>
                                                                )}
                                                                <span>{currency}{extra.price}</span>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Extras Group 2 */}
                                        {product.sectionExtras?.extras2 && product.sectionExtras.extras2.length > 0 && (
                                            <div>
                                                <h4 className="font-bold text-[var(--color-text-title)] mb-3">
                                                    {product.sectionExtras.extras2title || 'Más opciones'}
                                                </h4>
                                                <div className="grid grid-cols-2 gap-2">
                                                    {product.sectionExtras.extras2.map((extra, idx) => (
                                                        <button
                                                            key={idx}
                                                            onClick={() => toggleExtra(extra)}
                                                            className={`
                                flex justify-between items-center gap-2
                                p-3 rounded-lg
                                border-2 transition-all
                                ${isExtraSelected(extra.name)
                                                                    ? 'border-[var(--color-product-extra-selected)] bg-[var(--color-product-extra-selected)]'
                                                                    : 'border-[var(--color-product-extra-bg)] bg-[var(--color-product-extra-bg)] hover:brightness-110'
                                                                }
                              `}
                                                        >
                                                            <span className={`text-sm text-left flex-1 ${isExtraSelected(extra.name) ? 'text-white' : 'text-[var(--color-product-extra-text)]'}`}>
                                                                {extra.name}
                                                            </span>
                                                            <div className={`flex items-center gap-1 text-sm font-bold shrink-0 ${isExtraSelected(extra.name) ? 'text-white' : 'text-[var(--color-product-extra-text)]'}`}>
                                                                {isExtraSelected(extra.name) ? (
                                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                ) : (
                                                                    <span>+</span>
                                                                )}
                                                                <span>{currency}{extra.price}</span>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Sticky Footer */}
                            <div className="
                flex-shrink-0
                p-3 sm:p-4
                border-t border-white/10
                bg-[var(--color-product-modal-bg)]
                flex items-center justify-between gap-3 sm:gap-4
              ">
                                {/* Quantity Control - Hide if extras present (always 1) */}
                                {!hasExtras && (
                                    <div className="bg-white backdrop-blur-sm rounded-full px-1 py-1 shadow-sm">
                                        <QuantityControl
                                            quantity={quantity}
                                            onIncrement={() => setQuantity(q => q + 1)}
                                            onDecrement={() => setQuantity(q => Math.max(1, q - 1))}
                                            showZero
                                            numberClassName="!text-[var(--color-navbar-select-border)]"
                                        />
                                    </div>
                                )}

                                {/* Add to Order Button */}
                                <motion.button
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleAddToCart}
                                    className="
                    flex-1
                    py-4 px-6
                    bg-[var(--color-product-modal-btn-bg)]
                    text-[var(--color-product-modal-btn-text)]
                    font-bold text-lg
                    rounded-xl
                    shadow-lg
                    border border-white
                    flex items-center justify-center gap-2
                  "
                                >
                                    <span>Agregar</span>
                                    <span>•</span>
                                    <span>{currency}{itemTotal.toFixed(2)}</span>
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
