# Pala design files

[User flows](export/svg/00-flow.svg) · [Component board](export/svg/01-kit.svg) · [All screen exports](export/svg/)

[Open the Figma design](https://www.figma.com/design/liClQ3gKyrjsaExR1GtXIc/Pala?node-id=2-84) · [Patient prototype](https://www.figma.com/proto/liClQ3gKyrjsaExR1GtXIc/Pala?page-id=0-1&node-id=2-86&scaling=scale-down&content-scaling=fixed) · [Assistant prototype](https://www.figma.com/proto/liClQ3gKyrjsaExR1GtXIc/Pala?page-id=0-1&node-id=2-102&scaling=scale-down&content-scaling=fixed)

## Review the editable design

The live file includes 16 mobile patient frames, eight assistant frames, a user-flow map and a component board. It uses local variables for colours and sizing, text styles for Bangla and English, and 10 reusable components across buttons, inputs, alerts and status badges. The screen designs use 114 component instances. The native prototype has 136 verified click interactions. Controls behind modal dialogs are excluded.

Choose P01 or A01 and select Present to try the corresponding walkthrough. Use the Layers panel to select text under a tap area. See the [component board](https://www.figma.com/design/liClQ3gKyrjsaExR1GtXIc/Pala?node-id=2-85) for variants and sample labels.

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

## Optional local backup

The live file is the primary design. The bundled development plugin is a simplified rebuild from the screen plans. It creates the visual layers and sample routes. It does not reproduce all the live file's variable bindings, component sets, or navigation refinements.

To rebuild a separate copy, make a blank Figma Design file in Figma Desktop. Create a local development plugin, retain its generated manifest and replace the template JavaScript with [code.js](export/code.js). Run it in the blank file. The offline generator has been checked with a test double only.

## SVG backup

If a development plugin cannot run, drag the [SVGs](export/svg/) into Figma. Place each import inside a same-size frame, verify the font and recreate prototype connections using the paths above. Imported SVGs alone do not include reusable component instances or prototype wiring.

## Source

`screens.js` describes the boards, layers and tap targets. `native.js` draws Figma nodes. `build.js` compiles both the Figma script and SVG exports using Node. Regenerate with `node figma/build.js` from the repository root after editing a layout. Refer to [Figma's plugin setup guide](https://developers.figma.com/docs/plugins/plugin-quickstart-guide/) for desktop setup.
