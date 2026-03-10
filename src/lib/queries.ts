// src/lib/queries.ts
import { sanityClient } from './sanity';

/**
 * Consulta GROQ para obtener todos los datos del menú (combinando Brand y Menu)
 */
const menuDataQuery = `{
  "brand": *[_type == "brand"][0]{
    name,
    logo,
    logoOverlay,
    favicon,
    description,
    keywords,
    "productBackgroundImage": productBackgroundImage.asset->url,
    themeApplication {
      productBackgroundColor
    },
    addresses[]{
      name,
      address,
      schedule,
      mapUrl,
      showTitle
    },
    addressesSectionTitle,
    socialMedia[]{
      name,
      url
    },
    socialMediaSectionTitle,
    showWhatsappButton,
    whatsappNumber,
    whatsappMessage,
    cartWhatsappButtonText,
    whatsappFooterText,
    typography {
      sectionTitle {
        ...,
        "customFileUrl": customFile.asset->url
      },
      productTitle {
        ...,
        "customFileUrl": customFile.asset->url
      },
      productPrice {
        ...,
        "customFileUrl": customFile.asset->url
      },
      productDescription {
        ...,
        "customFileUrl": customFile.asset->url
      },
      productNameModal {
        ...,
        "customFileUrl": customFile.asset->url
      }
    }
  },
  "menu": *[_type == "menu" && _id == "menu"][0]{
    title,
    currencySymbol,
    priceDivider,
    seasonalSpecials{
      title,
      subtitle,
      items[]{
        name,
        "slug": slug.current,
        subtitle,
        availability,
        "price": coalesce(price, "0"),
        price2,
        description,
        imgSrc,
        alt,
        available,
        bestSeller,
        bestSellersOrder,
        isNew,
        servings,
        optionGroups[]{
          title,
          showTitle,
          options[]{
            name,
            price,
            isDefault
          }
        },
        variantGroups[]{
          title,
          showTitle,
          variants[]{
            name,
            price,
            image,
            isDefault
          }
        },
        optionGroupsRefs[]->{
            title,
            showTitle,
            options[]{ name, price, isDefault }
        },
        extraGroupsRefs[]->{
            titleSingular,
            titlePlural,
            extras[]{ name, price },
            min,
            included,
            max
        },
        extras[]{
          name,
          price
        },
        extrasMin,
        extrasIncluded,
        extrasMax,
        modalMenuLayout,
        modalOrderLayout
      }
    },
    sections[]{
      _type,
      title,
      subtitle,
      version,
      designConfig,
      customStyles,
      "iconUrl": icon.asset->url,
      // Regular menuSection fields
      items[]{
        name,
        "slug": slug.current,
        subtitle,
        "price": coalesce(price, "0"),
        price2,
        description,
        imgSrc,
        gallery,
        alt,
        available,
        bestSeller,
        bestSellersOrder,
        isNew,
        servings,
        optionGroups[]{
          title,
          showTitle,
          options[]{
            name,
            price,
            isDefault
          }
        },
        variantGroups[]{
          title,
          showTitle,
          variants[]{
            name,
            price,
            image,
            isDefault
          }
        },
        optionGroupsRefs[]->{
            title,
            showTitle,
            options[]{ name, price, isDefault }
        },
        extraGroupsRefs[]->{
            titleSingular,
            titlePlural,
            extras[]{ name, price },
            min,
            included,
            max
        },
        extrasTitleSingular,
        extrasTitlePlural,
        extrasMin,
        extrasIncluded,
        extrasMax,
        modalMenuLayout,
        modalOrderLayout
      },
      extraGroupsRefs[]->{
          titleSingular,
          titlePlural,
          extras[]{ name, price },
          min,
          included,
          max
      },

      // productBuilder fields
      "slug": slug.current,
      description,
      basePrice,
      image,
      steps[]{
        _key,
        title,
        subtitle,
        maxSelection,
        required,
        options[]{
          _key,
          name,
          price,
          emoji,
          isSoldOut
        }
      }
    },
    bestSellersTitleSingular,
    bestSellersTitlePlural,
    showNewsSection,
    newsTitleSingular,
    newsTitlePlural,
    newsTitlePlural,
    defaultSectionLayout,
    showCategoriesPage,
    categoriesLayout,
    categoriesLayoutConfig
  },
  "newCategories": *[_type == "category"]{
    _type,
    title,
    subtitle,
    version,
    designConfig,
    customStyles,
    "iconUrl": icon.asset->url,
    "items": products[]->{
      name,
      "slug": slug.current,
      subtitle,
      "price": coalesce(price, "0"),
      price2,
      description,
      imgSrc,
      gallery,
      alt,
      available,
      bestSeller,
      bestSellersOrder,
      isNew,
      servings,
      optionGroups[]{
        title,
        showTitle,
        options[]{
          name,
          price,
          isDefault
        }
      },
      variantGroups[]{
        title,
        showTitle,
        variants[]{
          name,
          price,
          image,
          isDefault
        }
      },
      optionGroupsRefs[]->{
          title,
          showTitle,
          options[]{ name, price, isDefault }
      },
      extraGroupsRefs[]->{
          titleSingular,
          titlePlural,
          extras[]{ name, price },
          min,
          included,
          max
      },
      extrasTitleSingular,
      extrasTitlePlural,
      extrasMin,
      extrasIncluded,
      extrasMax,
      modalMenuLayout,
      modalOrderLayout
    },
    extraGroupsRefs[]->{
        titleSingular,
        titlePlural,
        extras[]{ name, price },
        min,
        included,
        max
    }
  },
  "config": *[_type == "siteConfig" && _id == "siteConfig"][0]{
    ga4Id,
    restaurantId,
    siteUrl,
    agentName,
    enableOrdering,
    hasDelivery,
    hasPickup,
    hasDineIn,
    tableCount
  }
}`;

