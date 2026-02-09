import {
  configType, // Nuevo
  brandType,
  menuType,
  builderOptionType,
  builderStepType,
  productBuilderType,
  // dishType,
  addressType,
  socialMediaType,
  extraType,
  optionItemType, // Nuevo: opciones mutuamente excluyentes
  optionGroupType, // Nuevo: grupos de opciones
  menuItemType,
  menuSectionType,
  seasonalSpecialsType,
  // Tipos de Tema
  themeApplicationType,
  themeNavbarType,
  themeBestSellersType,
  themeSeasonalType,
  themeExtrasType,
  themeModalType,
  themeFooterType,
  themeSubfooterType,
  themeUIType,
  themeOrderingType,
  themeProductBuilderType,
  fontType
} from './menuTypes';

export const schema = [
  configType, // Aparecerá de primero en el Studio
  brandType,
  menuType,
  builderOptionType,
  builderStepType,
  productBuilderType,
  // dishType,
  addressType,
  socialMediaType,
  extraType,
  optionItemType, // Nuevo: opciones mutuamente excluyentes
  optionGroupType, // Nuevo: grupos de opciones
  fontType, // Nuevo: Configuración de fuentes
  menuItemType,
  menuSectionType,
  seasonalSpecialsType,
  // Tipos de Tema
  themeApplicationType,
  themeNavbarType,
  themeBestSellersType,
  themeSeasonalType,
  themeExtrasType,
  themeModalType,
  themeFooterType,
  themeSubfooterType,
  themeUIType,
  themeOrderingType,
  themeProductBuilderType
];