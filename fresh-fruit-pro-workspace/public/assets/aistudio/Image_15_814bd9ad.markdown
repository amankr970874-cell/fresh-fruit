---
name: Fresh & Natural MD3
colors:
  surface: '#fbf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fbf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae8e7'
  surface-container-highest: '#e4e2e1'
  on-surface: '#1b1c1c'
  on-surface-variant: '#3f4a3c'
  inverse-surface: '#303030'
  inverse-on-surface: '#f3f0f0'
  outline: '#6f7a6b'
  outline-variant: '#becab9'
  surface-tint: '#006e1c'
  primary: '#006e1c'
  on-primary: '#ffffff'
  primary-container: '#4caf50'
  on-primary-container: '#003c0b'
  inverse-primary: '#78dc77'
  secondary: '#8b5000'
  on-secondary: '#ffffff'
  secondary-container: '#ff9800'
  on-secondary-container: '#653900'
  tertiary: '#3e6a00'
  on-tertiary: '#ffffff'
  tertiary-container: '#74aa34'
  on-tertiary-container: '#203900'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#94f990'
  primary-fixed-dim: '#78dc77'
  on-primary-fixed: '#002204'
  on-primary-fixed-variant: '#005313'
  secondary-fixed: '#ffdcbe'
  secondary-fixed-dim: '#ffb870'
  on-secondary-fixed: '#2c1600'
  on-secondary-fixed-variant: '#693c00'
  tertiary-fixed: '#b9f474'
  tertiary-fixed-dim: '#9ed75b'
  on-tertiary-fixed: '#0f2000'
  on-tertiary-fixed-variant: '#2e4f00'
  background: '#fbf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e4e2e1'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 44px
    fontWeight: '700'
    lineHeight: 52px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  title-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.03em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-sm: 0.75rem
  margin: 1rem
  margin-tablet: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

The design system embodies the vitality, freshness, and dependability of an organic market brought directly to the user's doorstep. Tailored for mobile-first Android experiences, the aesthetic adheres strictly to Material Design 3 (Material You) principles while prioritizing an organic, tactile, and effortless grocery shopping journey. 

The visual style is **clean, modern, and minimal**, leaning on expansive white space, energetic botanical and citrus accents, and clear content hierarchies. It evokes reliability, appetite appeal, and immediate clarity. High contrast ensures readability in various lighting conditions—from bright outdoor sunlight to low-light kitchen counters. Soft tonal containers and organic pill forms provide an approachable, inviting touchpoint for daily grocery routines.

## Colors

The palette is derived from fresh produce—orchard greens, ripe citrus oranges, and crisp earth neutrals:

- **Primary (`#4CAF50`)**: Represents lush foliage and botanical freshness. Used for prominent active states, key interactive controls, floating action buttons (FABs), and high-priority confirmations.
- **Secondary (`#FF9800`)**: An energetic citrus orange applied to badges, promotional deals, seasonal fruit highlights, and cart callouts.
- **Tertiary (`#8BC34A`)**: A soft leaf-lime utilized for supporting accents, nutritional tags, organic certifications, and subtle progress indicators.
- **Neutral / Text (`#333333`)**: High-contrast, deeply grounded charcoal ensuring effortless legibility without the harshness of pure black.
- **Surface Neutrals**: Light, warm botanical tints (such as `#F4F7F4` and `#EDF2EE`) form the container layers, replacing stark pure white dividers with gentle tonal distinction.
- **Error (`#E53935`)**: Clear agricultural alert red for out-of-stock statuses, missing fields, or payment rejections.

## Typography

The type system uses `Inter` across all structural layers to maximize clarity, scanning efficiency, and typographic contrast on mobile screens:

- **Headlines & Display**: Sturdy, geometric weight choices anchor store categories, seasonal promotions, and delivery timelines. `headline-lg-mobile` guarantees punchy product presentation without awkward line wraps on handheld viewports.
- **Body**: Generous line spacing and high contrast against tinted surfaces enable rapid scanning of nutritional facts, pricing tiers, and vendor sourcing notes.
- **Labels**: Slightly wider letter tracking on buttons, category chips, and badges ensures immediate readability at a glance during quick checkout flows.

## Layout & Spacing

A structured 4-column layout on compact mobile devices expands to an 8-column layout on medium screens and tablets. 

