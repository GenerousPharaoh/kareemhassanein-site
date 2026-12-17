# Work media

Every case study is shown through screenshots and short silent recordings of the client's site.
All seven cases were re-shot on 30 November 2026 from the sites as they stood that day.

## Where the captures live

Raw captures stay outside Git, on the capture workstation:

- `C:/Work/Portfolio/captures-2026-11-30/<case>/` holds `stills/`, `loops/` and, where a case has an
  older version to compare against, `before/`. The job that shot each case is `_jobs/<case>.mjs` in
  the same folder, and `_BRIEF.md` there is the capture standard.
- `C:/Work/Portfolio/captures-2026-10/` holds the earlier shoot. A few things still come from it:
  the "before" screens of Tax Relief Counsel, PhysioMax and Techniques Combat, and the Endorphins
  Google Maps listing. Entries in `scripts/work-assets.mjs` name it with `from`.
- `C:/Work/Portfolio/captures-2026-12-12/folio/stills/light/` holds the updated Folio captures.
  Use the local fictional demo in light mode. Capture Today, its Pay tab, the suggested role and
  Applications at 390 × 844 at 3x with 13 px top and 11 px bottom safe areas. Capture Today and
  Compare roles at 1440 × 900 at 2x. Keep real applicant information out of every capture.
- The capture tools (Playwright driving the installed Chrome headless, FFmpeg, sharp) are in
  `C:/Work/Portfolio/captures-2026-10/_tools`. `CAPTURE_ROOT` points them at a capture folder.

Desktop viewports are 1440 by 900 at two pixels per CSS pixel; phone viewports are 390 by 844 at
three. The capture browser blocks analytics and ad pixels, declines cookie consent where a site asks,
and never submits a form, books an appointment or checks out.

The Endorphins "before" screens come from the Internet Archive's Wayback Machine. The exact snapshot
behind each one is recorded in `endorphins/before/_sources.json` in the capture folder, and the
case's caption states the date.

## Homepage introduction

Run `node scripts/intro-assets.mjs` to rebuild the KinetiKare illustrations and the hand wrap. Set `KINETIKARE_PLATES` to override the source folder. The store uses the same mesh as the case index. Folio opens on the light Today screen. The Pay tab uses a 780 px wide crop of the second capture from y = 211 to 766 at CSS size. If the folder moves, update the crop and the matching inset in `Shortlist.module.css` together. The screen change uses the same `--tempo` setting as the handset. The file cover and pencil use the left and right edges of `public/identity/folio-1536.webp`. Check those crops in `Shortlist.module.css` when replacing that photograph.

## Homepage recordings

The homepage has its own cuts in `public/identity/reels/`. After changing the KinetiKare
atlas, Techniques Combat film strip or Folio phone captures, run `node scripts/home-reels.mjs`
after the case assets. This also rebuilds the first-frame stills and `src/content/home-reels.json`.
Check both ends of the atlas and shop clips for clean turns, especially if the shop footage
has changed. The trim points are frame numbers in the original capture. The Folio recording in Selected work
opens the top match from the shortlist and returns to it.

## From captures to the site

`scripts/work-assets.mjs` lists which captures the site uses and what each is called.
`npm run assets` (or `npm run assets -- <case>`) then:

- writes responsive AVIF and WebP stills to `public/work-media/<case>/`;
- joins every repeating recording end to start: the opening half second is dissolved over the tail,
  so a loop never cuts from its last frame back to its first, and its still is the frame it starts
  on. An opening sequence (marked `once`) is copied as it is, plays once and holds its last frame;
- writes small copies of every screen for the homepage wall to `public/work-media/wall/`;
- writes `src/content/media.generated.ts`, the registry the pages read.

`src/content/cases.ts` then names the media each case shows, with its description.
`node scripts/og/render.mjs` redraws the share image, which shows three of the screens.

## Re-shooting a case

```bash
cd /c/Work/Portfolio/captures-2026-10/_tools
export CAPTURE_ROOT=C:/Work/Portfolio/captures-2026-11-30
node shoot.mjs <case> [filter]   # stills
node loop.mjs <case> [filter]    # recordings
node review.mjs <case>           # contact sheet, to check every frame by eye
```

Then `npm run assets -- <case>` in this repository, and a look at the pages that use it.

The media route revalidates cached files after a deployment, so a re-shot capture can keep its name.

## Current recordings (17 December 2026)

Site recordings are taken frame by frame with a stopped page clock, not as screencasts. The standard
is `C:/Work/Portfolio/captures-2026-12-16/BRIEF.md`. Tax Relief Counsel and KinetiKare come from
`C:/Work/Portfolio/captures-2026-12-17` (`_tools/take.mjs`, `_tools/still.mjs`, `_jobs/`); set `TRC_BASE`
to take the Tax Relief Counsel homepage again when it changes. After replacing a homepage reel, raise
the `?v=` number in `Introduction.tsx`.
