# Health Overview 1.0.10

Separate Zepp OS app, Zepp Console registered app ID **1139582**. Targets Amazfit Balance 2 and Active Max at 480 Ã— 480. The Food Log app remains unchanged, with app ID 20006.

## Layout

One compact scrolling overview:

- First viewport: latest recorded heart rate, today's sampled min/max and graph; calories in/out. The entire calories card opens this app's food list.
- Movement card: steps / goal, percentage, distance and active minutes / goal. Active minutes use the watch's `FatBurning` activity counter, not workout-session duration. Opens Activity.
- Stress: latest reading, today's sampled min/max and bar graph. Opens Stress.
- Sleep: duration, score and deep minutes. Opens Sleep.
- Macros: grams / goal, percentage and bars for protein, carbs and fat. Opens the food list.

Food list has a fixed header, logged names/times, per-entry calories and macro bars. Percentages always refer to the entry's contribution to its corresponding daily goal. All entries remain reachable; days exceeding 5 entries have Previous/More controls to bound native widget memory. Values are captured once at app opening. There is no polling, manual refresh, or re-fetch on return from another app. Existing native widgets are retained when the opening phone read completes. Calorie intake and macro goals are read from Zepp Food Log `dailyGoal`, including Zeppâ€™s exercise-calorie adjustment. The goals page displays synced values without separate manual overrides. Missing targets show unavailable; there is no 2,200 kcal fallback. Steps and active-minute goals come from the watch.

## Open food history from another app

```js
import { launchApp } from '@zos/router'
launchApp({ appId: 1139582, url: 'page/food' })
```

Normal launcher entry: `page/index`. In-app Back restores the overview; directly launching `page/food` leaves return behavior to Zepp's cross-app router. The cross-app launch into `page/food` was exercised in local Balance 2 firmware, without an overview page being visited first.

## Data sources and requirements

Nutrition uses the same paired Health Bridge and Health Connect records as the existing Food Log. The copied local `app-side/helper-config.js` contains pairing configuration and must remain private. It is intentionally excluded from source-control tracking. A clean checkout must copy this file from the paired Food Log app or configure equivalent existing pairing values.

Calories out prefers the existing bridge `/energy/today` Zepp total, labelled `OUT (total)`. If the phone cannot supply that total, the watch's native active-calorie counter is shown explicitly as `OUT (active)`. These counters are never added together. Intake and macro goals are Zepp Food Log targets, read independently of the phone helper so goal sync does not wait for nutrition history. The native Calorie sensor target is a burn target and is never substituted for an intake goal.


Unavailable nutrients are not zero. Incomplete nutrient coverage makes that daily total unavailable and is labelled. Missing sensor samples break chart connections; sparse readings remain visible as an envelope. Min/max describe recorded samples, not continuously observed physiological extrema. Cached nutrition is only used for the current date and is marked offline if refresh fails. No new measurements are initiated and no health records are written or deleted by this app.

## Build and verification

