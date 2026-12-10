# Personal Website

![Homepage header: Ryan Carnegie, software developer](header.jpg)

**Live site: [ryancarnegie1.web.app](https://ryancarnegie1.web.app)**

My portfolio site, hand-built in plain HTML, CSS and JavaScript with no frameworks or templates. It's mobile-first, and every effect on it is my own code.

## Features

- **Layered parallax.** The banner photo, the drifting clouds and the headline each scroll at a different speed. The headline also fades out as you scroll. The page background, the mid-page quote band and the footer each have their own subtle depth, with speeds tuned by hand.
- **Floating clouds.** CSS keyframe animations, with a separate faster, brighter set for phones.
- **Mobile-first layout.** Built for small screens first, then widened with media queries. Tested down to 360 px.
- **Projects.** Featured cards for GammaScope, Strata, Ultima IX and KingdomNL, plus a web design section.
- **Strata in the browser.** My C++ synthesizer, ported to JavaScript with the Web Audio API so visitors can play it on the page with a mouse, keyboard or touch.
- **GammaScope case study.** A page with screenshots, a data-flow diagram, key design decisions, and the Go backend work in progress.
- **Web design gallery.** Screenshots of client and personal sites in a masonry layout. Links from the homepage land on the right project even while images are still loading.
- **Small touches.** The nav highlights the section you're reading, the footer year updates itself, there's a link preview for sharing, and a custom 404 page.

## Built with

- HTML, CSS, JavaScript (no frameworks)
- Web Audio API (the Strata synth)
- Firebase Hosting

## Structure

```
index.html            homepage
html/
  projects.html       web design gallery
  gammascope.html     GammaScope screenshots and case study
  strata.html         playable Strata synth
  resume/             resume PDF
css/style.css         all styles, mobile-first
scripts/script.js     parallax, active nav, gallery scrolling, footer year
images/               photos and project screenshots
404.html              not-found page
```

## Run it locally

Open `index.html` in a browser. No build step needed.

To deploy (requires the Firebase CLI):

```
firebase deploy --only hosting
```

## Previous version

The original version of this site is preserved on the [`old-site`](https://github.com/ryancarnegie/Personal-Website-v2/tree/old-site) branch.
