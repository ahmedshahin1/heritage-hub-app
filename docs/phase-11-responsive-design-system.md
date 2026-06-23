# Phase 11: Production-Grade Responsive Design System

## 1. Why Phase 8 wasn't enough

`phase-8-responsive-layout.md` introduced `useResponsive()` (`sWidth`/`sHeight`/`sFont`) and got every screen scaling by *some* formula. That solved "nothing scales at all," but it didn't solve the underlying architecture problem: every component still invented its own numbers, there was no shared vocabulary for spacing/typography/icons/radius, tablets were explicitly out of scope, and two screens (Home, Explore) were leaning on a negative-margin hack to fake a layout that flexbox should have handled natively.

This phase replaces "everything is a formula" with "everything is a token," and fixes the structural issues that no amount of formula-tuning could solve.

Devices in scope: iPhone SE, iPhone 13 mini, iPhone 14, iPhone 15, iPhone 16 Pro, iPhone 16 Pro Max, Android small/mid-range phones, Android tablets, iPads.

## 2. Issue-by-issue audit

### 2.1 Header images don't scale correctly
**Where:** `HomeScreen.tsx`, `ExploreScreen.tsx` — `ImageBackground` with `height: sHeight(300)`.
**Why it breaks:** `sHeight(300)` is a *linear* scale of a fixed pixel value. The box height changes with screen height, but the box's *content* (logo, title, search bar, category row) doesn't grow or shrink in proportion — it has its own independent `sWidth`/`sFont` calls. On an iPhone SE the content barely fits in the 300-equivalent box; on an iPhone 16 Pro Max or iPad the box is taller than the content needs, leaving a band of empty background image. There was no relationship between "how tall does this content need to be" and "how tall is the box."
**Fix:** `useResponsiveHeader()` returns a `minHeight` *floor*, not a fixed height. The `ImageBackground` is a flex container with `minHeight`, so it always grows to fit its actual children, and `resizeMode="cover"` lets the artwork fill whatever that height turns out to be without distortion. See `ExploreHeader.tsx`.

### 2.2 Search bars become too thin on some devices
**Where:** `SearchBar.tsx` — `width: '80%'`, `paddingVertical: sHeight(1)`.
**Why it breaks:** Two independent problems stacked: (a) `width: '80%'` is a guess, not a calculation — on a narrow phone it leaves too little margin, on a tablet it produces an oversized bar with a tiny icon lost in it; (b) `paddingVertical: sHeight(1)` is effectively zero padding at every device size, so the bar always looks visually compressed regardless of screen.
**Fix:** The bar is now `flex: 1` inside a horizontally-padded row (width is derived from available space, never guessed) and has `minHeight: MIN_TOUCH_TARGET` (44dp, the Apple HIG / Material minimum) plus token-based padding — it can never render thinner than a usable, legible input field.

### 2.3 Icons too small or too large depending on screen size
**Where:** `CategoryPill.tsx` (`sWidth(66)` circle), `BottomTabNavigator.tsx` (`sWidth(size)`), `MonumentCard.tsx`, `HeaderMenu.tsx`.
**Why it breaks:** Icons were scaled with the *same* linear formula as spacing and layout boxes. Linear scaling is correct for things that should genuinely grow with the screen (padding, card width); it's wrong for icons, which need to stay within a narrow, legible size range. A 66pt circle that's reasonable on a 375pt-wide phone becomes a 137pt circle on a 768pt-wide tablet if scaled linearly — clearly wrong.
**Fix:** `theme/icons.ts` defines a fixed set of named tokens (`xs`–`xxl`) with a *capped* multiplier per device bucket (0.85×–1.35×), exposed via `useIconSize()`. Icons move between "a bit smaller on compact phones" and "a bit bigger on tablets," never between "tiny" and "enormous."

### 2.4 Text scaling is inconsistent
**Where:** `Typography.tsx` defined its own ad hoc `variantMap` (`h1: sFont(32)`, etc.) completely independent of every inline `fontSize: sFont(n)` scattered through `MonumentCard`, `SearchBar`, `CategoryPill`, `HeaderMenu`, `GameLaunchCard`, etc. — each screen picked its own raw pixel value for "a section title" or "a caption," so the same semantic role rendered at different sizes in different places.
**Fix:** `theme/typography.ts` is the single type scale (`display`, `h1`–`h3`, `body`, `bodyStrong`, `bodySmall`, `caption`, `overline`, `button`). `useTypography()` resolves it for the current device with a *moderate* scale (0.32 factor, clamped) — width-aware but not linear, so a heading never balloons past ~1.45× its base size even on the largest tablet. `allowFontScaling` is never disabled, so OS-level accessibility text sizing still layers on top correctly.

