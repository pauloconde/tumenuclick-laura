/**
 * MenuSectionOrder - React version of MenuSection for interactive ordering
 */
import React from 'react';
import ProductCardOrder from './cards/ProductCardOrder';
import { openProductModal } from '../cart/CartWrapper';

interface Extra {
    name: string;
    price: string;
}

interface OptionGroup {
    title: string;
    options: OptionItem[];
}

interface MenuItem {
    name: string;
    slug?: string;
    subtitle?: string;
    price: string;
    price2?: string;
    description: string;
    imgSrc?: string;
    alt?: string;
    bestSeller?: boolean;
    imageUrl: string; // Pre-calculated image URL
    servings?: number;
    optionGroups?: OptionGroup[];

    // Extras directos del producto
    extras?: Extra[];
    extrasMin?: number;
    extrasIncluded?: number;
    extrasMax?: number;
}

interface Section {
    title: string;
    subtitle?: string;
    items?: MenuItem[];
    extras1?: Extra[];
    extras2?: Extra[];
    extras1title?: string;
    extras2title?: string;
    options1?: OptionItem[];
    options2?: OptionItem[];
    options1title?: string;
    options2title?: string;
}

interface OptionItem {
    name: string;
    price: string;
    isDefault?: boolean;
}

interface MenuSectionOrderProps {
    section: Section;
    currencySymbol: string;
    priceDivider: string;
    bestSellersTitleSingular: string;
    newsTitleSingular?: string;
}

export default function MenuSectionOrder({
    section,
    currencySymbol,
    priceDivider,
    bestSellersTitleSingular,
    newsTitleSingular
}: MenuSectionOrderProps) {
    // Section extras and options to pass to each product
    const sectionExtras = {
        extras1: section.extras1,
        extras2: section.extras2,
        extras1title: section.extras1title,
        extras2title: section.extras2title,
        // Add options data
        options1: section.options1,
        options2: section.options2,
        options1title: section.options1title,
        options2title: section.options2title
    };

    const sectionId = section.title
        .toLowerCase()
        .replace(/\s+/g, '-')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    return (
        <section className="scroll-mt-24 pt-16" id={sectionId}>
            <h2
                className="uppercase text-[var(--color-text-section)] text-center mb-2 leading-none!"
                style={{
                    fontFamily: 'var(--font-section-title-family, Arial, sans-serif)',
                    fontStyle: 'var(--font-section-title-style, normal)',
                    fontWeight: 'var(--font-section-title-weight, 400)',
                    fontSize: 'var(--font-section-title-size, 40px)',
                    lineHeight: 'var(--font-section-title-line-height, 1.2)'
                }}
            >
                {section.title}
            </h2>

            {section.subtitle && (
                <p className="text-xl font-bold text-white text-center mb-6">
                    {section.subtitle}
                </p>
            )}

            {section.items && section.items.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-25 md:gap-15">
                    {section.items.map((item, idx) => (
                        <ProductCardOrder
                            key={item.slug || `${section.title}-${idx}`}
                            item={item}
                            sectionName={section.title}
                            currencySymbol={currencySymbol}
                            priceDivider={priceDivider}
                            bestSellersTitleSingular={bestSellersTitleSingular}
                            newsTitleSingular={newsTitleSingular}
                            imageUrl={item.imageUrl}
                            sectionExtras={sectionExtras}
                            onOpenModal={openProductModal}
                        />
                    ))}
                </div>
            )}

            {/* Extras sections (static, no interaction needed) */}
            {section.extras1 && section.extras1.length > 0 && (
                <div className="mt-8">
                    {section.extras1title && (
                        <h3 className="text-xl font-bold text-[var(--color-text-section)] mb-4">
                            {section.extras1title}
                        </h3>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {section.extras1.map((extra, idx) => (
                            <div
                                key={idx}
                                className="flex justify-between items-center bg-[var(--color-extras-bg)] rounded-lg p-3"
                                style={{
                                    border: '1px solid rgba(255, 255, 255, 0.05)',
                                    boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.1), 0 2px 4px rgba(0, 0, 0, 0.08)'
                                }}
                            >
                                <span className="text-sm font-medium text-[var(--color-extras-text)]">
                                    {extra.name}
                                </span>
                                <span className="text-sm font-bold text-[var(--color-extras-price)] ml-2 whitespace-nowrap">
                                    {currencySymbol}{extra.price}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {section.extras2 && section.extras2.length > 0 && (
                <div className="mt-8">
                    {section.extras2title && (
                        <h3 className="text-xl font-bold text-[var(--color-text-section)] mb-4">
                            {section.extras2title}
                        </h3>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {section.extras2.map((extra, idx) => (
                            <div
                                key={idx}
                                className="flex justify-between items-center bg-[var(--color-extras-bg)] rounded-lg p-3"
                                style={{
                                    border: '1px solid rgba(255, 255, 255, 0.05)',
                                    boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.1), 0 2px 4px rgba(0, 0, 0, 0.08)'
                                }}
                            >
                                <span className="text-sm font-medium text-[var(--color-extras-text)]">
                                    {extra.name}
                                </span>
                                <span className="text-sm font-bold text-[var(--color-extras-price)] ml-2 whitespace-nowrap">
                                    {currencySymbol}{extra.price}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
