/**
 * ProductOrderModal - Transactional modal for product details and extras selection (Order Mode)
 */
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { addToCart } from '../../stores/cartStore';
import type { CartExtra } from '../../stores/cartStore';
import QuantityControl from '../cart/QuantityControl';
import { formatProductTitle } from '../../lib/stringUtils';
import { ServingsBadge } from './icons/ServingsIcon';
interface Extra {
    name: string;
    price: string;
}

interface OptionItem {
    name: string;
    price: string;
    isDefault?: boolean;
}

interface OptionGroup {
    title: string;
    showTitle?: boolean;
    options: OptionItem[];
}

interface SectionExtras {
    extras1?: Extra[];
    extras2?: Extra[];
    extras1title?: string;
    extras2title?: string;
    options1?: OptionItem[];
    options2?: OptionItem[];
    options1title?: string;
    options2title?: string;
}

interface ProductData {
    name: string;
    slug?: string;
    price: string;
    price2?: string;
    description: string;
    image: string;
    placeholderImage?: string;
    currency: string;
    bestSeller?: boolean;
    isNew?: boolean;
    servings?: number;
    section: string;
    sectionExtras?: SectionExtras;
    optionGroups?: OptionGroup[];
    extras?: Extra[];
    extrasTitleSingular?: string;
    extrasTitlePlural?: string;
    extrasMin?: number;
    extrasIncluded?: number;
    extrasMax?: number;
}

interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: ProductData | null;
    currency: string;
    bestSellerLabel?: string;
    newLabel?: string;
}

