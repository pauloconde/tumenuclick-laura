/**
 * Utility functions for string manipulation
 */

/**
 * Normalizes a product title by capitalizing the first letter of each word,
 * except for common Spanish connectors/prepositions unless they are the first word.
 * 
 * Exception list: de, del, el, la, los, las, y, o, con, en, por, para, sin, al, a
 */
export function formatProductTitle(title: string): string {
    if (!title) return '';

    const exceptions = [
        'de', 'del', 'el', 'la', 'los', 'las',
        'y', 'o', 'con', 'en', 'por', 'para',
        'sin', 'al', 'a'
    ];

    return title
        .toLowerCase()
        .split(' ')
        .map((word, index) => {
            // Always capitalize the first word
            if (index === 0) {
                return word.charAt(0).toUpperCase() + word.slice(1);
            }

            // Check if it's an exception
            if (exceptions.includes(word)) {
                return word; // Keep lowercase
            }

            // Capitalize normally
            return word.charAt(0).toUpperCase() + word.slice(1);
        })
        .join(' ');
}
