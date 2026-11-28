import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
const schema=z.object({title:z.string(),date:z.coerce.date().optional(),tags:z.union([z.string(),z.array(z.string())]).optional(),categories:z.union([z.string(),z.array(z.string())]).optional(),series:z.string().optional(),slug:z.string().optional(),mathjax:z.boolean().optional()});
export const collections={
 posts:defineCollection({loader:glob({base:'./source/_posts',pattern:'*.md'}),schema}),
 drafts:defineCollection({loader:glob({base:'./source/_drafts',pattern:'*.md'}),schema})
};
