# Magnolia by the Beach – website

A static website (plain HTML/CSS/JS, no build step) with an admin panel for editing text and photos.

```
index.html            Home page
page.html             Template for every other page (page.html?p=about, page.html?p=events, ...)
css/style.css         All styling (colours and fonts are at the top)
js/main.js            Builds the pages from the content files
data/site.json        Logo, menu, phone numbers, WhatsApp, address, Instagram, Facebook, footer
data/home.json        Everything on the home page
data/pages/*.json     About Us, Events and any page you add later
images/               Photos (new uploads from the admin go to images/uploads/)
admin/                The admin panel (Sveltia CMS) and its settings, config.yml
preview.bat           Double-click to preview the site on this computer
design/mockup.jpg     The original design
```

The photos included now are cut from the design mockup, so they are low resolution.
Replace them with real photos from the admin panel.

---

## 1. Preview on your computer

Double-click **preview.bat** (Node.js must be installed). The site opens at http://localhost:8080.

> Opening `index.html` by double-clicking will not work. Browsers block the content files
> unless the site comes through a web server, which preview.bat provides.

## 2. Edit text and photos (admin panel)

### Option A: on this computer (no account needed)
1. One time only: make this folder a Git repository. Install Git, then run `git init` in this folder.
2. Double-click **preview.bat**, then open **http://localhost:8080/admin/** in **Chrome or Edge**.
3. Click **Work with Local Repository** and select this `Magnolia` folder.
4. Edit and click **Save**. The files in this folder are updated. Refresh the site to see the changes.
5. Upload the folder to your web host again to publish.

### Option B: online, from anywhere (recommended once the site is live)
1. Create a GitHub account and a repository (for example `magnolia`), then upload this folder to it.
2. In `admin/config.yml`, `repo:` is already set to `spoortifitanalyze/Magnolia`.
3. Host the repository for free on **Netlify**, **Cloudflare Pages** or **GitHub Pages**. Each one rebuilds the site automatically when the repository changes.
4. Open `https://your-site/admin/` → **Sign In Using Access Token**, and paste a GitHub
   *fine-grained personal access token* with **Contents: Read and write** permission for that repository.
   Every save goes live within about a minute.

## 3. What you can change in the admin panel

| Section | What it controls |
|---|---|
| **Site settings** | Name and tagline, an optional logo image, **Book Now** button link, **menu** (add, hide or reorder items and drop-downs), phone numbers, WhatsApp number, address, **Instagram and Facebook links**, footer |
| **Home page** | A list of **sections**. You can edit, rename, reorder, hide, delete and add sections (details below) |
| **Pages** | About Us, Events, and **New Page** to create more |

**Social media:** fill in the Instagram or Facebook link in *Site settings → Social media*. Its icon then
appears in the *Follow Us* box, the footer and on contact sections. Leave a link empty to hide that icon.
Facebook is empty at the moment.

### Working with sections (home page and every other page)
- **Edit or rename:** click a section and change its *Heading*. The label in the list updates to match.
- **Reorder:** drag a section up or down.
- **Hide:** switch off *Show on website*. The section is kept but not shown.
- **Delete:** use the section's menu (⋮) → *Remove*.
- **Add:** click *Add section* and pick a type: big top banner, About, Rooms, Experience, **Photo gallery**,
  **Video**, Food/feature, Plan your stay, Page banner, Text, Text with photo, Numbers, Cards, Events list,
  Tick list, Call to action box, Contact details + map.
- **Menu links to a section:** each section has a *Link name* (e.g. `gallery`). A menu item with the link
  `index.html#gallery` jumps straight to it.
- A *Food/feature* section placed right next to a *Plan your stay* section shows side by side with it.

### Gallery
Home page → *Gallery* section → *Photos* → add 5 or 6 photos. Five photos give one large photo plus four
small ones; six photos give two rows of three. Visitors can click a photo to open it full screen, then swipe
or use the arrow keys to move between photos. Uploaded photos are resized to HD (at most 2560 px) and saved
as WebP, so photos straight from a phone stay sharp and still load quickly.

### Video in "Beach & Experience"
Home page → *Experience* section → **Show a photo or a video?**
- **Video I upload:** choose an MP4 file. It plays silently on a loop, and visitors can tap the speaker
  button to turn the sound on. Keep it short (10–30 seconds) and **under 50 MB**, because GitHub refuses
  files over 100 MB. The *Photo* is shown while the video loads.
- **YouTube video:** paste a YouTube link. Use this for longer videos.
- **Photo:** shows the photo only.

To show a video with play controls anywhere else, add a **Video** section.

## 4. Adding a new page (e.g. Offers, Weddings)
1. Admin → **Pages** → **New Page**. Give it a title (for example "Gallery") and add sections:
   *Page banner, Text, Text with photo, Numbers, Cards, Photo gallery, Events list, Tick list,
   Call to action box, Contact details + map*.
2. Save. Its address is `page.html?p=gallery` (the title in lower case, with spaces turned into `-`).
3. Admin → **Site settings → Menu** → add an item with link `page.html?p=gallery`.

**Events:** add events in *Pages → Events*. They are sorted by date automatically, and past
events move to a "Past events" list (or are hidden if you switch that off).

## 5. For developers
- To add a new section type, add a renderer to `BLOCKS` in `js/main.js` and a matching entry
  under `types: &blocks` in `admin/config.yml`.
- Colours and fonts are CSS variables at the top of `css/style.css`.
- Content is loaded in the browser with JavaScript. That suits a resort site well, though search
  engines see the content slightly later than they would with plain HTML pages.
