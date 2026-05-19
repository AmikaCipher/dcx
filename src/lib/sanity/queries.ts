/**
 * GROQ queries — shared fragments for static generation & preview.
 */

/** Production: exclude draft IDs and unpublished scheduled posts */
export const PUBLISHED_FILTER = `
  !(_id in path("drafts.**"))
  && defined(slug.current)
  && defined(publishedAt)
  && publishedAt <= now()
`;

const imageFields = `
  asset->{
    _id,
    url,
    metadata { dimensions, lqip }
  },
  alt,
  hotspot,
  crop
`;

const seoFields = `
  seo {
    metaTitle,
    metaDescription,
    metaImage { ${imageFields} },
    canonicalUrl,
    noIndex
  }
`;

const ogFields = `
  openGraph {
    ogTitle,
    ogDescription,
    ogImage { ${imageFields} },
    ogType
  }
`;

const authorFields = `
  author->{
    _id,
    name,
    "slug": slug.current,
    role,
    bio,
    image { ${imageFields} }
  }
`;

const categoryFields = `
  category->{
    _id,
    kind,
    "slug": slug.current,
    title { en, th },
    description { en, th }
  }
`;

export const blogPostListProjection = `
  _id,
  _updatedAt,
  title,
  "slug": slug.current,
  excerpt,
  locale,
  publishedAt,
  mainImage { ${imageFields} },
  ${categoryFields},
  ${authorFields}
`;

export const blogPostDetailProjection = `
  ${blogPostListProjection},
  body,
  ${seoFields},
  ${ogFields}
`;

export const allBlogPostsQuery = `
  *[_type == "blogPost" && ${PUBLISHED_FILTER}] | order(publishedAt desc) {
    ${blogPostListProjection}
  }
`;

export const blogPostsByCategoryKindQuery = `
  *[_type == "blogPost" && ${PUBLISHED_FILTER} && category->kind == $kind] | order(publishedAt desc) {
    ${blogPostListProjection}
  }
`;

export const blogPostsByLocaleQuery = `
  *[_type == "blogPost" && ${PUBLISHED_FILTER} && locale == $locale] | order(publishedAt desc) {
    ${blogPostListProjection}
  }
`;

export const blogPostsFilteredQuery = `
  *[_type == "blogPost" && ${PUBLISHED_FILTER}
    && ($kind == null || category->kind == $kind)
    && ($locale == null || locale == $locale)
  ] | order(publishedAt desc) [0...$limit] {
    ${blogPostListProjection}
  }
`;

export const allBlogPostPathsQuery = `
  *[_type == "blogPost" && ${PUBLISHED_FILTER}] {
    "slug": slug.current,
    "category": category->kind,
    locale
  }
`;

export const blogPostBySlugPreviewQuery = `
  *[_type == "blogPost" && slug.current == $slug && locale == $locale && category->kind == $kind][0] {
    ${blogPostDetailProjection}
  }
`;

export const blogPostBySlugQuery = `
  *[_type == "blogPost" && slug.current == $slug && locale == $locale && category->kind == $kind && ${PUBLISHED_FILTER}][0] {
    ${blogPostDetailProjection}
  }
`;

export const allCategoriesQuery = `
  *[_type == "category"] | order(kind asc) {
    _id,
    kind,
    "slug": slug.current,
    title { en, th },
    description { en, th },
    ${seoFields},
    ${ogFields}
  }
`;

export const allAuthorsQuery = `
  *[_type == "author"] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    role,
    bio,
    locale,
    image { ${imageFields} }
  }
`;
