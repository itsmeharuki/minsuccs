# Website content and image uploads

The public website reads CMS-authored data through application content contracts. Department names, logos, campus background, homepage copy, dean details, statistics, navigation, contact details and footer content are no longer maintained in React constants. Functional controls such as Sign in, Search, Next and form validation remain application UI.

## Where to edit

| Website feature | CMS location | Public output |
| --- | --- | --- |
| University/college names, short names, logos, campus background | Website settings → Identity | Public header/footer, homepage, sign-in and registration branding; department logo also supplies the browser icon |
| Homepage heading, introduction (also search description), people photo, buttons, quick links, portal banner | Website settings → Homepage | Homepage |
| CCS Facebook video link, video heading and thumbnail | Website settings -> CCS video | Featured homepage video; blank link hides the section |
| Dean name, position, photo and message | Website settings → Dean message | Homepage, when Show dean message is enabled and a message is present |
| Statistic labels and values | Website settings → Statistics | Homepage, when Show statistics is enabled |
| Address, email, phone and map link | Website settings → Contact | Contact page |
| Navigation and footer groups/copy/legal links | Website settings → Navigation and footer | Public navigation and footer |
| About, contact, privacy and accessibility copy | About & pages; matching slug | Corresponding information page |
| Listing titles/introduction/body | About & pages; slug programs, faculty, announcements, news, events or gallery | Corresponding listing; programs/news also feed homepage introductions |
| Faculty name, position, photo, summary and biography | Faculty | Faculty cards and profile detail |
| Program descriptions and optional cover | Programs | Program cards/details |
| News/announcement title, summary, body and optional cover | News / Announcements | Homepage, listings and details according to publication/audience |
| Event cover, start/end, venue and description | Events | Event listing/detail; detail shows date and time in Asia/Manila |
| Album cover, description and up to 24 ordered photos | Gallery | Album cards and public photo grid |

On a narrow screen, use the three-dot menu beside the Website settings tabs to open tabs that do not fit, including Navigation and footer.

## Faculty photos and covers

1. Open Faculty → Create Entry, or an existing profile.
2. Use Title for the full name; fill Position, Short summary and Body (biography).
3. Upload or select a Faculty photo. Use Image description for entry-specific alt text. Without it, the reader uses the asset's alt text, then the entry title.
4. Save Draft, or enable Published and choose Save & Publish. A draft profile stays out of public listings and direct detail routes.

The same cover-image control is available on the other collections. In a single-image field, remove the existing selection before uploading a replacement. Removing a selection does not delete the file. The native asset editor can manage alt text and captions; gallery captions appear under their photos.

## Statistics counters

Statistics labels and target numbers are editable under **Website settings → Statistics**. Enable **Show statistics**, edit each row's **Label** and **Value**, then save. Counters show zero for 300ms, then update every 300ms in up to ten steps. Each update has a 220ms upward motion blur that settles clearly. Small figures count one by one (0, 1, 2, 3). Visibility is measured on scroll, resize and browser restoration; leaving the readable viewport resets counters for the next return. Reduced-motion visitors see the final values immediately. These are editorial figures, not live counts of private academic records.

## Homepage people photo

The homepage people photo is managed in Website settings → Homepage. The supplied `public/images/ccs model.png` has a transparent, optimized waist-up derivative; `npm run images` rebuilds it and initialization copies it into the editorial library without replacing existing files. A shared full-width cream gradient blends its lower edge into the campus background without changing the original image. Use a transparent PNG/WebP framed at the waist for replacements. Clear the selection to hide it. Desktop places the photo on the right; mobile stacks it below the introduction and buttons.

## Featured homepage video

Open **Website settings → CCS video** and edit **CCS Facebook video link** and optional **Video heading** and **Video thumbnail**, then save. The thumbnail uses an uploaded website image and falls back to the supplied campus photo when empty. It remains visible until playback starts. Changes reach the homepage through SiteContentReader immediately; later link changes need no frontend edit or build. Clearing the link hides the complete section. The initial supplied reel is https://www.facebook.com/reel/909640301869455.

Only HTTPS Facebook reel/video/watch links with a numeric video ID are accepted. Links are normalized before reaching React; arbitrary iframe HTML, other hosts, credentials and custom ports are rejected. Imported invalid values fail closed. These public editorial settings use existing CMS-admin-only access and settings auditing.

