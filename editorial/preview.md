# Preview

Single Pages deployment: main at /, dev at /dev/. The workflow builds main with the existing generator until the migration is merged, and dev with the custom Python generator. Legacy master remains a backup. No PAT, extra repo, or manual deployment. Environment allows main/dev per owner configuration.

New unapproved articles are stored in source/_drafts and appear only in preview. Move approved articles to source/_posts before a release. Preview is public; noindex is not access control. Run python -m pip install -r requirements.txt, python sitegen/build.py --preview --output public-preview, python sitegen/check.py public-preview --preview. Check Actions and live URLs before reporting success.
