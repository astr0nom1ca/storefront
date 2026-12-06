import { type SchemaTypeDefinition } from 'sanity'
// Documents
import { brandType } from './documents/brand'
import { categoryType } from './documents/category'
import { pageType } from './documents/page'
import { productType } from './documents/product'
import { promoType } from './documents/promo'
import { shoppableLookType } from './documents/shoppableLook'
import { storyType } from './documents/story'

// Page Builder Blocks
import { featuredStoriesBlock } from './blocks/featuredStoriesBlock'
import { heroBlock } from './blocks/heroBlock'
import { productGridBlock } from './blocks/productGridBlock'
import { promoBannerBlock } from './blocks/promoBannerBlock'
import { shoppableLookBlock } from './blocks/shoppableLookBlock'
import { splitFeatureBlock } from './blocks/splitFeatureBlock'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    //document
    productType,
    categoryType,
    brandType,
    promoType,
    shoppableLookType,
    storyType,
    pageType,
    // Blocks
    heroBlock,
    promoBannerBlock,
    shoppableLookBlock,
    productGridBlock,
    featuredStoriesBlock,
    splitFeatureBlock,
  ],
}