The player uses Meta's official JavaScript SDK (v26.0), requests autoplay, and explicitly mutes before requesting playback when ready. Visitors can enable sound using the player's controls. Browser settings, Facebook privacy/availability and mobile provider behavior can still require a tap. The SDK player seeks to zero and plays again whenever the video finishes. A standard muted iframe remains available if the SDK cannot load; this fallback cannot provide SDK-driven looping. Videos remain hosted by Facebook; no video download, copied video or new media storage is added. Thumbnail uploads use the existing editorial image validation and storage. See [Meta's player API](https://developers.facebook.com/docs/plugins/embedded-video-player/api/) and [browser autoplay rules](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).

Production globals are preserved during deployment. Existing installations can have a blank video URL even after the player and new fields are deployed. Save the intended link once under Website settings -> CCS video; an intentionally cleared link must continue to hide the section. Never overwrite other Website settings with a local globals file.

## Dean message

Open Website settings → Dean message. Edit the name, position, photo and message, enable Show dean message, then Save. A message and name are required when enabled. The supplied portrait/name were moved from the existing site; the temporary lorem ipsum message was removed. The section starts disabled until an approved message is entered. Disabled dean content is omitted from public page props, not merely hidden with CSS.

Website settings are shared configuration: saving applies changes immediately. They do not have the entry draft/publish workflow. Faculty, news, events and other collection entries retain draft, schedule, audience, expiry and archive rules. Turning off Show statistics also removes statistic rows from public props.

## Gallery albums

Open Gallery → Create Entry. Fill the title, summary and description, optionally choose a cover, then upload/select Gallery photos. Drag photos to reorder them; use the asset controls to set alt text/captions. Publish the entry to show its album on the website. The first photo becomes the listing cover when no separate cover is selected. The detail view displays every selected photo once.

## Upload and storage boundary

- Native Statamic Assets fields handle uploads, selection, metadata and previews. There is no second media editor.
- The server accepts JPG/JPEG, PNG and WebP, up to 5 MB and 6000 × 6000 pixels per file. Other files, including SVG and executable uploads, are rejected.
- Only the single CMS admin can upload/edit website images or website settings. Student, fines and Laravel super-admin roles cannot use these CMS endpoints. Asset-container/schema/folder configuration remains locked.
- The `ccs_media` container points only to `storage/app/public/editorial`, exposed by `public/storage`. It does not point at student avatars, private storage, logs or account files.
- This is a public editorial image library. Unpublishing an entry hides its content/reference; it does not make an already uploaded image URL private. Do not put private academic documents in this library.
- Docker keeps images and asset metadata in its persistent storage volume; CMS entries/globals remain in the content bind mount. Back up both together. A second native installation has separate media storage, just as it has a separate database.

## Initialize and move installations

Native setup, after migrations/schema checks and storage linking:

```bash
php artisan statamic:stache:clear
php artisan ccs:initialize-website
php artisan statamic:stache:warm
```

Docker runs initialization during startup. It copies missing supplied identity images without overwriting existing image files and moves the old public page copy into Pages once. Existing entries, including drafts with the same slug, are preserved. A private-content-directory marker prevents deleted starter pages from being recreated on every restart. This creates website configuration/copy, not sample student, fine, news or faculty records.

The canonical configuration is `content/globals/site.yaml` plus `content/globals/default/site.yaml`; normal page/collection entries are under `content/collections`. Blueprints live under `resources/blueprints`. Do not overwrite live edits when deploying these files. Media files are runtime storage and must accompany their references during migration.

`SiteContentReader` and the content/image DTOs keep React independent of Statamic. The legacy relational editorial snapshot does not contain the newly authored globals or media references. A later pure-Laravel migration must export those settings, assets, references, captions and alt text and replace the reader binding before removing Statamic; there is no silent second settings source.

Native asset behavior follows the installed package and [Statamic Assets documentation](https://statamic.dev/fieldtypes/assets). Container upload validation is documented in [Statamic's asset guide](https://statamic.dev/frontend/assets).


## Page motion and loading feedback

Application pages share subtle viewport entrance effects through page-experience.js. Effects replay when sections return into view, keep content available when motion is disabled, and avoid moving a focused form. Skeletons are drawn as neutral, measured placeholder rectangles from the actual rendered component tree. Original DOM, gradients, photographs, colored buttons and form controls are not copied into the overlay. Text lines, foreground media, field positions and real panel borders determine the geometry automatically. Newly added UI is included without a second template. During GET navigation the existing page becomes a matching skeleton until the new page is ready; initial placeholders can appear once the component structure exists and real visible images/fonts are still pending. Only empty placeholder spans are rendered, with no visible text, field values or interactions. There is no visible loading label, fabricated card layout or artificial delay. Skeletons clear on completion/cancellation. It does not replace form submission feedback or fabricate a loading delay. Laravel staff pages share the same assets; native Statamic editors retain their own interface.


Docker Vite accepts both localhost and 127.0.0.1 on the configured app port. External public assets are watched for automatic browser reload so motion/skeleton script updates reach open development tabs. Native built assets are checked separately on port 8000.

## ITS officers

Open **CMS > Website content > ITS officers** (`/cp/globals/its`) using the CMS admin account. Each row owns its photo, name, position, year and section. Add officer, remove rows or drag rows into the desired public order, then save. The number of rows controls the number of cards (maximum 100, not fixed at ten). Blank photos use a neutral icon. Choose approved JPEG/PNG/WebP portraits through the existing media picker.

Use **Show officers page and navigation link** to control the public page and its automatic desktop/mobile navbar link. Hiding it preserves the roster; visiting a hidden page returns 404. An enabled page with no rows shows an availability message. **Show sample-data notice** clearly labels the ten included synthetic officers; disable that notice only after replacing the samples. Sample names and silhouettes do not identify real students or create accounts. Super admins, treasurers and students cannot edit the native CMS directory.

The versioned globals are content/globals/its.yaml and content/globals/default/its.yaml; its blueprint is resources/blueprints/globals/its.yaml. resources/its-officers.json and resources/officers/*.png supply the initial samples for existing installations through `php artisan ccs:initialize-website`. Initialization preserves existing officer rows, empty rosters, settings and image edits; approved sample assets are copied only when missing. Standard deployment already calls this initializer. There is no relational migration. Visitors open **ITS officers** in the navbar to reach `/its-officers`. The homepage does not display the grid.

## Replacing samples with the supplied ITS roster

The owner supplied 22 posters (including an adviser) in docs/itsofficers. Originals stay unchanged. resources/its-officers-supplied.json maps each poster to its transcribed name, position and cleaned square portrait. Only representative year/section values printed on the artwork are supplied; other class values remain blank. The CMS allows those optional fields to be filled later. Names and roles are editable text below portraits, not baked into the cleaned images.

After the code/media is installed, explicitly run `php artisan ccs:import-its-officers --replace` to replace the existing roster. This checks that all prepared portraits exist before changing the roster, copies missing public media, preserves the section heading and visibility setting, disables the sample-data notice, and saves a private copy of the prior global values under storage/app/private/its-imports. There is no automatic production overwrite on deployment. An ordinary `ccs:initialize-website` copies missing supplied image files and preserves existing officer edits and replacement images. To change a photo later, choose a new image through CMS > ITS officers and save.

Images were cleaned with AI-assisted inpainting; covered portions of clothing/background are reconstructed. Review the prepared portraits before publication, particularly the names as transcribed from the supplied artwork. No class assignment is inferred from a face or uniform. Media originals and prepared files remain separate for review.

The public ITS page uses a compact grid: leadership appears first, followed by officers, assistants, representatives and the adviser, retaining saved order within each group. Small complete portraits sit beside text on desktop and above text on phones. Adding officers through the CMS extends the grid; longer names and positions wrap without truncation.

Owner clarification: the compact ITS display retains the original connected leadership tree, centered President/Vice president and portrait-above-text cards. The flat-grid note above is superseded. Cards wrap within their position tier as screen width or roster size changes.

Laptop/desktop officer portraits and text are enlarged from 1024px; the full tree scrolls vertically. Phone card sizes remain unchanged.

## Research and Extension

Open CMS > Website content > Research & Extension to add/edit/delete activities. Select Research or Extension; enter title, summary and body; choose a cover and optional additional photos. Date conducted and venue are optional. Use Publication to schedule release, expire or archive an entry, and save as draft or publish. Only released, unarchived public entries appear at /research-extension; visitors can search and open each report.

Edit the page heading, summary and introduction in About & pages > Research & Extension. Edit the navbar link in Website settings > Navigation. Website initialization installs the supplied Project KUL-AI photo, intro, sample entry and link once. Later initialization preserves edits, hidden/deleted entries and navigation changes. The local marker is content/collections/.research-extension-initialized. Project KUL-AI's activity date and venue were not supplied, so they remain blank.

Docker stores editorial media in its own storage volume. After adding supplied sample assets, install them with docker compose exec --user www-data app php artisan ccs:initialize-website. Running as the web user keeps new image folders and their Statamic metadata writable. Selecting or removing a cover in the CMS controls whether it appears on the sample entry.

The About CCS page contains the owner-supplied Program Objectives, Program Goal, College Mission and College Vision. Edit these sections in CMS > About & pages > About CCS > Body. The plain-text body preserves heading and numbered-objective line breaks. Fresh installation defaults include the same copy.

The homepage foreground student portrait is hidden below 768px. The chosen CMS photo remains visible on tablet/desktop; mobile keeps the text, action buttons and campus background.
