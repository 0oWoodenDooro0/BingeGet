---
stitchProjectId: "8179823067349492362"
stitchDesignSystemId: "assets/b94509ad16f44ac59e728c72d5a48d53"
stitchScreens:
  mainWorkspace: "9347362375be49a1845787d4a1e9b496"
  searchResultsPopover: "4b2a6989ff564ad98c49e3d31063e35f"
theme: "Catppuccin Mocha · Material Design 3 (Dark)"
colors:
  # Surface & Background Hierarchy (M3 Tonal Stepping)
  crust: "#11111B"           # Deepest recessed surface / on-primary filled text
  mantle: "#181825"          # Top app bar, right download queue sidebar, inline video frame
  base: "#1E1E2E"            # Main workspace canvas
  surface0: "#313244"        # Elevated cards, queue items, series config container
  surface1: "#45475A"        # Interactive fills, inputs, inactive chips, progress tracks, subtle 1px borders
  surface2: "#585B70"        # Hover/active outline emphasis

  # Accents (M3 Roles)
  primary: "#CBA6F7"         # Mauve — primary filled CTA, active progress, selected rings
  onPrimary: "#11111B"       # Crust — high-contrast text on Mauve fills
  secondary: "#B4BEFE"       # Lavender — secondary accents, subtle active highlights
  tertiary: "#74C7EC"        # Sapphire — info badges, muxing/parsing states

  # Semantic Status
  success: "#A6E3A1"         # Green — completed downloads, environment ready
  warning: "#FAB387"         # Peach — missing dependency / environment alerts, paused
  error: "#F38BA8"           # Red — failed downloads, validation errors

  # Typography
  text: "#CDD6F4"            # Primary headings, titles, body copy
  subtext0: "#A6ADC8"        # Secondary labels, metadata, inactive text
  overlay0: "#6C7086"        # Placeholders, disabled states, muted metadata

typography:
  sans: "Inter, 'Noto Sans TC', system-ui, sans-serif"
  mono: "'JetBrains Mono', ui-monospace, monospace"
  scale:
    headline-lg: { size: "24px", weight: 600, lineHeight: "32px", tracking: "-0.02em" }
    headline-sm: { size: "18px", weight: 600, lineHeight: "24px", tracking: "-0.01em" }
    title-md:    { size: "15px", weight: 600, lineHeight: "22px", tracking: "0em" }
    body-md:     { size: "14px", weight: 400, lineHeight: "20px", tracking: "0em" }
    body-sm:     { size: "13px", weight: 400, lineHeight: "18px", tracking: "0em" }
    label-lg:    { size: "14px", weight: 500, lineHeight: "20px", tracking: "0.01em" }
    label-md:    { size: "12px", weight: 500, lineHeight: "16px", tracking: "0.02em" }
    label-sm:    { size: "11px", weight: 500, lineHeight: "14px", tracking: "0.03em" }
    metric-md:   { size: "13px", weight: 500, lineHeight: "18px", tabular: true }
    metric-sm:   { size: "12px", weight: 400, lineHeight: "16px", tabular: true }

spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  gutter: "16px"
  canvasMargin: "24px"

radii:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  pill: "9999px"
---

# BingeGet Design System

## Visual Direction

A clean, calm, native-feeling desktop utility blending **Catppuccin Mocha** with **Material Design 3 (M3) tonal elevation**.

- **Tonal Depth Over Shadows**: Communicate hierarchy strictly through stepped surface luminance (`Crust #11111B` → `Mantle #181825` → `Base #1E1E2E` → `Surface0 #313244` → `Surface1 #45475A`). Avoid heavy drop shadows, glassmorphism blur clutter, or neon glows.
- **Friendly Geometry**: Generous M3 corner radii (`16px–20px` for cards, `12px` for inputs and tiles, `9999px` pill for buttons, chips, and search bar) soften dense technical controls.
- **Quiet Focus**: Keep borders minimal (`1px` `Surface1` at low opacity only where tonal contrast needs crisp separation) and reserve `Mauve #CBA6F7` for primary actions and active selection states.

## Color Usage Rules

- **Canvas & Chrome**: Top app bar and right Download Queue sidebar use `Mantle #181825`; main left workspace uses `Base #1E1E2E`; primary cards sit on `Surface0 #313244`.
- **Interactive States**: Hover/pressed surfaces use a subtle `8%–12%` `#CDD6F4` tint overlay rather than glowing borders.
- **Tonal Selection**: Selected chips and episode tiles use `Mauve #CBA6F7` at `15%` background opacity with `#CBA6F7` border/text, keeping high readability without visual noise.
- **Semantic Badges**: Status pills (`Success`, `Warning`, `Error`, `Info/Sapphire`) always use `15%` background opacity with full-opacity matching foreground text.

