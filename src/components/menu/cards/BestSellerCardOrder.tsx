import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@nanostores/react';
import { $isOrderMode } from '../../../stores/orderModeStore';
import {
    addToCart,
    incrementQuantity,
    decrementQuantity,
    generateUniqueId,
    getTotalQuantityBySlug,
    $cart
} from '../../../stores/cartStore';
import QuantityControl from '../../cart/QuantityControl';
import ServingsIcon from '../icons/ServingsIcon';
import { getImageUrl } from '../../../lib/imageUrl';

interface BestSellerCardProps {
    item: {
        name: string;
        slug?: string;
        price: string;
        price2?: string;
        price3?: string;
        description: string;
        imgSrc: any;
        alt?: string;
        bestSeller?: boolean;
        isNew?: boolean;
        servings?: number;
        // Legacy extras removed
        sectionName?: string;
        optionGroups?: any[];
        variantGroups?: any[];
        extras?: {
            name: string;
            price: string;
        }[];
        extrasMin?: number;
        extrasIncluded?: number;
        extrasMax?: number;
        extrasTitleSingular?: string;
        extrasTitlePlural?: string;
    };
    currencySymbol: string;
    priceDivider: string;
    bestSellersTitleSingular: string;
    newsTitleSingular?: string;
    // Callbacks/Context
    onOpenModal: (data: any) => void;
}

