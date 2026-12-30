# Ronnel Quistadio Torralba - Portfolio

Portfolio of Ronnel Quistadio Torralba, a web developer in Quezon City, Philippines. It sells outcomes, not stacks: every page leads with the problem, the solution and the result.

**Live site:** https://torralbaronnel-source.github.io/ronnel-portfolio/

## Design

- Light editorial look: porcelain background, bottle-green accent and ink text
- Newsreader for display type, Instrument Sans for body copy (loaded from Google Fonts with system fallbacks)
- Problem -> solution -> outcome framing on the home page, work page and every case study
- Stack details demoted to a collapsible "for the technically curious" panel and a secondary toolkit note

## What's inside

- Home: outcome-first hero with a project proof card, six services, four featured outcomes, process and working traits
- Work: five featured case studies with live screenshot slideshows, a video and motion showcase, plus the full app index grouped by audience
- Case studies: at-a-glance problem/solution/outcome, the problem, what was built, how it works, the outcome, FAQs, tools and sources
- About: background, education facts, working traits, current work, toolkit and recent updates
- FAQ: category filters over 19 client questions
- Contact: a four-line brief checklist, direct channels and what happens next
- Light-only theme; no dark mode, WebGL shaders, custom cursor or storage

## Stack

Plain HTML, CSS and vanilla JavaScript. No build step, no dependencies, no framework.

## Structure

```
index.html        Home - hero, services, featured outcomes, process and CTA
about.html        About, background, traits, toolkit and updates
work.html         Featured case studies and app index
faq.html          FAQ with category filters
contact.html      Contact channels and next steps
ucc-spin-and-win.html            Case study: UCC Spin & Win
nextlevelpanel.html              Case study: NextLevelPanel.Site
better-quezon-city.html          Case study: Better Quezon City
quezon-city-budget-portal.html   Case study: Quezon City Budget Portal
better-lgu-directory.html        Case study: Better LGU Directory
styles.css        All styles
script.js         Header state, mobile nav, screenshot slideshows and FAQ filters
404.html          Custom GitHub Pages 404
privacy.html      Privacy policy
terms.html        Terms of use
assets/           Portrait, project logos, screenshots, icons and OG image
robots.txt        Crawler rules + sitemap
sitemap.xml       Sitemap with image entries
llms.txt          AI-crawler summary
site.webmanifest  Web app manifest
```

## Local development

Serve the folder with any static server, for example:

```sh
python -m http.server 8123
```

Then open http://127.0.0.1:8123/.

## Deployment

Deployed with GitHub Pages from the `main` branch root. If the repository is renamed or moved to a custom domain, update the canonical origin and absolute paths in:

- every generated HTML page (and the scripts used to build them)
- `sitemap.xml`
- `robots.txt`
- `llms.txt`
- `404.html`

## Contact

- Email: torralbaronnel@gmail.com
- Mobile: +63 976 293 1773
- GitHub: [@torralbaronnel-source](https://github.com/torralbaronnel-source)
- Facebook: [ronnelqt](https://www.facebook.com/ronnelqt)
