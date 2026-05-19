import type { StructureResolver } from 'sanity/structure';
import { SITE_CONTENT_PAGES } from './schemas/documents/siteContent';

export const structure: StructureResolver = (S) =>
  S.list()
    .title('DCX Content')
    .items([
      S.listItem()
        .title('Site content')
        .child(
          S.list()
            .title('Site content (English)')
            .items(
              SITE_CONTENT_PAGES.map((page) =>
                S.listItem()
                  .title(page.title)
                  .child(
                    S.documentList()
                      .title(page.title)
                      .schemaType('siteContent')
                      .filter(
                        '_type == "siteContent" && locale == "en" && page == $page',
                      )
                      .params({ page: page.value })
                      .canHandleIntent(
                        (_name, params) =>
                          params.locale === 'en' && params.page === page.value,
                      ),
                  ),
              ),
            ),
        ),
      S.divider(),
      S.listItem()
        .title('Form submissions')
        .schemaType('contactSubmission')
        .child(
          S.documentTypeList('contactSubmission')
            .title('Business inquiries')
            .defaultOrdering([{ field: 'submittedAt', direction: 'desc' }]),
        ),
      S.divider(),
      S.listItem()
        .title('Blog posts')
        .schemaType('blogPost')
        .child(
          S.documentTypeList('blogPost')
            .title('All posts (English)')
            .filter('_type == "blogPost" && locale == "en"')
            .defaultOrdering([{ field: 'publishedAt', direction: 'desc' }]),
        ),
      S.divider(),
      S.documentTypeListItem('category').title('Categories'),
      S.documentTypeListItem('author').title('Authors'),
    ]);