### 2.5 Cards have inconsistent proportions
**Where:** `MonumentCard.tsx` — `width: sWidth(165)`, image `height: sHeight(120)`.
**Why it breaks:** Width and height were scaled independently (one off screen width, one off screen height), so the card's aspect ratio silently drifted between devices with different width:height ratios — an iPhone SE (tall and narrow) and an iPhone 16 Pro Max (wider) produced visibly different card shapes for the "same" card.
**Fix:** `useResponsiveCard()` computes a single `cardWidth` from actual available space (screen width − padding − gaps, divided by column count). `MonumentCard`'s image height is then derived as `cardWidth * 0.72` — a fixed aspect ratio relative to the *actual* rendered width, so proportions are identical on every device by construction, not by coincidence of two formulas lining up.

### 2.6 Spacing relies on hardcoded margins / magic numbers
**Where:** Everywhere — `marginTop: 150`, `marginEnd: sWidth(80)`, `padding: 24` (hardcoded, unscaled, in `ProfileHeader.tsx`), etc.
**Fix:** `theme/spacing.ts` defines one scale (`xxs` 4 → `huge` 56) resolved per device via `useSpacing()`. Every margin/padding/gap in the refactored components reads from this scale. No component should contain a bare integer for spacing going forward — see the checklist in §6.

### 2.7 Negative margins
**Where:** `HomeScreen.tsx` / `ExploreScreen.tsx` — `marginBottom: sHeight(-70)` on the header, `marginTop: sHeight(150)` on the list container directly below it.
**Why it breaks:** This is two numbers that only cancel out correctly for the specific device the developer was looking at when they wrote them. `sHeight(-70)` and `sHeight(150)` scale at the *same rate* as each other, but the actual visual overlap needed (how much the list should tuck under the header) has no reason to scale at that same rate — it depends on the header's real rendered height, which itself was a fixed-but-wrong number (§2.1). The result: gaps or overlaps that vary unpredictably by device.
**Fix:** Eliminated entirely. The header is now the `FlashList`'s `ListHeaderComponent`, so it's simply the first thing in the scrollable content — normal flow, zero manual offset math. This is the same pattern Airbnb/Instagram-style feeds use for a "hero header that scrolls with the list."

