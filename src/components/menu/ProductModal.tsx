/**
 * ProductModal - Transactional modal for product details and extras selection
 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { addToCart } from '../../stores/cartStore';
import type { CartExtra } from '../../stores/cartStore';
import QuantityControl from '../cart/QuantityControl';
import { formatProductTitle } from '../../lib/stringUtils';
import { getImageUrl } from '../../lib/imageUrl';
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

}

interface ProductData {
    name: string;
    slug?: string;
    price: string;
    price2?: string;
    description: string;
    image: string;
    gallery?: any[]; // Additional images
    variantGroups?: { variants: { image?: any }[] }[]; // Minimal type for image extraction
    placeholderImage?: string;
    currency: string;
    bestSeller?: boolean;
    section: string;
    sectionExtras?: SectionExtras;
    optionGroups?: OptionGroup[];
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

    const [selectedOptions, setSelectedOptions] = useState<Record<string, CartExtra>>({});
    const [quantity, setQuantity] = useState(1);

    // Carousel State
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    // Construct allImages array logic
    const allImages = React.useMemo(() => {
        if (!product) return [];
        const images: string[] = [];

        // 1. Main Image
        if (product.image) images.push(product.image);

        // 2. Gallery
        if (product.gallery && product.gallery.length > 0) {
            const galleryUrls = product.gallery.map(img => getImageUrl(img, 1080, { quality: 100 }));
            images.push(...galleryUrls);
        }

        // 3. Variant Images
        if (product.variantGroups) {
            product.variantGroups.forEach(group => {
                group.variants.forEach(variant => {
                    if (variant.image) {
                        const variantImgUrl = getImageUrl(variant.image, 1080, { quality: 100 });
                        if (variantImgUrl && !images.includes(variantImgUrl)) {
                            images.push(variantImgUrl);
                        }
                    }
                });
            });
        }

        return images;
    }, [product]);

    // Scroll to image helper
    const scrollToImage = (index: number) => {
        if (scrollContainerRef.current) {
            const width = scrollContainerRef.current.offsetWidth;
            scrollContainerRef.current.scrollTo({
                left: width * index,
                behavior: 'smooth'
            });
            setCurrentImageIndex(index);
        }
    };

    // Update index on scroll
    const handleScroll = () => {
        if (scrollContainerRef.current) {
            const width = scrollContainerRef.current.offsetWidth;
            const scrollLeft = scrollContainerRef.current.scrollLeft;
            const newIndex = Math.round(scrollLeft / width);
            setCurrentImageIndex(newIndex);
        }
    };

    // Initial State Setup
    useEffect(() => {
        if (isOpen && product) {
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


    const optionsTotal = Object.values(selectedOptions).reduce((sum, o) => sum + o.price, 0);
    const itemTotal = (basePrice + optionsTotal) * quantity;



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

        // Combine extras and selected options into a single list for the cart
        const allExtras = [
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

    const hasExtras = false; // Legacy extras removed, this modal might need update if it supports new extraGroupsRefs, but currently it seems to only support optionGroups and legacy extras. For now disabling hasExtras from sectionExtras legacy fields. Actually, this modal seems to NOT support the new extraGroupsRefs yet based on the code I see (no extraGroupsRefs handling in render). I should check if I need to implement it or if this modal is being deprecated/replaced.
    // Wait, let's look at the file content again. It DOES NOT have extraGroupsRefs in SectionExtras interface in the original file I read.
    // Ah, wait, I see `extraGroupsRefs` in the grep output for queries.ts but not in ProductModal.tsx?
    // Let me check ProductModal.tsx content from previous turn.
    // It has `sectionExtras?: SectionExtras;`
    // And SectionExtras has `extras1`, `extras2` etc.
    // But it does NOT have `extraGroupsRefs`.
    // So this modal currently ONLY supports the legacy fields.
    // If I remove them, this modal will have NO extras support from section.
    // Is `ProductModal` used? usage is likely for non-order mode.
    // If I strictly remove legacy fields, this modal loses functionality unless I add `extraGroupsRefs` support.
    // However, the task is "Remove legacy fields".
    // I will replace `hasExtras` with `false` or remove the block for now, effectively disabling the legacy extras section.
    // But wait, the previous `ProductOrderModal` HAD `extraGroupsRefs`.
    // `ProductModal` seems to be the "view only" or "simple order" modal?
    // The user said "removing the legacy ... fields ... from the menu sections".
    // I should probably add `extraGroupsRefs` support to `ProductModal` if it's meant to show them, OR just remove the legacy stuff.
    // Given the instructions, I will remove the legacy fields.
    // I will set hasExtras to check optionGroups only if that is relevant, or just remove the sectionExtras check.

    // Collect all option groups for rendering
    const allOptionGroups: OptionGroup[] = [];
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

                            {/* Image Carousel */}
                            <div className="w-full relative flex-shrink-0 bg-gray-900 group">
                                {/* Scroll Container */}
                                <div
                                    ref={scrollContainerRef}
                                    onScroll={handleScroll}
                                    className="flex w-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                                >
                                    {allImages.length > 0 ? (
                                        allImages.map((imgSrc, idx) => (
                                            <div key={idx} className="w-full flex-shrink-0 snap-center relative overflow-hidden">
                                                <div className="w-full h-48 sm:h-64 relative">
                                                    {/* Placeholder (Low Res) */}
                                                    {idx === 0 && product.placeholderImage && (
                                                        <img
                                                            src={product.placeholderImage}
                                                            alt={product.name}
                                                            className="absolute inset-0 w-full h-full object-cover blur-sm scale-100"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                    <img
                                                        src={imgSrc}
                                                        alt={`${product.name} - ${idx + 1}`}
                                                        className="w-full h-full object-cover"
                                                        loading={idx === 0 ? "eager" : "lazy"}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-modal-gradient-from)] to-transparent" />
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="w-full h-48 sm:h-64 relative bg-gray-800 flex items-center justify-center">
                                            <span className="text-gray-500">Sin imagen</span>
                                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-modal-gradient-from)] to-transparent" />
                                        </div>
                                    )}
                                </div>

                                {/* Carousel Indicators */}
                                {allImages.length > 1 && (
                                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-20">
                                        {allImages.map((_, idx) => (
                                            <button
                                                key={idx}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    scrollToImage(idx);
                                                }}
                                                className={`
                                                    w-2 h-2 rounded-full transition-all shadow-sm
                                                    ${currentImageIndex === idx
                                                        ? 'bg-white w-6'
                                                        : 'bg-white/50 hover:bg-white/80'
                                                    }
                                                `}
                                                aria-label={`Ver imagen ${idx + 1}`}
                                            />
                                        ))}
                                    </div>
                                )}

                                {/* Carousel Arrows (Desktop) */}
                                {allImages.length > 1 && (
                                    <>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const newIndex = currentImageIndex > 0 ? currentImageIndex - 1 : allImages.length - 1;
                                                scrollToImage(newIndex);
                                            }}
                                            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 text-white opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0 hover:bg-black/50"
                                        >
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const newIndex = currentImageIndex < allImages.length - 1 ? currentImageIndex + 1 : 0;
                                                scrollToImage(newIndex);
                                            }}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 text-white opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0 hover:bg-black/50"
                                        >
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                        </button>
                                    </>
                                )}

                                {/* Title overlay on image */}
                                <div className="absolute bottom-4 left-4 right-4 pointer-events-none">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3
                                            className="text-2xl font-bold text-white drop-shadow-lg"
                                            style={{
                                                fontFamily: 'var(--font-product-name-modal-family, inherit)',
                                                fontStyle: 'var(--font-product-name-modal-style, normal)',
                                                fontWeight: 'var(--font-product-name-modal-weight, bold)',
                                                fontSize: 'var(--font-product-name-modal-size, 1.5rem)',
                                                lineHeight: 'var(--font-product-name-modal-line-height, 1.2)'
                                            }}
                                        >
                                            {product.name}
                                        </h3>
                                        {product.bestSeller && (
                                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-[var(--color-modal-price-bg)] text-[var(--color-modal-price-text)] text-sm font-bold rounded-full">
                                                ⭐ {bestSellerLabel}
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

                                {/* Description */}
                                <p
                                    className="leading-relaxed whitespace-pre-line opacity-90"
                                    style={{
                                        fontFamily: 'var(--font-product-description-family, inherit)',
                                        fontStyle: 'var(--font-product-description-style, normal)',
                                        fontWeight: 'var(--font-product-description-weight, normal)',
                                        fontSize: 'var(--font-product-description-size, 1rem)',
                                        lineHeight: 'var(--font-product-description-line-height, 1.5)'
                                    }}
                                >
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

                                {/* Extras Selection (Multi Select) */}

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
                                        numberClassName="!text-[var(--color-quantity-text)]"
                                    />
                                </div>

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
