# Preview

Single Pages deployment: main at /, dev at /dev/. The workflow builds main with the existing generator until the migration is merged, and dev with the Astro generator. Legacy master remains a backup. No PAT, extra repo, or manual deployment. Environment allows main/dev per owner configuration.

New unapproved articles are stored in source/_drafts and appear only in preview. Move approved articles to source/_posts before a release. Preview is public; noindex is not access control. Run npm install, npm run build:preview, BLOG_PREVIEW=1 npm run check. Check Actions and live URLs before reporting success.