- **Layout Structure**: Vertical scrolling follows an 8dp baseline grid rhythm, ensuring visual alignment across image cards and modular product sections.
- **Safe Margins & Bleeds**: Screen canvas margins default to `1rem` (16dp) on mobile, preserving thumb reachable margins while enabling horizontal scrolling carousels (e.g., "Trending Tropicals", "Seasonal Harvest") to bleed naturally to edge bounds.
- **Density**: Spacing favors airiness over overcrowding; fruit imagery requires visual breathing room to maintain appetite appeal and clear touch target boundaries.

## Elevation & Depth

In conformance with Material Design 3, spatial hierarchy is driven predominantly by **tonal surface separation** supplemented by **soft, ambient shadows**:

- **Level 0 (Base)**: Pure background (`#FFFFFF`) housing primary page content.
- **Level 1 (Cards & Low Surfaces)**: Surface tint (`#F4F7F4`) with a diffuse, warm ambient shadow (`0 2px 8px rgba(46, 125, 50, 0.06)`).
- **Level 2 (Active Cards & Menus)**: Slightly higher surface elevation (`#EDF2EE`) accompanied by `0 4px 16px rgba(0, 0, 0, 0.08)`.
- **Level 3 (Top App Bar & Floating Controls)**: Crisp boundary separation supported by a low-opacity, light-green tinted shadow (`0 6px 20px rgba(76, 175, 80, 0.12)`).
- **Elevation Rules**: Harsh black drop shadows and rigid borders are avoided. Surface depth is felt as warm natural sunlight casting subtle silhouettes rather than layered cardboard cutouts.

## Shapes

The design system employs a **Rounded** shape language (`roundedness: 2` with standard elements at 0.5rem and larger cards scaling up to `rounded-2xl` / 1rem - 1.5rem):

- **Product Cards & Surfaces**: Standard container corners use `1rem` to `1.5rem` (`rounded-2xl`), evoking the natural curves of fresh fruit and welcoming tactile surfaces.
- **Interactive Buttons & Chips**: Fully pill-shaped (`9999px`) to conform with Material Design 3's approachable button styling and thumb-friendly ergonomics.
- **Input Fields & Search**: Generously rounded boundaries that harmonize with pill buttons, avoiding sharp angles across consumer touchpoints.

## Components

### Top App Bar (Material 3)
- **Styling**: Center-aligned or small top bar resting on Level 0 surface, transitioning to a tinted Level 1 background with subtle ambient blur upon scroll.
- **Elements**: Leading menu/back icon, concise title typography (`title-lg`), trailing basket and profile action icons with 48dp minimum touch targets.

### Bottom Navigation Bar (Material 3)
- **Styling**: Tonal container background (`#F4F7F4`), 80dp tall, anchored directly to bottom viewport.
- **Indicators**: Active destination is highlighted via a horizontal pill indicator filled with Primary Light tint, housing high-contrast primary green icons.
- **Items**: 4 core destinations (Store/Explore, Categories, Fresh Deals, Orders/Cart).

### Buttons
- **Filled (Primary Action)**: Pill-shaped (`rounded-full`), `#4CAF50` background with pure white text (`label-lg`). Minimum height 48dp.
- **Secondary (Tonal / Deal Action)**: Pill-shaped with `#FF9800` fill or soft orange container tint (`#FFF3E0`) and deep orange text.
- **Outlined / Ghost**: Crisp `#4CAF50` border (1.5dp) with transparent fill for secondary selections (e.g., "Add More").

### Chips & Filter Pills
- **Styling**: Pill-shaped containers (`height: 32dp`) with `space-sm` padding.
- **States**: Inactive chips display a light neutral surface with `#333333` text; selected chips transition to solid `#4CAF50` with `#FFFFFF` text and a leading checkmark icon.

### Cards (Fruit Product Tiles)
- **Layout**: High-aspect imagery placed over a soft neutral background (`#F9FAF9`), wrapped in a `rounded-2xl` container.
- **Content**: Bold item title, price per weight/unit, weight selector dropdown, and a floating pill "Add to Cart" button or compact "+" FAB overlay.

### Input Fields & Search Bars
- **Search Bar**: Pill-shaped bar styled according to MD3 Search guidelines with a leading magnifying glass, microphone icon, and `#F4F7F4` fill.
- **Form Fields**: Filled text fields with rounded top corners (`rounded-t-lg`), resting on subtle surface neutral tints, accented by a 2dp primary green active underline and floating labels.

### Checkboxes & Quantity Selectors
- **Checkboxes**: Rounded squares (`rounded: 6px`) filled with primary green and crisp white checkmarks for dietary preference filtering.
- **Stepper / Quantity Pill**: Compact horizontal pill featuring soft tonal surface, minus and plus icon buttons, and centered bold text (`title-md`).