From this directory:

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run build:active-max
npm.cmd run render
```

`dist/*.zab` contains the watch installation package; `preview/*.png` are deterministic renders of actual native-widget creation calls with synthetic data. They are not hardware screenshots. Temporary local firmware testing used unconverted source PNG assets because the bundled older simulator does not decode current Zeus image output correctly; deliverable watch packages retain normal Zeus conversion.

Native local-firmware checks: overview starts; native heart-rate/active-calorie values render; an independent probe app successfully launches `page/food`; loading/unavailable nutrition screens render without runtime exceptions. Automated tests cover data validation, partial coverage, date changes, chart gaps, native navigation callbacks, food pagination, goals and scroll preservation. Actual device touch/navigation, phone-side service startup for this new app, live nutrition sync remain device checks.

Installation and updates use the standard Zepp-hosted developer preview. Run `npm.cmd run preview` to build, upload, and regenerate `install-qr.png`. Scan it in Zepp developer mode over the phoneâ€™s normal internet connection. No USB cable, ADB port forwarding, local web server, or shared Wi-Fi is required. Future updates retain Console ID 1139582 and increment both version name and numeric code.

## Performance and navigation in 1.0.3

One opening snapshot is shared between the overview, food list and goals through app-global memory. Watch sensors are read once. Nutrition, goals and energy are bundled into one watch-to-phone request, with one completion update. No intervals or periodic refreshes run. Returning to the overview reuses the same readings, native widgets and graph drawings; it does not read sensors or phone data again. Fully close and reopen the app for a new snapshot.

The full card opens its destination. Heart opens Heart Rate; calories and macros open the food list; movement opens Activity; stress opens Stress; sleep opens Sleep. Card corner markers are removed. Back controls use a bundled drawn arrow asset, with right-swipe also supported on the food page.

## Card order in 1.0.4

Heart rate, BioCharge, stress, calories in/out, daily macros, movement (steps/distance/active minutes), sleep. This is a layout-only change; snapshot behavior and app links retain the same registered app ID and routes.

## 1.0.5

Removed the HRV card, its Readiness action, and the HRV bridge request. The list ends with Sleep; the footer moves up to avoid an empty gap. All other card order, snapshot behavior, app IDs and food-list routes remain unchanged.

## 1.0.6: compact macro rings

Overview and food entries use three side-by-side rings: carbs (blue), protein (purple), fats (orange). Percentages are contributions to the corresponding Zepp daily gram goals; grams consumed / target appear beneath each ring. Zero is 0%, unavailable values or targets are --, and over-goal values retain their actual percentage while the ring saturates at a full circle. The overview macro card is 208 px high, down from 350 px. Food entry height adjusts to one- or two-line names and uses the same ring scale. Calories retain their separate value and progress bar.

Rings use native Canvas circle/arc primitives with a rounded starting cap and hollow endpoint marker. They are drawn once per snapshot and reused without animation or extra polling. Existing app ID, linked-app destinations and direct food route remain unchanged.


## 1.0.7: device ring rendering, Swedish text, fresh openings

Replaced the ring Canvas operations with build-time 84x84 PNG frames (0–100% for each macro), selected once per snapshot with native IMG widgets on both overview and food entries. Percent text retains the actual value above 100%. This avoids firmware-specific arc rendering. A bundled OFL Noto Sans font is used for text containing non-ASCII characters, including Swedish meal names. Font source and license live in scripts/font.

The local Balance 2 OS 5 firmware rendered all three image rings and the actual production food layout with the UTF-8-decoded name “Två ägg med smör”. Screenshots are saved in preview/native-rings-1.0.7.png and preview/native-food-1.0.7.png. The older simulator was supplied unconverted source images for this check; production packages retain Zeus image conversion.

Every external page opening now replaces the previous snapshot, even if the app-global object survives. Explicit internal navigation and Back share the existing snapshot. An external pause/resume also reads once; duplicate resume callbacks do not re-read. App onCreate clears the prior session. No interval polling was added. The existing watchface shortcut works without an update. Launch parameters can be passed via legacy hmApp.startApp({appid:1139582,url:'page/index',param:'...'}), but are not required for fresh data.

## 1.0.8: compact calorie balance

The calorie card uses an 84 px teal image ring, the same size as the macro rings. Eaten is on the left, remaining intake allowance is in the centre, and native active calories are labelled Exercise on the right, with graphical meal/flame icons. The Zepp intake goal appears beneath. Remaining is goal minus intake; the native goal already includes any configured exercise adjustment, so exercise is not added a second time. Over-goal intake shows the excess with an Over goal caption; unavailable values stay --. The full card opens the food list. The macro, movement and sleep cards follow immediately below. No new polling or sensor reads.

Native verification: the Balance 2 firmware rendered the full updated dashboard with 290 eaten, 1652 remaining, 142 exercise, and a 1942 kcal native goal. Captured at preview/native-calories-1.0.8.png. All 30 automated checks passed; the hosted package was downloaded and verified with 404 ring frames and the bundled Unicode font.


## Meal-name transport diagnosis (Health Bridge 0.4.17)

The watch font can display Swedish Unicode. A real phone inspection showed the
older logged name already contained U+FFFD replacement characters in both the
bridge save fingerprint and Health Connect record. This was not a Zepp export:
the record origin was se.farmfield.healthbridge. The phone catalogue had been
renamed to English, but historical meal snapshots retain their original names.
The bridge's NanoHTTPD JSON body parser defaulted missing charsets to US-ASCII;
0.4.17 supplies UTF-8 before parsing. Installed and verified on the phone without
changing the existing meal records. No overview/watch update is needed for this
transport fix; its bundled font remains useful for correctly encoded Unicode.

## 1.0.10: BioCharge card removed

Removed the BioCharge card and its native Readiness shortcut. The remaining cards move up 92 px; heart rate, stress, calories, macros, movement and sleep are unchanged. The BioCharge digit assets and native binding code are no longer generated or packaged. All 30 automated checks pass.


## 1.0.11: daily totals above the food list

The approved combined card uses Food Log's existing 152 px intake ring and
Eaten / Remaining / Exercise rows, followed by the overview's three daily macro
rings. It sits above the meal entries in the scrolling list; every pagination
batch retains whole-day totals. The header now shows Today's Food and the meal
count. Empty days stay zero, unavailable values remain --, partial nutrients
remain unknown, and over-goal intake is labelled accordingly.

The calorie ring and three row icons are static artwork copied from the canonical
Food Log assets for each target, under food-summary-rings/ and food-summary-*.png.
They are bundled here so Health Overview builds independently of Food Log.
No Food Log or phone-app files are changed. Direct food-page opening samples the
native active-calorie counter once; navigation from the overview reuses its
opening value. No extra phone request or timer is introduced.

Build/preview now supply all six Balance 2 sources through a process-local Zeus
catalogue extension, without modifying the global cache or node_modules.
`npm run verify` validates the built archive, version, routes and summary assets.
`node scripts/verify-package.cjs --source` validates source targets/assets before
building. Preview generation verifies the bundle before producing its current QR
and records the URL/generation time in preview-payload.json.
