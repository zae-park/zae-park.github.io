import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { DEFAULT_LANG, LANGS } from './lib/i18n';
const schema=z.object({lang:z.enum(LANGS).default(DEFAULT_LANG),translation_key:z.string().trim().min(1).optional(),updated:z.coerce.date().optional(),image:z.string().optional(),interactive_figures:z.array(z.string()).optional(),title:z.string(),date:z.coerce.date().optional(),tags:z.union([z.string(),z.array(z.string())]).optional(),categories:z.union([z.string(),z.array(z.string())]).optional(),project:z.string().trim().min(1).optional(),project_url:z.string().url().optional(),project_service_url:z.string().url().refine(value=>new URL(value).protocol==='https:', 'Public service URLs must use HTTPS').optional(),project_service_label:z.string().trim().min(1).optional(),project_description:z.string().optional(),series:z.string().trim().min(1).optional(),series_order:z.number().int().positive().optional(),series_group:z.string().optional(),series_group_title:z.string().optional(),summary:z.string().optional(),featured:z.boolean().optional(),slug:z.string().optional(),mathjax:z.boolean().optional()});
export const collections={
 posts:defineCollection({loader:glob({base:'./source/_posts',pattern:'{*,*/*}.md'}),schema}),
 drafts:defineCollection({loader:glob({base:'./source/_drafts',pattern:'{*,*/*}.md'}),schema})
};
