import { defineQuery } from 'next-sanity';

const PRODUCT_MODAL_PROJECTION = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  sku,
  price,
  compareAtPrice,
  inStock,
  shortDescription,
  description,
  tags,
  "brand": brand->{ _id, name, "slug": slug.current },
  "categories": categories[]->{ _id, title, "slug": slug.current },
  images[]{
    _key,
    alt,
    asset->{ _id, url, metadata { lqip, dimensions } }
  },
  variants[]{
    _key,
    name,
    sku,
    priceOverride,
    inStock
  }
`;

export const PAGE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[_type == "page" && slug.current == $slug][0]{
    _id,
    title,
    "slug": slug.current,
    sections[]{
      _key,
      _type,

      // 1. Hero Block
      _type == "heroBlock" => {
        eyebrow,
        headline,
        subheadline,
        primaryCtaLabel,
        primaryCtaHref,
        secondaryCtaLabel,
        secondaryCtaHref,
        image { alt, asset->{ _id, url, metadata { lqip, dimensions } } }
      },

      // 2. Promo Campaign Banner Block
      _type == "promoBannerBlock" => {
        "promo": promo->{
          _id,
          title,
          "slug": slug.current,
          badgeText,
          tagline,
          isActive,
          bannerImage { alt, asset->{ _id, url, metadata { lqip, dimensions } } },
          mobileBannerImage { alt, asset->{ _id, url, metadata { lqip, dimensions } } }
        }
      },

_type == "promoBannerCarouselBlock" => {
        heading,
        autoplay,
        intervalSeconds,
        showCountdown,
        "slides": coalesce(
          slides[]->[isActive == true]{
            _id,
            title,
            "slug": slug.current,
            badgeText,
            tagline,
            isActive,
            endsAt,
            bannerImage { alt, asset->{ _id, url, metadata { lqip, dimensions } } },
            mobileBannerImage { alt, asset->{ _id, url, metadata { lqip, dimensions } } }
          },
          *[_type == "promo" && isActive == true] | order(_createdAt desc){
            _id,
            title,
            "slug": slug.current,
            badgeText,
            tagline,
            isActive,
            endsAt,
            bannerImage { alt, asset->{ _id, url, metadata { lqip, dimensions } } },
            mobileBannerImage { alt, asset->{ _id, url, metadata { lqip, dimensions } } }
          }
        )
      },

      _type == "countdownTimerBlock" => {
        label,
        endsAt,
        ctaLabel,
        ctaHref,
        expiredBehavior,
        expiredMessage,
        linkedPromo->{
          _id,
          title,
          "slug": slug.current
        }
      },

      // 3. Shoppable Look Showcase Block (dereferences full outfit + stacked products)
      _type == "shoppableLookBlock" => {
        heading,
        "looks": looks[]->{
          _id,
          title,
          "slug": slug.current,
          stylistNote,
          heroImage { alt, asset->{ _id, url, metadata { lqip, dimensions } } },
          items[]{
            _key,
            partLabel,
            hotspotX,
            hotspotY,
            "product": product->{ ${PRODUCT_MODAL_PROJECTION} }
          }
        }
      },

      // 4. Product Grid Block (handles manual, category, or promo sources)
      _type == "productGridBlock" => {
        heading,
        subheading,
        sourceType,
        maxItems,
        "resolvedProducts": select(
          sourceType == "manual" => products[]->{ ${PRODUCT_MODAL_PROJECTION} },
          sourceType == "category" => *[_type == "product" && references(^.category._ref)][0...16]{ ${PRODUCT_MODAL_PROJECTION} },
          sourceType == "promo" => promo->products[]->{ ${PRODUCT_MODAL_PROJECTION} }
        )
      },

      // 5. Featured Stories Block
      _type == "featuredStoriesBlock" => {
        heading,
        "stories": stories[]->{
          _id,
          title,
          "slug": slug.current,
          excerpt,
          publishedAt,
          coverImage { alt, asset->{ _id, url, metadata { lqip, dimensions } } }
        }
      },

      // 6. Split Feature Block
      _type == "splitFeatureBlock" => {
        layout,
        heading,
        body,
        ctaLabel,
        ctaHref,
        image { alt, asset->{ _id, url, metadata { lqip, dimensions } } }
      }
    }
  }
`);

export const NAV_CATEGORIES_QUERY = /* groq */ `
  *[_type == "category" && !defined(parent)] | order(title asc) {
    _id,
    title,
    "slug": slug.current,
    description,
    "children": *[_type == "category" && parent._ref == ^._id] | order(title asc) {
      _id,
      title,
      "slug": slug.current
    }
  }
`;