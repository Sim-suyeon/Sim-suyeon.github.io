import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 노트 하나 = 마크다운 파일 하나. 폴더 구조가 그대로 행성과 위성이 된다.
const notes = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date().optional(),
    draft: z.boolean().optional(),
  }),
});

export const collections = { notes };
