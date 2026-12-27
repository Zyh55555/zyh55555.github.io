# Yiheng Zhong

Personal academic website hosted at [zyh55555.github.io](https://zyh55555.github.io/). The six documents are regular HTML pages with relative links. No build step or server-side framework is required.

| Page | Contents |
| ---- | -------- |
| `index.html` | Introduction, recent news, four featured papers, education and the visitor map |
| `publications.html` | Research focus, full bibliography, figures, filters, paper details and copyable BibTeX |
| `experience.html` | Education, research, internships and health informatics field visits |
| `honors.html` | Awards, reviewing, leadership and community service |
| `beyond.html` | Aranya, CELN, Clumsy and D3022 |
| `cv.html` | Printable online CV, opened in a new tab |

## Editing

- Open `index.html` locally or serve this folder as static files. Publish the repository root on the main branch in GitHub Pages.
- The six pages share `style.css` and `main.js`. Keep navigation links and the active page attribute in sync. The CV also uses `cv.css`.
- For a new paper, copy a similar article in `publications.html` and choose a unique ID. Use `paper published` for accepted papers and `paper review` for manuscripts. Set `data-selected` to `1` for featured papers. Update each details ID, its button and the citation. Link new items from Recent News with `publications.html#paper-id`.
- Keep the four home page selections in sync with the bibliography. Use the `featured-` ID prefix on the home page. Update the total in the home page link and fallback button counts. Keep both Education sections and the CV in sync when an appointment changes.
- The script at the top of the home page routes old fragment links to the corresponding full page. Preserve old IDs, including paper IDs, when editing. Filters can be linked with `?filter=published`, `?filter=review` and `?filter=selected`.
- The five most recent news items appear above the expandable archive. Use the same theme preference on each page. When moving to a custom domain, update canonical and social preview URLs and the public-host check in `main.js`.

## Images

The profile photograph is in `images/yiheng-zhong.webp`. The homepage uses a silent, stabilized three-second video of Yale Old Campus in autumn. Edit the postcard caption in `index.html` and the desktop frame and mobile placement in `style.css`. The static poster is displayed for visitors who prefer reduced motion. The three inline diagrams illustrate multimodal representation learning, transfer from a pretrained medical model, and reliability under missing data and distribution shifts. The calibration curve and uncertainty band are schematic. The greeting beside the visitor map lives in `index.html`. Only use original paper figures for publication previews. Both pages reference the same images, which also open in the full-size viewer. If no source figure is available, leave the entry as text.

- `segmentation.webp` — [PG-SAM](https://doi.org/10.1109/BIBM66473.2025.11356599), Figure 2.
- `memory.webp` — [WorldMemArena](https://worldmemarena-mem.github.io/), [Figure 1](https://arxiv.org/pdf/2605.29341#page=1), Action–World Interaction Loop.
- `stability.webp` — [SAIF](https://arxiv.org/abs/2603.13533), Figure 2.
- `contrastive.webp` — [Neighbor Does Matter](https://doi.org/10.1609/aaai.v39i7.32776), Figure 2.

## Education

The Yale and XJTLU shields are decorative illustrations beside the corresponding degree entries. The Yale shield appears in brown and the XJTLU shield in black. This personal page has no institutional endorsement.

- [Yale shield and motto](https://freebiesupply.com/logos/yale-bulldogs-logo-2/)
- [XJTLU shield](https://vismatrix.cn/mall/index/goodsinfo.html?id=451)

## Visitor statistics

The public home page loads MapMyVisitors once, only on zyh55555.github.io and only if Do Not Track and Global Privacy Control are off. Resizing the map or switching themes reuses the loaded widget. Local previews do not count. If the widget cannot load, its section disappears. Pageviews include revisits and start from the switch to MapMyVisitors. The [old Flag Counter](https://info.flagcounter.com/HeoI) is a separate series. The data-map-id attribute holds the public ID for [this website’s map](https://mapmyvisitors.com/web/1ca8y).
