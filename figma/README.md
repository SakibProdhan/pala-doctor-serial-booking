# Pala design files

[User flows](export/svg/00-flow.svg) · [Component board](export/svg/01-kit.svg) · [All screen exports](export/svg/)

The editable version is generated in Figma Design. The script draws layers in the open page, creates ten main components with instances and assigns tap interactions between frames. Run it once in a blank file. Figma assigns your local plugin's ID.

## Create the Figma file

1. Open the Figma desktop app and create a blank **Design** file. Name it **Pala — Doctor Serial Booking**.
2. Choose **Plugins → Development → New plugin**. Select Figma Design. Give it a name like **Build Pala** and select a run-once template if available. A custom UI template also works. Save this new plugin in a separate folder outside the repository.
3. Leave its generated `manifest.json` in place. Copy the already compiled [code.js](export/code.js) over the new plugin folder's `code.js`. If the folder has no such file, create it by copying this file. The manifest's `main` should point to `code.js`. No TypeScript build is needed. A build from the template could overwrite the supplied JavaScript.
4. In the blank Design file run **Plugins → Development → Build Pala**. The script uses Noto Sans Bengali or Hind Siliguri and Inter. If Bangla characters are missing, make Noto Sans Bengali available in Figma and try again on a new blank page.
5. Inspect the 26 frames. The two top boards show user flows and the design system. Patient screens are 390 × 844. Assistant screens are 1024 × 820. Use the Layers panel to select objects beneath the transparent **Tap** rectangles.
6. In Prototype mode set a starting point at **P01** for the patient journey and one at **A01** for the assistant journey. Optionally start from **00** for the combined walkthrough. Present and verify each path below. Check text wrapping and component overrides in your installation. The plugin was checked against a local simulation, so a live Figma verification is still required.
7. Share the Design file with view access. Copy the file link. Test it in a signed-out window. Replace the pending link near the top of the repository README.

## Click paths

| Scenario | Frames |
| --- | --- |
| Caregiver, confirmation and delay | P01 → P02 → P03 → P04 → P05 → P06 |
| Family cancellation | P06 → P10 → P11 → P01 |
| Personal booking | P01 → P02 → P12 → P13 → P14 |
| Full session and next day | P01 → P08 → P09 → P15 → P16 |
| Assistant updates the patient | A01 → A02 → A03 → P06 |
| Walk-in | A01 → A04 → A05 |
| Finish and call next | A01 → A07 → A08 |

The Figma prototype uses fixed sample values. Form typing, doctor search, live updates and the full set of queue actions are implemented in the web prototype. The assistant's delay appears on the ticket through the patient link at the top right of A03.

## SVG backup

If a development plugin cannot run, drag the [SVGs](export/svg/) into Figma. Place each import inside a same-size frame, verify the font and recreate prototype connections using the paths above. Imported SVGs alone do not include reusable component instances or prototype wiring.

## Source

`screens.js` describes the boards, layers and tap targets. `native.js` draws Figma nodes. `build.js` compiles both the Figma script and SVG exports using Node. Regenerate with `node figma/build.js` from the repository root after editing a layout. Refer to [Figma's plugin setup guide](https://developers.figma.com/docs/plugins/plugin-quickstart-guide/) for desktop setup.