export default function BestSellerCardOrder({
    item,
    currencySymbol,
    priceDivider,
    bestSellersTitleSingular,
    newsTitleSingular,
    onOpenModal
}: BestSellerCardProps) {
    const [isMounted, setIsMounted] = React.useState(false);
    React.useEffect(() => {
        setIsMounted(true);
    }, []);

    const isOrderMode = useStore($isOrderMode);
    const cart = useStore($cart);

    // Get image URL
    // Get image URL
    const imageUrl = getImageUrl(item.imgSrc, 300);
    const highResImageUrl = getImageUrl(item.imgSrc, 1080, { quality: 100 });

    // Check quantity in cart
    const simpleUniqueId = generateUniqueId(item.slug || item.name, []);
    const quantityInCart = cart.find(i => i.uniqueId === simpleUniqueId)?.quantity || 0;
    const totalQuantityInCart = getTotalQuantityBySlug(item.slug || item.name);

    // Parse base price
    const basePrice = parseFloat(item.price.replace(/[^0-9.,]/g, '').replace(',', '.')) || 0;

    // Check for extras
    const hasExtras = (item.variantGroups && item.variantGroups.length > 0) || (item.optionGroups && item.optionGroups.length > 0) || (item.extras && item.extras.length > 0);

    // Open detail modal
    const handleDetailClick = () => {
        onOpenModal({
            name: item.name,
            slug: item.slug,
            price: item.price,
            price2: item.price2,
            price3: item.price3,
            description: item.description,
            image: getImageUrl(item.imgSrc, 1080, { quality: 100 }),
            placeholderImage: imageUrl,
            currency: currencySymbol,
            bestSeller: item.bestSeller,
            isNew: item.isNew,
            section: item.sectionName,
            // Legacy extras removed
            optionGroups: item.optionGroups,
            variantGroups: item.variantGroups,
            extras: item.extras,
            extrasMin: item.extrasMin,
            extrasIncluded: item.extrasIncluded,
            extrasMax: item.extrasMax,
            extrasTitleSingular: item.extrasTitleSingular,
            extrasTitlePlural: item.extrasTitlePlural
        });
    };

    // Quick add handling
    const handleQuickAdd = (e: React.MouseEvent) => {
        e.stopPropagation();
        // Since we don't know easily if a bestseller has strict required extras without the full section context,
        // we might want to ALWAYS open the modal for safety, OR assume simple add for now.
        // However, the original request mentions "tener en cuenta que pueden o no tener extras".
        // If we don't have the extras data here, we can't block. 
        // If has multiple prices or extras, MUST open modal
        if (item.price2 || item.price3 || hasExtras) {
            handleDetailClick();
            return;
        }

        // For now, assume simple add. If it requires extras that we don't check here, 
        // the proper UX would be checking that data. 
        // The ProductDetailModal usually handles "fetching" or finding the item data.

        addToCart({
            productSlug: item.slug || item.name,
            name: item.name,
            unitPrice: basePrice,
            extras: [],
            sectionName: 'Best Sellers', // Or Generic
            imageUrl
        });
    };

    const handleIncrement = () => {
        // If multiple prices/sizes or extras, go to modal
        if (item.price2 || item.price3 || hasExtras) {
            handleDetailClick();
        } else {
            incrementQuantity(simpleUniqueId);
        }
    };

    const handleDecrement = () => {
        decrementQuantity(simpleUniqueId);
    };

    // Prepare attributes for vanilla ProductDetailModal when not in Order Mode
    const vanillaModalAttributes = !isOrderMode ? {
        'data-name': item.name,
        'data-slug': item.slug,
        'data-price': item.price,
        'data-price2': item.price2,
        'data-price3': item.price3,
        'data-description': item.description,
        'data-image': highResImageUrl,
        'data-placeholder-image': imageUrl,
        'data-currency': currencySymbol,
        'data-best-seller': item.bestSeller ? "true" : "false",
        'data-best-seller-label': bestSellersTitleSingular || "Favorito",
        'data-is-new': item.isNew ? "true" : "false",
        'data-new-label': newsTitleSingular || "Nuevo",
        'data-section': item.sectionName || 'Best Sellers',
        className: `
            bg-[var(--color-bestsellers-card-bg)] rounded-lg shadow-md p-2 cursor-pointer h-[240px] flex flex-col relative
            product-detail-trigger
        `
    } : {
        className: `
            bg-[var(--color-bestsellers-card-bg)] rounded-lg shadow-md p-2 cursor-pointer h-[240px] flex flex-col relative
        `
    };

    if (!isMounted) {
        return (
            <div className="flex-shrink-0 w-40 relative group">
                <div className="bg-[var(--color-bestsellers-card-bg)] rounded-lg shadow-md p-2 cursor-pointer h-[240px] flex flex-col relative product-detail-trigger opacity-0"></div>
            </div>
        );
    }

    return (
        <div className="flex-shrink-0 w-40 relative group">
            <motion.div
                whileHover={{ scale: 1.02 }}
                {...vanillaModalAttributes}
                onClick={isOrderMode ? handleDetailClick : undefined}
            >
                <h3 className="font-bold text-[var(--color-bestsellers-text-name)] line-clamp-2 min-h-[2.5rem] mb-2 text-sm flex items-center gap-1">
                    {item.name}
                    {item.servings && item.servings >= 2 && (
                        <ServingsIcon servings={item.servings} size="sm" className="opacity-70" />
                    )}
                </h3>

                <div className="relative">
                    <img
                        alt={item.alt || item.name}
                        className="w-full h-32 object-cover rounded-md"
                        src={imageUrl}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = '/images/placeholder.svg';
                        }}
                        style={{
                            backgroundColor: 'var(--color-product-bg, transparent)',
                            backgroundImage: 'var(--product-bg-image, none)',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center'
                        }}
                    />


                </div>

                {/* New badge */}
                {item.isNew && (
                    <span
                        className="
                            absolute -top-3 -right-3
                            bg-[var(--color-new-badge-bg)]
                            text-[var(--color-new-badge-text)]
                            text-[0.65rem] font-bold
                            px-1.5 py-0.5
                            rounded-full
                            uppercase tracking-wide
                            shadow-sm
                            z-10
                        "
                        style={{ boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15)' }}
                    >
                        {newsTitleSingular || 'Nuevo'}
                    </span>
                )}

                <div className="mt-auto flex justify-end items-center">
                    <p className="text-[var(--color-bestsellers-text-price)] text-right font-bold text-sm">
                        {currencySymbol}{item.price}
                        {item.price2 && (
                            <>
                                <span className="mx-1 opacity-50">{priceDivider}</span>
                                {currencySymbol}{item.price2}
                            </>
                        )}
                        {item.price3 && (
                            <>
                                <span className="mx-1 opacity-50">{priceDivider}</span>
                                {currencySymbol}{item.price3}
                            </>
                        )}
                    </p>
                </div>

                {/* Order Mode Controls Overlay */}
                {isOrderMode && (
                    <div
                        className="absolute bottom-2 left-2 z-20"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {quantityInCart > 0 && !(item.price2 || item.price3 || hasExtras) ? (
                            <div className="scale-75 origin-bottom-left">
                                <QuantityControl
                                    quantity={quantityInCart}
                                    onIncrement={handleIncrement}
                                    onDecrement={handleDecrement}
                                    size="sm"
                                />
                            </div>
                        ) : (
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={handleQuickAdd}
                                className="
                                    w-8 h-8
                                    flex items-center justify-center
                                    rounded-full
                                    border-2 border-[var(--color-navbar-select-border)]
                                    text-[var(--color-product-add-btn-text)]
                                    bg-[var(--color-product-add-btn-bg)]
                                    hover:bg-[var(--color-bestsellers-card-bg)]
                                    hover:text-[var(--color-bg-main)]
                                    transition-colors duration-200
                                    font-bold text-lg
                                    shadow-sm
                                "
                                title="Agregar al carrito"
                            >
                                +
                            </motion.button>
                        )}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
