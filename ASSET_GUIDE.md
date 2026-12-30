# Adding artwork

## With Sanity Studio

1. Open `/studio` and sign in with a Sanity account invited to the project.
2. Open Projects and create a document. Set its title, generate a unique slug, and select a category and source.
3. Add images or video under Media. Put the cover first and write descriptive alt text for each item.
4. Add verified details, set the featured flag and display order as needed, and enable Visible on website.
5. Publish the document. A published document with visibility disabled stays out of the public gallery and detail routes.
6. In Site profile, edit the biography, contacts, tools, skills and experience entries. Related project slugs connect journey cards to project pages.

Unpublish or delete a document in Studio to remove it from the site. Sanity drafts require a paid plan or dataset configuration that supports drafts. Studio access is controlled by Sanity project membership.

## Local starter content

Without Sanity configuration, project data lives in `src/data/projects.json` and profile defaults in `src/config/profile.ts`. Add optimized files under `public/assets` and use paths such as `/assets/new-work.webp`. This mode is file-based and does not provide a writable admin.

The original ZIP remains untouched. The inventory lists the source entries and their display copies. Review uncertain categories, titles and groupings before publishing.
