import { toHTML } from '@portabletext/to-html';
import type { PortableTextBlock } from '@portabletext/types';
import { urlForImage } from './image';

const components = {
  marks: {
    link: ({ value, children }: { value?: { href?: string; openInNewTab?: boolean }; children: string }) => {
      const href = value?.href ?? '#';
      const target = value?.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${href}" class="text-violet-lt underline hover:text-white"${target}>${children}</a>`;
    },
  },
  types: {
    image: ({
      value,
    }: {
      value?: { asset?: { _ref?: string }; alt?: string };
    }) => {
      const src = value?.asset ? urlForImage(value, { width: 960 }) : undefined;
      if (!src) return '';
      const alt = value?.alt ?? '';
      return `<figure class="my-8"><img src="${src}" alt="${alt}" loading="lazy" decoding="async" class="w-full rounded-xl" width="960" /></figure>`;
    },
  },
};

export function portableTextToHtml(blocks: PortableTextBlock[] | undefined | null): string {
  if (!blocks?.length) return '';
  return toHTML(blocks, { components });
}
