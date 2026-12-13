<img src="favicon.svg" alt="Nobody Counts Us logo: four tally strokes and a dotted fifth" width="72">

# Nobody Counts Us

**What happens to surrogacy-born children after the headlines.**

An open count of people born through surrogacy, and a finder for the records about their birth. Built in 24 hours for the Blind Spot Hackathon, 12–13 December 2026.

- **Try it:** https://diego-daponte.github.io/nobody-counts-us/
- **Team:** Co-Authored (one member)
- **Member:** Diego d'Aponte Semernin, The American School in London

## How this connects to the key phrase

Surrogacy reaches the headlines when a law passes, a ban is announced or a war breaks out, and then the news moves on. The children grow up after the headlines, uncounted, with the records of their birth scattered across courts, registries and clinics in more than one country.

## Why this matters

Knowing where you come from is treated as a right in the UN Convention on the Rights of the Child (articles 7 and 8). For people born through surrogacy, the decisions about what is recorded are made before they can speak, and the records end up in different places with different rules.

My estimate is that about 220,000 people worldwide have been born through surrogacy (plausible range 140,000 to 400,000). About 129,000 are under 12, about 74,000 are aged 12 to 25 and about 17,000 are over 25. No country counts them. The group is growing: about 12,000 are born each year now, compared with about 1,300 a year in 2000.

It is a small group compared with the biggest problems in the world. I think it still matters because it affects each person deeply, it is growing, and the fix is cheap: the fix is information.

## Who else is working on it

In summer 2026 I spent five weeks logging every organisation, book, paper and policy I could find. I found help for parents, agencies and lawyers, and almost nothing written by or for the young people themselves.

- No country counts people born through surrogacy. A few publish related numbers (court orders, clinic treatments).
- The one UK study I found with surrogacy-born children's own voices (Children's Voices in Surrogacy Law, 2023) included seven of them.
- Donor-conception registers and groups exist and are a good model, but they do not cover surrogacy records.
- Two specialist surrogacy lawyers told me they did not know of anyone else doing this.

## Why 24 hours is enough, and the next step

The tool is three data files and one page that reads them. The facts come from the legal map I had already researched, so the 24 hours went on turning it into open data, building the finder, and showing honestly which parts are checked and which are not.

Next step: add one place at a time, each checked by a lawyer before it is marked as reviewed, and add a source to every line.

## What it does

1. **After the headlines.** Three moments when surrogacy was front-page news, and what was left unanswered for the children.
2. **The count.** An estimate of everyone born through surrogacy, at every age: by place of birth with low, central and high values and a label for how strong the evidence is; by age; and for families in English-speaking countries. The method, the figures I rejected, the limitations and 23 sources are on the page.
3. **The records.** Choose where you were born and where your family lives. See which records exist and, where known, who holds them, the age you can ask and how to ask. Each entry says whether a lawyer has reviewed it.
4. **What we don't know yet.** A table of every gap in the data.

## What it cannot do yet

- It covers 66 places: England and Wales, Scotland, Northern Ireland, Jersey, Guernsey and the Isle of Man; all 50 US states and Washington DC; Italy; and Australia's eight states and territories. Every other country is missing.
- Only four places are fully reviewed by a lawyer (Scotland, Jersey, California, Italy). England and Wales is reviewed with parts still being checked. The rest are checked against public sources only, and each entry says so.
- Five US states have only a short entry.
- The legal entries were reviewed by lawyers as whole pages. They do not yet cite a source for every line.
- The count is an estimate with wide ranges. About 95,000 of the 220,000 rests on records; the rest rests on estimates, and the largest uncertainty is countries that keep no records.
- Nobody born through surrogacy has tested it yet apart from me.
- English only.
- It is information, not legal advice.

## How to run it

It is a static site with no build step.

1. Download or clone this repository.
2. Start any local web server in the folder, for example `python3 -m http.server 8000`.
3. Open `http://localhost:8000` in a browser.

(Opening `index.html` directly from the file system does not work in most browsers, because the page loads its data files with `fetch`.)

## Files

| File | What it is |
|---|---|
| `index.html` | The page |
| `styles.css` | The styling |
| `favicon.svg` | The logo, used as the browser-tab icon |
| `app.js` | Builds the page from the data files |
| `data/headlines.json` | The three headlines, with sources |
| `data/counts.json` | The estimate by place of birth and by age, with method, limitations and sources |
| `data/records.json` | The records by place, with review status and open questions |

## The data

Each place in `records.json` has: a review status, the date it was last checked, who decided legal parenthood, where the law stands, a list of records (what it shows, who holds it, the age you can ask, how to ask, conditions, caveats), a note about crossing a border, what might change, and a list of open questions. Most of those notes are about being born abroad; the US ones are about the opposite case (born in the US, family abroad), and `note_direction` at the top of the file says so, so the page puts each note under the right heading. A value that is not known is written as `"unknown"` and shown on the page as "Not known yet". It is never left out or guessed.

## Privacy

The page stores nothing and sends nothing. There are no cookies, no analytics and no forms that leave the browser.

## Credits

**AI tools.** I built the code, the data files and the first drafts of the text vibe-coding with Claude (Anthropic), used in the Claude desktop app. I directed the work, chose what to build, checked it against my sources, research and edited the text. In the demo video the voice and the picture are mine, recorded by me. I instructed Claude to record the screen on the live site from my shot list, timed it to my voice, and added the captions and the pointer. A log of what was asked and what was kept is in `AI_LOG.md`.

**Earlier work.** The research behind the data was done for my project Co-Authored (co-authored.org, in private beta) between July and December 2026: a legal map of surrogacy records, reviewed in part by lawyers, and an estimate of how many people have been born through surrogacy (working paper, version 2, updated on 12 December 2026 for the Blind Spot Hackathon). I declared this to the organisers on 1 December 2026 and they approved its use on 10 December 2026. No code existed before kickoff.

**Planning.** Before the event I prepared a draft plan with different ideas before the key phrase was disclosed on 12 December 2026 in the live zoom call. This was declared in the same email.

**Libraries and assets.** No libraries. The site uses plain HTML, CSS and JavaScript and system fonts. The one asset is the logo (`favicon.svg`, also drawn in the page header): I instructed Claude to draw several options and I chose the tally, four counted strokes and a fifth that is only dots. Data sources are listed in the data files and on the page.

**Licence.** Code: MIT. Data and text: CC BY 4.0.
