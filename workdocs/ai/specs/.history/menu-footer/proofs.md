# menu-footer proofs

**HEAD**: 62e04eab
**Tree**: clean
**Shell**: /bin/sh
**Result**: 23 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ menu footer > renders flagged items only in the footer` | pass |
| C2 | `run unit / ✓ menu footer > copies the route footer flag` | pass |
| C3 | `run unit / ✓ menu footer > renders no footer area when empty` | pass |
| C4 | `walk - screenshot 04-long-list.png: short window, main items scrolled, footer visible` | pass (Walked) |
| C5 | `walk - screenshots 02-rail.png and 03-rail-hover.png` | pass (Walked) |
| C6 | `run unit / ✓ menu footer > marks an active footer item` | pass |
| C7 | `run unit / ✓ menu footer > moves focus across main and footer items` | pass |
| C8 | `run unit / ✓ menu footer > filters footer items` | pass |
| C9 | `run unit / ✓ menu footer > emits navigation for a footer item` | pass |
| C10 | `run unit / ✓ menu footer > shows projected content instead of items` | pass |
| C11 | `run unit / ✓ menu footer > renders the configured component in the shell` | pass |
| C12 | `run unit / ✓ menu footer > shows footer items in the shell without a component` | pass |
| C13 | `walk - screenshots 01-pinned.png, 05-mobile-drawer.png, 06-dark.png, 07-custom-component.png` | pass (Walked) |
| C14 | `run unit / ✓ menu footer > reveals footer labels on keyboard focus in the collapsed rail` | pass |
| C14 | `walk - screenshot 08-rail-keyboard.png: 1440x900 /dashboard, collapsed rail expanded to 290px by Tab focus ont` | pass (Walked) |
| C15 | `run unit / ✓ menu footer > keeps native keyboard handling inside projected footer controls` | pass |
| C16 | `run unit / ✓ menu footer > falls back to footer items when conditional projected content is off` | pass |
| C17 | `run unit / ✓ menu footer > moves nested footer items out of groups and drops empty groups` | pass |
| Build | `npx ng lint lib` | pass |
| Build | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | pass |
| Build | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Build | `npm run build:lib-css` | pass |
| Build | `npm run build:lib` | pass |

## Output

`Run unit` - exit 0

```

stderr | src/lib/components/menu/menu.component.spec.ts > DcfMenuComponent > menuTheme contract > renders the dropdown slots with the 20px chevron flipping to the active palette when expanded
NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.

stderr | src/lib/components/menu/menu.component.spec.ts > DcfMenuComponent > menuTheme contract > renders the separator with the 16px chevron before the label
NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.

stderr | src/lib/components/menu/menu.component.spec.ts > DcfMenuComponent > menuTheme contract > applies the text-only child hover only inside child menus, not on top-level leaves
NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.

stderr | src/lib/components/menu/menu.component.spec.ts > DcfMenuComponent > menuTheme contract > renders the active icon palette on the active leaf icon, plus the non-interactive heading and the collapsed divider separators
NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.

stderr | src/lib/components/menu/menu.component.spec.ts > DcfMenuComponent > menuTheme contract > renders the collapse control slots while matching, and every interactive slot carries the a11y focus ring
NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.
```
