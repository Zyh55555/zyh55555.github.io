# Yiheng Zhong

Personal website for biomedical machine learning research at Yale University.

## Preview

Open `index.html` in a browser. The CV link opens `cv.html` in a new tab. No package manager or build step is needed.

## Publish on GitHub Pages

1. Use a repository named `zyh55555.github.io` on the Zyh55555 account. For another account, substitute that account’s lowercase username.
2. Place the contents of this folder at the root of the main branch. Keep the images folder intact. The entry point is `index.html`.
3. In the repository settings, select **Pages**, choose **Deploy from a branch**, then **main** and **/(root)**. Save.
4. After deployment, use the address shown in Pages settings. The default for this account is `https://zyh55555.github.io/`.

## Maintain

- Edit the biography, appointments, awards, and research entries in `index.html`. Each publication has a comment with its short name.
- For a new paper, copy a similar article and give it a unique ID. Match its detail button’s aria-controls attribute to the detail panel ID. Use the class `paper published` for accepted or published work and `paper review` for submissions. Set `data-selected` to `1` for featured work and `0` otherwise.
- Filter counts update automatically. Check the fallback labels in the HTML and add a BibTeX template only when there is a public bibliographic record. Keep the CV in sync by editing `cv.html`. The CV uses `cv.css` and the shared stylesheet and has no PDF dependency.
- The layout lives in `style.css`. The filters, navigation and detail buttons use `main.js`.

## Images

The profile photograph is in `images/yiheng-zhong.webp`. The homepage uses a silent, stabilized three-second video of Yale Old Campus in autumn. Edit the postcard caption in `index.html` and the desktop frame and mobile placement in `style.css`. The static poster is displayed for visitors who prefer reduced motion. The four selected publications use the original figures from the papers and project page. Each preview opens a larger view.

- `segmentation.webp` — [PG-SAM](https://doi.org/10.1109/BIBM66473.2025.11356599), Figure 2.
- `memory.webp` — [WorldMemArena](https://worldmemarena-mem.github.io/), Action–World Interaction Loop overview.
- `stability.webp` — [SAIF](https://arxiv.org/abs/2603.13533), Figure 2.
- `contrastive.webp` — [Neighbor Does Matter](https://doi.org/10.1609/aaai.v39i7.32776), Figure 2.

## Education

The Yale and XJTLU shields are decorative illustrations beside the corresponding degree entries. The Yale shield appears in brown and the XJTLU shield in black. This personal page has no institutional endorsement.

- [Yale shield and motto](https://freebiesupply.com/logos/yale-bulldogs-logo-2/)
- [XJTLU shield](https://vismatrix.cn/mall/index/goodsinfo.html?id=451)

## News, stories and appearance

Keep the five newest items in the first list in #news. Put older entries in the disclosure below. Use the article ID as the link target for a research update. Keep arXiv and conference metadata distinct if the versions differ.

The homepage and CV share the theme preference and copy controls. The Suzhou field visit is listed under the external mentor program in Experience. Beyond Research includes the Aranya installation, a CELN workshop, Clumsy and two photographs from D3022. Photo buttons reuse the paper figure viewer. The 1200 × 630 preview uses a still from the campus loop. When moving domains, change the canonical, Open Graph and social image URLs on both pages and the public-host check in main.js.

## Visitor statistics

The public homepage loads a Flag Counter image for country-level visits and page views. It is disabled for local previews and when the browser signals Do Not Track or Global Privacy Control. The map is omitted if the provider fails to load. The atlas filter is a display treatment. Hover or focus the map to see its original colors. No external analytics JavaScript runs. The counter starts with deployment and does not include historical traffic.
