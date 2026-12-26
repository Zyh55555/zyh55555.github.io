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
- Update the two filter counts and the View all button when adding a paper or changing its status. Keep the CV in sync by editing `cv.html`. The CV uses `cv.css` and the shared stylesheet and has no PDF dependency.
- The layout lives in `style.css`. The filters, navigation and detail buttons use `main.js`.
- The illustrations are AI-generated editorial artwork. They do not contain patient data or portray experimental findings.