## Typography Hierarchy

- **Bilingual Pairing**: Use `Inter, "Noto Sans TC", sans-serif` across all UI chrome and drama titles for balanced Latin/CJK optical alignment.
- **Restrained Weights**: Stick to `400` (body), `500` (labels/chips/metrics), and `600` (titles/headings).
- **Tabular Metrics**: Always apply `JetBrains Mono` with `font-variant-numeric: tabular-nums` to resolution, bitrate, FPS, download speed (`MB/s`), progress percentage, and ETA so live updates never jitter horizontally.

## Layout & Responsive Principles

Desktop **Two-Column Workspace** (reference viewport `1440×900`):

1. **Top App Bar (`64px`, `Mantle #181825`)**:
   - Left: Minimalist film icon + `BingeGet` wordmark.
   - Center: Unified pill-shaped Search / URL bar (`Surface0 #313244`) containing a segmented toggle (`影集搜尋` | `直接輸入網址`), text input, and compact Mauve pill submit button.
   - Right: Quiet environment status pill (`環境就緒` in Green, or Warning Peach alert when `n-m3u8dl-re` / `ffmpeg` / GStreamer is missing).
2. **Left Main Workspace (`~68%` fluid width, `Base #1E1E2E`, `24px` padding)**:
   - **Series Config Card (`Surface0`, `rounded-2xl`)**: Left poster thumbnail (`12px` radius); right editable title, season/episode metadata chips, save directory selector, and compact inline numeric controls (threads & max concurrent).
   - **Channel Selector Row**: Section label + M3 filter chips showing channel name and probed quality badge.
   - **Episode Picker & Inline Preview**: Header with quick-select actions (`全選`, `反選`, `清除`) and selection count; responsive grid of rounded episode tiles with hover preview trigger; collapsible/inline `16:9` video preview container (`Mantle #181825`) with single-row monospace stream telemetry and `複製串流` action.
   - **Sticky Bottom Action Bar**: Selection summary on the left, prominent Mauve pill CTA (`開始下載 (N 集)`) on the right.
3. **Right Persistent Sidebar (`~32%` width, `360px–400px`, `Mantle #181825`, `1px` subtle left divider)**:
   - **Download Queue (`下載佇列`)**: Header with active/completed summary chip and vertical stack of `Surface0` queue cards (`16px` gap).
4. **Narrow Desktop Fallback (`< 1024px`)**:
   - Stack the Download Queue cleanly below the main workspace while preserving `16px` gutters and card spacing.

## Component Conventions

- **Primary Filled Button**: `9999px` pill, `Mauve #CBA6F7` fill, `Crust #11111B` label (`label-lg`).
- **Tonal / Secondary Button**: `9999px` pill, `Surface1 #45475A` fill, `Text #CDD6F4` label.
- **Ghost / Icon Button**: Transparent background with `Subtext0`/`Text` icon; transitions to `Surface1` pill on hover.
- **Filter Chips**: `9999px` pill; inactive `Surface1 #45475A` + `Subtext0`, selected `Mauve 15%` fill + `Mauve` text/checkmark.
- **Inputs**: `Surface1 #45475A` fill, `12px` radius, transparent `1px` border transitioning to `Mauve #CBA6F7` on focus; `Overlay0 #6C7086` placeholder.
- **Cards**: `Surface0 #313244` fill, `16px–20px` radius, `16px` padding, zero drop shadow.
- **Progress Bars**: `6px` height, `9999px` pill track (`Surface1 #45475A`), indicator in `Mauve #CBA6F7` (downloading), `Sapphire #74C7EC` (muxing), `Green #A6E3A1` (completed), or `Red #F38BA8` (failed).
- **Expandable Inline Preview Player**: `Mantle #181825` container with `1px` `Surface1 #45475A` border and `16px` radius. Compact header bar displays episode label, `Sapphire` status chip (`串流就緒`), tonal `複製串流` button, and `收合預覽` / `展開預覽` toggle; expanded state reveals a full-width `16:9` `Crust #11111B` video viewport with minimalist bottom controls and a `Surface0 #313244` single-row `JetBrains Mono` telemetry strip (`畫質`, `編碼`, `碼率`, `影格`).
- **Search Results Popover**: Anchored directly beneath the center search bar (`max-width: 760px`), `Surface0 #313244` fill, `1px` `Surface1 #45475A` border, `16px–20px` radius, no heavy drop shadow. Header shows result count chip and close action; rows display rounded poster thumbnail, title, year/category/source metadata pills, and a right-aligned `載入` pill button (elevating to Mauve tonal highlight on row hover), with a subtle footer hint to switch to `直接輸入網址`.