/**
 * Obtiene todos los datos del menú desde Sanity
 * @returns Datos del menú o null si hay error
 */
export async function getMenuData() {
  try {
    const data = await sanityClient.fetch(menuDataQuery);
    if (!data || !data.brand || !data.menu) return null;

    // Combina solo las nuevas "Categorías" apagando el formato Legacy temporalmente
    const combinedSections = [
      // ...(data.menu.sections || []), // Comentado Ocultamiento temporal Legacy
      ...(data.newCategories || [])
    ];

    // Merge brand and menu data to match the expected structure of the frontend
    return {
      title: data.menu.title, // Or data.brand.name, depending on usage
      currencySymbol: data.menu.currencySymbol,
      priceDivider: data.menu.priceDivider,
      addresses: data.brand.addresses,
      addressesSectionTitle: data.brand.addressesSectionTitle,
      socialMedia: data.brand.socialMedia,
      socialMediaSectionTitle: data.brand.socialMediaSectionTitle,
      seasonalSpecials: data.menu.seasonalSpecials,
      sections: combinedSections,
      bestSellersTitleSingular: data.menu.bestSellersTitleSingular,
      bestSellersTitlePlural: data.menu.bestSellersTitlePlural,
      showNewsSection: data.menu.showNewsSection,
      newsTitleSingular: data.menu.newsTitleSingular,
      newsTitlePlural: data.menu.newsTitlePlural,
      defaultSectionLayout: data.menu.defaultSectionLayout,
      showCategoriesPage: data.menu.showCategoriesPage,
      categoriesLayout: data.menu.categoriesLayout,
      categoriesLayoutConfig: data.menu.categoriesLayoutConfig,
      // Add brand info if needed elsewhere, or keep it flat if that's what components expect
      brand: {
        name: data.brand.name,
        logo: data.brand.logo,
        logoOverlay: data.brand.logoOverlay,
        favicon: data.brand.favicon,
        description: data.brand.description,
        keywords: data.brand.keywords,
        typography: data.brand.typography,
        productBackgroundImage: data.brand.productBackgroundImage,
        productBackgroundColor: data.brand.themeApplication?.productBackgroundColor
      },
      // WhatsApp button config
      showWhatsappButton: data.brand.showWhatsappButton,
      whatsappNumber: data.brand.whatsappNumber,
      whatsappMessage: data.brand.whatsappMessage,
      // Cart WhatsApp button text
      cartWhatsappButtonText: data.brand.cartWhatsappButtonText || 'Enviar por WhatsApp',
      whatsappFooterText: data.brand.whatsappFooterText || '_Enviado desde el TuMenú.click_',
      // Add config for GA4
      config: data.config
    };
  } catch (error) {
    console.error('Error fetching menu data from Sanity:', error);
    return null;
  }
}