### 2.8 Layout breaks visually across devices / no tablet support
**Where:** Project-wide. `phase-8` explicitly deferred tablets; `numColumns={2}` was hardcoded in both grids.
**Fix:** `theme/breakpoints.ts` classifies every screen into `compact` / `standard` / `plus` / `tablet` using the *shortest* side (so rotation doesn't misclassify a landscape phone as a tablet). `useResponsiveCard()` uses this to pick 2 columns on phones, 4 on tablets in portrait, 5 in tablet landscape. `MAX_CONTENT_WIDTH` (1100dp) caps how wide the content area can stretch so a 12" iPad in landscape doesn't turn a card grid into one absurdly wide row.

### 2.9 Some content overlaps tab bars
**Where:** Inconsistent — some screens computed `tabBarHeight + insets.bottom`, others didn't account for it at all (e.g. `ProfileHeader`/`SettingsRow` consumers).
**Fix:** `useSafeLayout({ tabBarHeight })` is the single place this calculation happens. Any scrollable screen under the bottom tab navigator calls it once and spreads `contentBottomPadding` onto its `contentContainerStyle` — no more duplicated, slightly-different copies of the same math per screen.

### 2.10 Components don't follow a consistent design system
**Where:** Colors (`'#8B6914'`, `'#4A3728'`, etc.) were retyped as string literals in at least six different files; some components (`ProfileHeader`, `AvatarImage`) didn't use the responsive hook at all while their siblings did.
**Fix:** `theme/colors.ts` centralizes the existing palette (no visual change — same hex values, one source). Every refactored component in this phase imports from `theme/` or the `shared/hooks` instead of inlining literals. The components *not* touched in this phase (Profile, Chatbot, Quiz, Auth — see §7) still work unmodified because `useResponsive()` keeps its original return shape, but they're flagged in the migration checklist as the next candidates.

## 3. Design system structure

```
src/theme/
  breakpoints.ts   — DeviceType classification, clamp(), per-bucket multipliers
  spacing.ts       — spacing scale (xxs..huge) + resolveSpacing(deviceType)
  typography.ts    — type scale (display..button) + resolveTypography(widthRatio, deviceType)
  icons.ts         — icon size scale (xs..xxl) + resolveIconSizes(deviceType)
  radius.ts        — border-radius scale (none..full)
  elevation.ts      — cross-platform shadow/elevation presets (level0..level4)
  colors.ts        — centralized color tokens (existing palette, not new colors)
  layout.ts        — tab bar height, header min-height, grid columns, screen padding, MIN_TOUCH_TARGET
  index.ts         — barrel + a static `theme` object for non-hook contexts
```

## 4. Responsive utility layer

`src/shared/utils/responsive.ts` remains the only file that talks to `Dimensions` / `useWindowDimensions` / `PixelRatio` directly. It now builds on `theme/breakpoints.ts` and exposes `deviceType`, `isTablet`, `orientation`, `pixelDensity`, and a capped `sModerate()` in addition to its original `sWidth`/`sHeight`/`sFont`/`screenWidth`/`screenHeight`/`isSmallDevice` — **the original API is unchanged**, so the ~28 existing screens/components that already import `useResponsive()` keep working without modification while this phase focuses on Home/Explore.

## 5. Reusable hooks

```
src/shared/hooks/
  useDeviceType.ts        — { deviceType, isTablet, isCompact, isStandard, isPlus, orientation, isLandscape, width, height, pixelDensity }
  useSpacing.ts           — resolved spacing scale for the current device
  useTypography.ts        — resolved type scale for the current device
  useIconSize.ts          — resolved icon size scale for the current device
  useResponsiveCard.ts    — { columns, cardWidth, gap, horizontalPadding } for grid layouts
  useResponsiveHeader.ts  — { minHeight, paddingTop, horizontalPadding } for hero/image headers
  useSafeLayout.ts        — { contentBottomPadding, horizontalPadding, contentMaxWidth, insetTop, insetBottom }
```

Every hook is independently usable — a screen can pull in only `useSpacing()` without touching the others.

## 6. Refactored components (this phase)

`shared/components`: `Typography.tsx` (now reads `useTypography()` instead of its own variant map), `FilterChip.tsx`.

`features/explore/components`: `SearchBar.tsx`, `CategoryPill.tsx`, `MonumentCard.tsx`, `HeaderMenu.tsx`, and the new `ExploreHeader.tsx` (shared by Home and Explore — previously the two screens duplicated the entire header block with styles that had already drifted slightly out of sync from each other).

`navigation/BottomTabNavigator.tsx`: tab bar height and icon sizes now come from `theme.layout` / `useIconSize()` instead of an unbounded linear scale.

`features/explore/screens`: `HomeScreen.tsx`, `ExploreScreen.tsx` — see inline comments in both files for the line-by-line rationale; the short version is "header is a ListHeaderComponent, grid columns/width come from `useResponsiveCard()`, bottom padding comes from `useSafeLayout()`."

## 7. Best-practices checklist (for these screens and the next 100+)

- Never write a bare number for spacing, font size, icon size, or radius in a `StyleSheet` or inline style. Pull from `useSpacing()`, `useTypography()`, `useIconSize()`, or `theme.radius`.
- Never give a hero/header image a fixed `height`. Use `minHeight` from `useResponsiveHeader()` (or compute one similarly) and let content drive the actual height.
- Never hand-tune a negative margin to make two sibling components overlap. If something needs to visually overlap or tuck under something else, restructure the layout (e.g. one becomes the other's `ListHeaderComponent`, or use `position: 'absolute'` anchored to a measured value) — don't fake it with opposing margins.
- Any FlashList/FlatList grid should get its `numColumns` and item width from `useResponsiveCard()`, not a hardcoded `2`. Remember to key the list by column count (`key={\`grid-${columns}\`}`) since changing `numColumns` at runtime requires the list to remount.
- Any screen scrollable under the bottom tab bar must spread `useSafeLayout({ tabBarHeight }).contentBottomPadding` onto its scroll container's bottom padding.
- Card aspect ratios should be derived from the card's own resolved width (`width * ratio`), never as two independently-scaled width/height numbers.
- Icon sizes use the named token scale (`useIconSize()`), never `sWidth(rawNumber)`.
- Colors come from `theme/colors.ts`. If a new color is genuinely needed, add it there with a name, don't inline a hex string.
- Test every new screen at four reference widths at minimum: 320 (iPhone SE 1st gen / smallest Android), 390 (iPhone 14/15), 430 (iPhone 16 Pro Max), and 768+ (iPad / Android tablet) in both orientations.
- `allowFontScaling` stays enabled everywhere — device-width scaling and OS accessibility text scaling are two different, both-necessary axes. Don't disable one to compensate for the other.

## 8. What's intentionally not in this phase

`ProfileHeader`, `AvatarImage`, `BadgeHorizontalList`, `SettingsRow`, `GameLaunchCard`, `ChatBubble`, the auth screens, and the personality-quiz components still use a mix of the original `useResponsive()` hook and (in `ProfileHeader`/`AvatarImage`'s case) fully hardcoded values. They were left unmodified because this phase's explicit deliverable was the design system plus the Home/Explore refactor — but they're fully compatible with the new hooks today (`useResponsive()` still works) and are the natural next migration batch using the exact same `theme/` tokens and `shared/hooks/` introduced here.

One more instance of the §2.7 negative-margin hack was found during this audit but is out of scope for this phase: `FeedbackScreen.tsx` uses the identical `marginBottom: sHeight(-70)` pattern for its own header. It should get the same `ListHeaderComponent` treatment (or be migrated onto `ExploreHeader`-style composition if it shares the same visual header) in the next pass.
