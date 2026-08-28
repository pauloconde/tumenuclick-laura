import { useMemo, useRef, useEffect, useCallback } from 'react';
import BestSellerCardOrder from './cards/BestSellerCardOrder';
import { openProductModal } from '../cart/CartWrapper';

interface BestSellersSectionProps {
    menuData: any;
}

export default function BestSellersSectionOrder({ menuData }: BestSellersSectionProps) {
    if (!menuData) return null;

    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const isInteractingRef = useRef<boolean>(false);
    const scrollPosRef = useRef<number>(0);
    const resumeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // La lista de bestsellers es una lista curada y ordenada definida directamente en el menú
    const bestSellers = useMemo(() => {
        return (menuData.bestSellersItems || []).map((item: any) => ({
            ...item,
            sectionExtras: {},
        }));
    }, [menuData]);

    const autoplay = Boolean(menuData?.bestSellersAutoplay);
    const speedSetting = Number(menuData?.bestSellersAutoplayDelay) || 3;

    // Para scroll cíclico infinito, triplicamos la lista si autoplay está activo
    const displayItems = useMemo(() => {
        if (!autoplay || bestSellers.length <= 1) {
            return bestSellers.map((item, idx) => ({ ...item, uniqueKey: `single-${item.slug || item.name}-${idx}` }));
        }
        const sets = [0, 1, 2];
        return sets.flatMap((setIndex) =>
            bestSellers.map((item, itemIndex) => ({
                ...item,
                uniqueKey: `set-${setIndex}-${item.slug || item.name}-${itemIndex}`
            }))
        );
    }, [bestSellers, autoplay]);

    const calculateSetWidth = useCallback(() => {
        const el = scrollContainerRef.current;
        if (!el || !autoplay || bestSellers.length <= 1) return 0;
        const children = el.children;
        const n = bestSellers.length;
        if (children.length > n) {
            const first = children[0] as HTMLElement;
            const secondSetFirst = children[n] as HTMLElement;
            return secondSetFirst.offsetLeft - first.offsetLeft;
        }
        return 0;
    }, [autoplay, bestSellers.length]);

    const pauseAutoScroll = () => {
        isInteractingRef.current = true;
        if (resumeTimeoutRef.current) {
            clearTimeout(resumeTimeoutRef.current);
            resumeTimeoutRef.current = null;
        }
    };

    const resumeAutoScroll = (delay = 1200) => {
        if (scrollContainerRef.current) {
            scrollPosRef.current = scrollContainerRef.current.scrollLeft;
        }
        if (resumeTimeoutRef.current) {
            clearTimeout(resumeTimeoutRef.current);
        }
        resumeTimeoutRef.current = setTimeout(() => {
            isInteractingRef.current = false;
        }, delay);
    };

    const handleScroll = () => {
        if (scrollContainerRef.current) {
            const el = scrollContainerRef.current;
            const singleSetWidth = calculateSetWidth();
            if (singleSetWidth > 0) {
                // Si el usuario scrollea manualmente muy a la derecha o izquierda, mantenerlo en el rango cíclico
                if (el.scrollLeft >= singleSetWidth * 2) {
                    el.scrollLeft -= singleSetWidth;
                } else if (el.scrollLeft <= 0) {
                    el.scrollLeft += singleSetWidth;
                }
            }
            if (isInteractingRef.current) {
                scrollPosRef.current = el.scrollLeft;
            }
        }
    };

    useEffect(() => {
        if (!autoplay || bestSellers.length <= 1) return;

        const prefersReducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        if (prefersReducedMotion) return;

        // Velocidad en píxeles por segundo (ej. nivel 1 = 20px/s, nivel 3 = 42px/s, nivel 5 = 65px/s)
        const speedPixelsPerSec = Math.max(15, speedSetting * 14);

        let animationFrameId: number;
        let lastTime = performance.now();

        const tick = (currentTime: number) => {
            const delta = Math.min((currentTime - lastTime) / 1000, 0.1);
            lastTime = currentTime;

            const el = scrollContainerRef.current;
            if (el && !isInteractingRef.current) {
                const singleSetWidth = calculateSetWidth();
                if (singleSetWidth > 0) {
                    scrollPosRef.current += speedPixelsPerSec * delta;

                    // Envoltura cíclica infinita e imperceptible
                    if (scrollPosRef.current >= singleSetWidth) {
                        scrollPosRef.current -= singleSetWidth;
                    } else if (scrollPosRef.current < 0) {
                        scrollPosRef.current += singleSetWidth;
                    }

                    el.scrollLeft = scrollPosRef.current;
                }
            }

            animationFrameId = requestAnimationFrame(tick);
        };

        animationFrameId = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(animationFrameId);
            if (resumeTimeoutRef.current) {
                clearTimeout(resumeTimeoutRef.current);
            }
        };
    }, [autoplay, speedSetting, bestSellers.length, calculateSetWidth]);

    if (bestSellers.length === 0) return null;

    return (
        <section className="bg-[var(--color-bestsellers-bg)] w-full pt-10 pb-8 px-4 md:px-6 lg:px-8 shadow-md">
            <div className="mb-3">
                <h2
                    className="text-xl font-bold text-[var(--color-bestsellers-text-title)]"
                    style={{
                        fontFamily: 'var(--font-section-title-family, var(--font-belanosima))',
                        fontStyle: 'var(--font-section-title-style, normal)',
                        fontWeight: 'var(--font-section-title-weight, 700)',
                        fontSize: 'var(--font-section-title-size, 1.25rem)'
                    }}
                >
                    {menuData.bestSellersTitlePlural || "Tus favoritos..."}
                </h2>
            </div>
            <div
                ref={scrollContainerRef}
                className="flex overflow-x-auto pt-5 pb-4 px-1 space-x-4 scrollbar-bestsellers select-none"
                style={{ scrollBehavior: 'auto' }}
                onMouseEnter={pauseAutoScroll}
                onMouseLeave={() => resumeAutoScroll(0)}
                onTouchStart={pauseAutoScroll}
                onTouchEnd={() => resumeAutoScroll(1500)}
                onScroll={handleScroll}
            >
                {displayItems.map((item: any) => (
                    <BestSellerCardOrder
                        key={item.uniqueKey}
                        item={item}
                        currencySymbol={menuData.currencySymbol}
                        priceDivider={menuData.priceDivider}
                        bestSellersTitleSingular={menuData.bestSellersTitleSingular}
                        newsTitleSingular={menuData.newsTitleSingular}
                        onOpenModal={(data) => {
                            // Merge the item data with section extras
                            openProductModal({
                                ...data,
                                sectionExtras: item.sectionExtras,
                                sectionName: item.sectionName || data.sectionName,
                                orderPrefix: item.orderPrefix ?? data.orderPrefix,
                                orderSuffix: item.orderSuffix ?? data.orderSuffix,
                                packagingCost: item.packagingCost ?? data.packagingCost,
                            });
                        }}
                    />
                ))}
            </div>
        </section>
    );
}