export default function ProductOrderModal({
    isOpen,
    onClose,
    product,
    currency,
    bestSellerLabel = 'Favorito',
    newLabel = 'Nuevo'
}: ProductModalProps) {
    // State for product-specific selected extras
    const [selectedProductExtras, setSelectedProductExtras] = useState<CartExtra[]>([]);

    // Legacy section extras
    const [selectedExtras, setSelectedExtras] = useState<CartExtra[]>([]);

    const [selectedOptions, setSelectedOptions] = useState<Record<string, CartExtra>>({});
    const [quantity, setQuantity] = useState(1);

    // Initial State Setup
    useEffect(() => {
        if (isOpen && product) {
            setSelectedExtras([]);
            setSelectedProductExtras([]); // Reset product extras
            setQuantity(1);

            // Initialize default options
            const initialOptions: Record<string, CartExtra> = {};

            // Helper to set default option for a group
            const setDefault = (groupTitle: string, options: OptionItem[]) => {
                if (!options || options.length === 0) return;

                // Find default or use first item
                let defaultOption = options.find(o => o.isDefault);
                if (!defaultOption && options.length > 0) {
                    defaultOption = options[0];
                }

                if (defaultOption) {
                    const price = parseFloat(defaultOption.price?.replace(/[^0-9.,-]/g, '').replace(',', '.') || '0');
                    initialOptions[groupTitle] = {
                        name: defaultOption.name,
                        price: price
                    };
                }
            };

            // Process all sources of options
            if (product.sectionExtras?.options1) {
                setDefault(product.sectionExtras.options1title || 'Opciones', product.sectionExtras.options1);
            }
            if (product.sectionExtras?.options2) {
                setDefault(product.sectionExtras.options2title || 'Más Opciones', product.sectionExtras.options2);
            }
            if (product.optionGroups) {
                product.optionGroups.forEach(group => {
                    setDefault(group.title, group.options);
                });
            }

            setSelectedOptions(initialOptions);
        }
    }, [isOpen, product?.slug]);

    // Calculate total price
    const basePrice = product
        ? parseFloat(product.price.replace(/[^0-9.,]/g, '').replace(',', '.')) || 0
        : 0;

    const extrasTotal = selectedExtras.reduce((sum, e) => sum + e.price, 0);

    // Calculate product extras likely free items logic
    // We assume selectedProductExtras preserves insertion order (which it does with simple append)
    // The first N items are free (where N = extrasIncluded)
    // Note: If user unselects the 1st item, the 2nd becomes 1st?
    // Arrays in state: removing an item shifts indices. So yes.
    const productExtrasIncludedCount = product?.extrasIncluded || 0;

    const productExtrasTotal = selectedProductExtras.reduce((sum, e, idx) => {
        if (idx < productExtrasIncludedCount) return sum; // Free
        return sum + e.price;
    }, 0);

    const optionsTotal = Object.values(selectedOptions).reduce((sum, o) => sum + o.price, 0);
    const itemTotal = (basePrice + extrasTotal + productExtrasTotal + optionsTotal) * quantity;

    // Toggle extra selection (Multiple) - Legacy Section Extras
    const toggleExtra = useCallback((extra: Extra) => {
        // Allow negative numbers by including '-' in the regex
        const price = parseFloat(extra.price.replace(/[^0-9.,-]/g, '').replace(',', '.')) || 0;

        setSelectedExtras(prev => {
            const exists = prev.find(e => e.name === extra.name);
            if (exists) {
                return prev.filter(e => e.name !== extra.name);
            }
            return [...prev, { name: extra.name, price }];
        });
    }, []);

    // Toggle Product Specific Extra
    const toggleProductExtra = useCallback((extra: Extra) => {
        const price = parseFloat(extra.price?.toString().replace(/[^0-9.,-]/g, '').replace(',', '.') || '0');
        const max = product?.extrasMax || 0;

        setSelectedProductExtras(prev => {
            const exists = prev.find(e => e.name === extra.name);
            if (exists) {
                // Remove
                return prev.filter(e => e.name !== extra.name);
            } else {
                // Add (check limit)
                if (max > 0 && prev.length >= max) return prev;
                return [...prev, { name: extra.name, price }];
            }
        });
    }, [product]);

    // Select option (Single per group)
    const selectOption = useCallback((groupTitle: string, option: OptionItem) => {
        // Allow negative numbers by including '-' in the regex
        const price = parseFloat(option.price?.replace(/[^0-9.,-]/g, '').replace(',', '.') || '0');

        setSelectedOptions(prev => ({
            ...prev,
            [groupTitle]: {
                name: option.name,
                price: price
            }
        }));
    }, []);

    const isExtraSelected = (name: string) => {
        return selectedExtras.some(e => e.name === name);
    };

    const isProductExtraSelected = (name: string) => {
        return selectedProductExtras.some(e => e.name === name);
    };

    const isOptionSelected = (groupTitle: string, optionName: string) => {
        return selectedOptions[groupTitle]?.name === optionName;
    };

    // Helper to render price with sign
    const renderPriceDiff = (priceStr: string) => {
        if (!priceStr) return null;
        const price = parseFloat(priceStr.replace(/[^0-9.,-]/g, '').replace(',', '.')) || 0;
        if (price === 0) return null;

        const sign = price > 0 ? '+' : '-';
        return `${sign}${currency}${Math.abs(price).toFixed(2)}`;
    };

    // Handle add to cart
    const handleAddToCart = () => {
        if (!product) return;

        // Validate min selection for product extras
        if (product.extrasMin && product.extrasMin > 0) {
            if (selectedProductExtras.length < product.extrasMin) {
                alert(`Debes seleccionar al menos ${product.extrasMin} extra${product.extrasMin > 1 ? 's' : ''}`);
                return;
            }
        }

        // Combine extras and selected options into a single list for the cart
        // We need to mark which product extras were free? Or just pass value 0 price?
        // CartExtra has { name, price }. The cart store likely just sums prices.
        // So we should pass the effective price for product extras.

        const effectiveProductExtras = selectedProductExtras.map((e, idx) => {
            if (idx < productExtrasIncludedCount) {
                return { ...e, price: 0, name: `${e.name} (Incluido)` };
            }
            return e;
        });

        const allExtras = [
            ...selectedExtras,
            ...effectiveProductExtras,
            ...Object.values(selectedOptions)
        ];

        addToCart(
            {
                productSlug: product.slug || product.name,
                name: product.name,
                unitPrice: basePrice,
                extras: allExtras,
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

    const hasProductExtras = product.extras && product.extras.length > 0;

    // Logic for hiding prices if quota not met
    const productExtrasIncluded = product.extrasIncluded || 0;

    const productExtrasMax = product.extrasMax || 0;
    const isProductExtrasMaxReached = productExtrasMax > 0 && selectedProductExtras.length >= productExtrasMax;

    // Collect all option groups for rendering
    const allOptionGroups: OptionGroup[] = [];
    if (product.sectionExtras?.options1?.length) {
        allOptionGroups.push({
            title: product.sectionExtras.options1title || 'Opciones',
            options: product.sectionExtras.options1
        });
    }
    if (product.sectionExtras?.options2?.length) {
        allOptionGroups.push({
            title: product.sectionExtras.options2title || 'Más Opciones',
            options: product.sectionExtras.options2
        });
    }
    if (product.optionGroups) {
        allOptionGroups.push(...product.optionGroups);
    }

    const hasOptions = allOptionGroups.length > 0;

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
                        onClick={onClose}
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
                            <div className="w-full relative flex-shrink-0 bg-gray-900">
                                {/* Placeholder (Low Res) */}
                                {product.placeholderImage && (
                                    <img
                                        src={product.placeholderImage}
                                        alt={product.name}
                                        className="absolute inset-0 w-full h-48 sm:h-64 object-cover blur-sm scale-105"
                                        aria-hidden="true"
                                    />
                                )}

                                {/* Main Image (High Res) */}
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className={`
                                        relative w-full h-48 sm:h-64 object-cover transition-opacity duration-500
                                        ${product.placeholderImage ? 'opacity-0' : 'opacity-100'}
                                    `}
                                    onLoad={(e) => {
                                        e.currentTarget.classList.remove('opacity-0');
                                        e.currentTarget.classList.add('opacity-100');
                                    }}
                                    decoding="async"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-modal-gradient-from)] to-transparent" />

                                {/* Title overlay on image */}
                                <div className="absolute bottom-4 left-4 right-4">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3
                                            className="text-2xl font-bold text-white drop-shadow-lg"
                                            style={{
                                                fontFamily: 'var(--font-product-title-family, inherit)',
                                                fontStyle: 'var(--font-product-title-style, normal)',
                                                fontWeight: 'var(--font-product-title-weight, bold)',
                                                // fontSize: 'var(--font-product-title-size, 1.5rem)' // Keep 2xl (1.5rem) or override? Let's use the variable if it exists but fallback to class
                                                lineHeight: 'var(--font-product-title-line-height, 1.2)'
                                            }}
                                        >
                                            {product.name}
                                        </h3>
                                        {product.bestSeller && (
                                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-[var(--color-modal-price-bg)] text-[var(--color-modal-price-text)] text-sm font-bold rounded-full">
                                                ⭐ {bestSellerLabel}
                                            </span>
                                        )}
                                        {product.isNew && (
                                            <span className="inline-flex items-center px-3 py-1 bg-[var(--color-new-badge-bg)] text-[var(--color-new-badge-text)] text-sm font-bold rounded-full uppercase tracking-wide">
                                                {newLabel}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-[var(--color-product-modal-text)]">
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

                                {/* Servings badge */}
                                {product.servings && product.servings >= 2 && (
                                    <div>
                                        <ServingsBadge servings={product.servings} />
                                    </div>
                                )}

                                {/* Description */}
                                <p className="leading-relaxed whitespace-pre-line opacity-90">
                                    {product.description}
                                </p>

                                {/* Options Selection (Single Select) */}
                                {hasOptions && (
                                    <div className={`
                                        grid gap-6 
                                        ${allOptionGroups.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}
                                     `}>
                                        {allOptionGroups.map((group, groupIdx) => (
                                            <div key={groupIdx} className="flex flex-col h-full">
                                                {group.showTitle !== false && (
                                                    <h4 className="font-bold text-[var(--color-product-extra-text)] mb-3 sticky top-0 bg-[var(--color-product-modal-bg)] z-10 pb-1">
                                                        {group.title}
                                                    </h4>
                                                )}
                                                <div className="space-y-2">
                                                    {group.options.map((option, optIdx) => (
                                                        <button
                                                            key={optIdx}
                                                            onClick={() => selectOption(group.title, option)}
                                                            className={`
                                                                w-full flex justify-between items-center gap-2
                                                                p-3 rounded-lg border-2 transition-all text-left
                                                                ${isOptionSelected(group.title, option.name)
                                                                    ? 'border-[var(--color-product-extra-selected)] bg-[var(--color-product-extra-selected)]'
                                                                    : 'border-[var(--color-product-extra-bg)] bg-[var(--color-product-extra-bg)] hover:brightness-110'
                                                                }
                                                            `}
                                                        >
                                                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                                                <div className={`
                                                                    w-4 h-4 rounded-full border flex items-center justify-center shrink-0
                                                                    ${isOptionSelected(group.title, option.name)
                                                                        ? 'border-white'
                                                                        : 'border-[var(--color-product-extra-text)] opacity-50'
                                                                    }
                                                                `}>
                                                                    {isOptionSelected(group.title, option.name) && (
                                                                        <div className="w-2 h-2 rounded-full bg-white" />
                                                                    )}
                                                                </div>
                                                                <span className={`text-sm truncate ${isOptionSelected(group.title, option.name) ? 'text-white' : 'text-[var(--color-product-extra-text)]'}`}>
                                                                    {option.name}
                                                                </span>
                                                            </div>
                                                            {option.price && (
                                                                <span className={`text-sm font-bold shrink-0 ${isOptionSelected(group.title, option.name) ? 'text-white' : 'text-[var(--color-product-extra-text)]'}`}>
                                                                    {renderPriceDiff(option.price)}
                                                                </span>
                                                            )}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* PRODUCT EXTRAS (New Field) */}
                                {hasProductExtras && product.extras && (
                                    <div className="space-y-6 pt-4 border-t border-white/10">
                                        <div>
                                            <h4 className="font-bold text-[var(--color-text-subtitle)] mb-1">
                                                {product.extrasTitlePlural || 'Extras'}
                                            </h4>
                                            {(product.extrasMax || 0) > 0 && (
                                                <p className="text-sm text-[var(--color-text-subtitle)] opacity-70 mb-2">
                                                    Máximo {product.extrasMax} {product.extrasTitlePlural?.toLowerCase() || 'extras'} &nbsp;
                                                    {(product.extrasIncluded || 0) > 0 && (
                                                        <span>· {product.extrasIncluded} incluidos en el precio
                                                        </span>
                                                    )}
                                                </p>
                                            )}


                                            <div className="grid grid-cols-2 gap-2">
                                                {product.extras.map((extra, idx) => {
                                                    const isSelected = isProductExtraSelected(extra.name);
                                                    const isDisabled = !isSelected && isProductExtrasMaxReached;

                                                    // Determine if this extra is (or would be) free
                                                    const selectedIndex = selectedProductExtras.findIndex(e => e.name === extra.name);
                                                    const includedCount = product.extrasIncluded || 0;
                                                    const isFree = isSelected
                                                        ? selectedIndex < includedCount
                                                        : selectedProductExtras.length < includedCount;

                                                    return (
                                                        <button
                                                            key={idx}
                                                            onClick={() => toggleProductExtra(extra)}
                                                            disabled={isDisabled}
                                                            className={`
                                                            flex justify-between items-center gap-2
                                                            p-3 rounded-lg
                                                            border-2 transition-all
                                                            ${isSelected
                                                                    ? 'border-[var(--color-product-extra-selected)] bg-[var(--color-product-extra-selected)]'
                                                                    : 'border-[var(--color-product-extra-bg)] bg-[var(--color-product-extra-bg)] hover:brightness-110'
                                                                }
                                                            ${isDisabled ? 'opacity-50 cursor-not-allowed grayscale' : ''}
                                                        `}
                                                        >
                                                            <span className={`text-sm text-left flex-1 ${isSelected ? 'text-white' : 'text-[var(--color-product-extra-text)]'}`}>
                                                                {extra.name}
                                                            </span>
                                                            <div className={`flex items-center gap-1 text-sm font-bold shrink-0 ${isSelected ? 'text-white' : 'text-[var(--color-product-extra-text)]'}`}>
                                                                {isSelected ? (
                                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                ) : (
                                                                    <span>+</span>
                                                                )}
                                                                {!isFree ? (
                                                                    <span>{currency}{extra.price}</span>
                                                                ) : (
                                                                    null
                                                                )}
                                                            </div>
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Extras Selection (Multi Select) - Legacy Section Extras */}
                                {hasExtras && (
                                    <div className="space-y-6 pt-4 border-t border-white/10">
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
                                                                {(parseFloat(extra.price.replace(/[^0-9.,-]/g, '').replace(',', '.')) || 0) > 0 && (
                                                                    <span>{currency}{extra.price}</span>
                                                                )}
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
                                                                {(parseFloat(extra.price.replace(/[^0-9.,-]/g, '').replace(',', '.')) || 0) > 0 && (
                                                                    <span>{currency}{extra.price}</span>
                                                                )}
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
                                {/* Quantity Control - Hide if extras or options present? Usually 1 is safer for complex orders to avoid confusion, but users might want 2 identical custom burgers. Let's allowing quantity. */}

                                <div className="bg-white backdrop-blur-sm rounded-full px-1 py-1 shadow-sm">
                                    <QuantityControl
                                        quantity={quantity}
                                        onIncrement={() => setQuantity(q => q + 1)}
                                        onDecrement={() => setQuantity(q => Math.max(1, q - 1))}
                                        showZero
                                        numberClassName="!text-[var(--color-product-modal-bg)]"
                                    />
                                </div>

                                {/* Add to Order Button */}
                                <motion.button
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleAddToCart}
                                    disabled={selectedProductExtras.length < (product.extrasMin || 0)}
                                    className={`
                    flex-1
                    py-4 px-6
                    font-bold text-lg
                    rounded-xl
                    shadow-lg
                    border border-white
                    flex items-center justify-center gap-2
                    transition-all duration-200
                    ${selectedProductExtras.length < (product.extrasMin || 0)
                                            ? 'bg-gray-400 text-gray-200 cursor-not-allowed opacity-70'
                                            : 'bg-[var(--color-product-modal-btn-bg)] text-[var(--color-product-modal-btn-text)]'
                                        }
                  `}
                                >
                                    {(() => {
                                        const missingCount = (product.extrasMin || 0) - selectedProductExtras.length;
                                        if (missingCount <= 0) {
                                            return (
                                                <>
                                                    <span>Agregar</span>
                                                    <span>•</span>
                                                    <span>{currency}{itemTotal.toFixed(2)}</span>
                                                </>
                                            );
                                        }
                                        const isSingular = missingCount === 1;
                                        const title = isSingular
                                            ? (product.extrasTitleSingular?.toLowerCase() || 'extra')
                                            : (product.extrasTitlePlural?.toLowerCase() || 'extras');

                                        // return <span>Falt{isSingular ? 'a' : 'an'} {missingCount} {title}</span>;
                                        return <span>Selecciona mínimo {missingCount} {title}</span>;
                                    })()}
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