/**
 * Consulta GROQ para obtener solo los items más vendidos de la estructura Legacy
 */
const bestSellersLegacyQuery = `*[_type == "menu" && _id == "menu"][0]{
  "bestSellers": sections[].items[bestSeller == true] | order(bestSellersOrder asc){
    name,
    subtitle,
    "price": coalesce(price, "0"),
    price2,
    description,
    imgSrc,
    gallery,
    alt,
    bestSellersOrder,
    isNew,
    servings,
    modalMenuLayout,
    modalOrderLayout,
    extras[]{
      name,
      price
    },
    extraGroupsRefs[]->{
        titleSingular,
        titlePlural,
        extras[]{ name, price },
        min,
        included,
        max
    },
    extrasTitleSingular,
    extrasTitlePlural,
    extrasMin,
    extrasIncluded,
    extrasMax,
    optionGroups[]{
      title,
      options[]{
        name,
        price,
        isDefault
      }
    },
    variantGroups[]{
        title,
        showTitle,
        variants[]{
            name,
            price,
            image,
            isDefault
        }
    },
    optionGroupsRefs[]->{
        title,
        showTitle,
        options[]{ name, price, isDefault }
    }
  }
}`;

/**
 * Consulta GROQ para obtener solo los items más vendidos de los nuevos Productos Independientes
 */
const bestSellersNewQuery = `*[_type == "product" && bestSeller == true] | order(bestSellersOrder asc){
    name,
    subtitle,
    "price": coalesce(price, "0"),
    price2,
    description,
    imgSrc,
    gallery,
    alt,
    bestSellersOrder,
    isNew,
    servings,
    modalMenuLayout,
    modalOrderLayout,
    extras[]{
      name,
      price
    },
    extraGroupsRefs[]->{
        titleSingular,
        titlePlural,
        extras[]{ name, price },
        min,
        included,
        max
    },
    extrasTitleSingular,
    extrasTitlePlural,
    extrasMin,
    extrasIncluded,
    extrasMax,
    optionGroups[]{
      title,
      options[]{
        name,
        price,
        isDefault
      }
    },
    variantGroups[]{
        title,
        showTitle,
        variants[]{
            name,
            price,
            image,
            isDefault
        }
    },
    optionGroupsRefs[]->{
        title,
        showTitle,
        options[]{ name, price, isDefault }
    }
}`;

/**
 * Obtiene los items más vendidos desde Sanity (Múltiples fuentes)
 * @returns Array de items más vendidos combinados
 */
export async function getBestSellers() {
  try {
    const [legacyData, newProducts] = await Promise.all([
      sanityClient.fetch(bestSellersLegacyQuery),
      sanityClient.fetch(bestSellersNewQuery)
    ]);

    const legacyBestSellers = legacyData?.bestSellers || [];
    // Ocultado array legacyBestSellers de "combined" temporalmente. Sólo usa data nueva.
    const combined = [...(newProducts || [])];

    // Sort combined layout by bestSellersOrder
    combined.sort((a, b) => {
      const orderA = a.bestSellersOrder ?? 999;
      const orderB = b.bestSellersOrder ?? 999;
      return orderA - orderB;
    });

    return combined;
  } catch (error) {
    console.error('Error fetching best sellers from Sanity:', error);
    return [];
  }
}
