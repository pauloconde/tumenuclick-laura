/**
 * ProductBuilderDisplay - Display-only view for product builder options
 * Shows available customization options without ordering functionality
 * Only visible when order mode is OFF
 * 
 * Layout:
 * - Mobile: Horizontal scrolling steps
 * - Desktop: Vertical stacked steps
 */
import React from 'react';
import { useStore } from '@nanostores/react';
import { $isOrderMode } from '../../stores/orderModeStore';

// ========================================
// INTERFACES (shared with ProductBuilderSection)
// ========================================

export interface BuilderOption {
    _key: string;
    name: string;
    price: number;
    emoji?: string;
    isSoldOut?: boolean;
}

export interface BuilderStep {
    _key: string;
    title: string;
    subtitle?: string;
    maxSelection: number;
    required: boolean;
    options: BuilderOption[];
}

export interface ProductBuilderDisplayProps {
    title: string;
    description?: string;
    basePrice: number;
    slug: { current: string };
    steps: BuilderStep[];
    currencySymbol: string;
}

// ========================================
// COMPONENT
// ========================================

export default function ProductBuilderDisplay({
    title,
    description,
    steps,
    currencySymbol,
}: ProductBuilderDisplayProps) {
    const isOrderMode = useStore($isOrderMode);
    const [isHydrated, setIsHydrated] = React.useState(false);

    // Wait for hydration to avoid flash
    React.useEffect(() => {
        setIsHydrated(true);
    }, []);

    // Filter out empty steps
    const validSteps = steps.filter((step) => step.options && step.options.length > 0);

    // Generate section ID for anchor links
    const sectionId = title
        .toLowerCase()
        .replace(/\s+/g, '-')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    // Don't render if not hydrated, order mode is ON, or no valid steps
    if (!isHydrated || isOrderMode || validSteps.length === 0) {
        return null;
    }

    return (
        <section className="scroll-mt-24 pt-16" id={sectionId}>
            {/* Section Title - Same style as other sections */}
            <h2 className="text-3xl font-bold text-[var(--color-text-section)] text-center mb-2
                [text-shadow:2px_2px_0_#000,-2px_-2px_0_#000,2px_-2px_0_#000,-2px_2px_0_#000,2px_0px_0_#000,0px_2px_0_#000,-2px_0px_0_#000,0px_-2px_0_#000]
            ">
                {title}
            </h2>

            {description && (
                <p className="text-md font-bold text-[var(--color-text-subtitle)] text-center mb-6">
                    {description}
                </p>
            )}

            {/* Steps Container - Compact vertical list on mobile, grid on desktop */}
            <div className="flex flex-col gap-3 md:gap-6">
                {validSteps.map((step, index) => (
                    <div
                        key={step._key}
                        className="
                            bg-[var(--color-builder-card-bg)] 
                            border border-[var(--color-builder-card-border)] 
                            rounded-xl p-3 md:p-4
                        "
                    >
                        {/* Step Header with Number */}
                        <div className="flex items-start gap-3 mb-2 pb-2 border-b border-white ">
                            {/* Step Number */}
                            <span className="text-5xl font-bold text-white leading-none">
                                {index + 1}
                            </span>
                            {/* Title and Subtitle */}  
                            <div className="flex-1">
                                <h3 className="text-xl md:text-xl font-bold text-[var(--color-builder-step-title)]">
                                    {step.title}
                                </h3>
                                {step.subtitle && (
                                    <p className="text-base md:text-sm text-[var(--color-builder-step-subtitle)]">
                                        {step.subtitle}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Options - Simple list on mobile, grid on desktop */}
                        <div className="flex flex-col gap-1 md:grid md:grid-cols-3 lg:grid-cols-4 md:gap-2">
                            {step.options.map((option) => (
                                <div
                                    key={option._key}
                                    className={`
                                        flex justify-between items-center
                                        py-1.5 px-2 md:p-3 rounded-lg
                                        md:border
                                        ${option.isSoldOut
                                            ? 'opacity-50 md:bg-[var(--color-builder-option-disabled-bg)] md:border-[var(--color-builder-option-disabled-border)]'
                                            : 'md:bg-[var(--color-builder-option-bg)] md:border-[var(--color-builder-option-border)]'
                                        }
                                    `}
                                >
                                    <span className="text-sm md:text-sm text-[var(--color-builder-option-text)] flex-1 pl-2">
                                        {option.name}
                                        {option.isSoldOut && (
                                            <span className="text-xs text-red-400 ml-1">(Agotado)</span>
                                        )}
                                    </span>
                                    <span className="text-xs md:text-sm font-bold text-[var(--color-builder-option-price)] shrink-0">
                                        {/* {option.price > 0
                                            ? `+${currencySymbol}${option.price.toFixed(2)}`
                                            : 'Gratis'
                                        } */}
                                        {currencySymbol}{option.price.toFixed(2)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
