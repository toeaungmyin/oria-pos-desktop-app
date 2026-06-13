================================================================================
WINDOWS 11 FLUENT DESIGN SYSTEM SPECIFICATION
Architectural UI Blueprint for Engineering Agents
================================================================================

This document establishes the structural, visual, and behavioral rules for all
generated client-facing interfaces. Any code generated, refactored, or reviewed
by the engineering agent must rigidly adhere to these tokens, geometry
configurations, and layering rules to maintain native integration compatibility
with the Windows 11 Fluent environment.

--------------------------------------------------------------------------------
1. CORE ARCHITECTURE & VISUAL MATERIALS
--------------------------------------------------------------------------------

Windows 11 shifts away from flat, textureless design into a layered environment
where components interact with ambient light and system backgrounds.

Mica & Mica Alt (App Foundations)
* Mica (Base): An opaque material that subtly bleeds the user's desktop accent
  palette through the window theme background. Use it for the root layer of
  primary long-lived container windows (e.g., Settings, main dashboards, or
  IDE boundaries).
* Mica Alt: Offers an enhanced tint option with stronger background isolation.
  Use this for tab groups, sidebars, or nested workspace areas requiring distinct
  segmentation from the root window framing.

Acrylic (Transient Overlays)
* Description: A translucent material utilizing a specific balance of backdrop
  blur, color luminosity, exclusion layers, and alpha transparency.
* Rules of Engagement:
  - ONLY use Acrylic for transient, high-priority, light-dismiss structures
    like context menus, dropdown lists, tooltips, flyout selectors, and modal
    background sheets.
  - NEVER apply Acrylic to full steady-state application windows or main
    background panes.

--------------------------------------------------------------------------------
2. GEOMETRY & SURFACE FRAMING
--------------------------------------------------------------------------------

Windows 11 utilizes explicit rounded geometry tokens to present clean, soft
spatial layouts. Sharp right angles denote continuous edge-docked modes only.

* Top-Level Application Windows:
  - Target Token: CornerRadius.Window
  - CSS Equivalent: border-radius: 8px;
  - XAML / WinUI Spec: CornerRadius="8"

* Overlays, Cards, Dialog Modals, Popups:
  - Target Token: CornerRadius.Overlay
  - CSS Equivalent: border-radius: 8px;
  - XAML / WinUI Spec: CornerRadius="8"

* Standard Controls (Buttons, Inputs, Toggles):
  - Target Token: CornerRadius.Control
  - CSS Equivalent: border-radius: 4px;
  - XAML / WinUI Spec: CornerRadius="4"

--------------------------------------------------------------------------------
3. DEPTH, ELEVATION, AND LAYERING RULES
--------------------------------------------------------------------------------

Depth is achieved through explicit layered outlines and stacked micro-shadows
rather than high-contrast solid background shifts. Surfaces exist on explicit
conceptual planes:

A. Rest Layer (Flat Surface Items)
Items resting directly on the background panel use a micro-border drop shadow
combo to prevent layout flattening.

[CSS Example for Rest Card Container]
.fluent-card-rest {
    background: var(--surface-card-background); /* White / #202020 */
    border: 1px solid rgba(0, 0, 0, 0.0577);   /* Light border stroke */
    box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.0485);
}

B. Elevated Layer (Floating Interaction Modals)
Components moving towards the viewport require dynamic accenting and
soft-spread shadows to separate visually from the Rest plane.

[CSS Example for Floating Flyout Menu]
.fluent-flyout-elevated {
    background: var(--surface-overlay-background); /* Acrylic / #2c2c2c */
    border: 1px solid rgba(0, 0, 0, 0.0577);
    box-shadow: 0px 8px 16px rgba(0, 0, 0, 0.14);
}

--------------------------------------------------------------------------------
4. TYPOGRAPHY HIERARCHY
--------------------------------------------------------------------------------

The default font family token is Segoe UI Variable. It features dynamic display
optimization metrics based on size transformations.
Fallback string: font-family: 'Segoe UI Variable', 'Segoe UI', sans-serif;

* Caption:
  - Weight: Regular (400)
  - Size: 9pt / 12px
  - Line Height: 16px

* Body (Base):
  - Weight: Regular (400)
  - Size: 10.5pt / 14px
  - Line Height: 20px

* Body Strong:
  - Weight: SemiBold (600)
  - Size: 10.5pt / 14px
  - Line Height: 20px

* Subtitle:
  - Weight: SemiBold (600)
  - Size: 15pt / 20px
  - Line Height: 28px

* Title:
  - Weight: SemiBold (600)
  - Size: 21pt / 28px
  - Line Height: 36px

* Display (Hero):
  - Weight: SemiBold (600)
  - Size: 51pt / 68px
  - Line Height: 92px

--------------------------------------------------------------------------------
5. UI IMPLEMENTATION: DOS AND DON'TS
--------------------------------------------------------------------------------

Core Implementation DOs:
* DO use strict sentence-casing for headings, menu labels, interactive buttons,
  and table headers. Capitalize only the first word or proper nouns
  (e.g., "Save project file" instead of "SAVE PROJECT FILE").
* DO enforce "text-rendering: optimizeLegibility" and specify
  "-webkit-font-smoothing: antialiased" across text rendering scopes.
* DO utilize the exact Windows 11 accent color tokens when rendering focused
  states. Light mode fallback: #005a9e / Dark mode fallback: #60cdff.
* DO construct structural dividers using sub-pixel borders (0.5px or 1px) with
  highly transparent alpha profiles (rgba(0,0,0,0.08)) instead of dark dividers.
* DO: Achieve the Windows 11 Fluent Design System layout, materials, and depth by leveraging
  Shadcn/ui primitives as your structural baseline, customizing them completely at the component level using Tailwind CSS utility tokens.


Design Patterns to AVOID (DON'Ts):
* DON'T stack multiple translucent or opacity-reduced components into nested
  arrays. Doing so destroys text contrast and induces frame drops.
* DON'T mix sharp geometric layouts with Fluent structures. Avoid hard blocks
  inside content sections unless creating components intended for edge-docking.
* DON'T implement custom color scrollbars. Fall back directly onto browser native
  settings or platform system handles configured with the default round-pill indicators.
* DON'T inject hyper-saturated neon backgrounds as primary interaction targets.
  Fluent designs lean heavily on desaturated grayscale palettes, isolating bright
  colors for micro-alerts and active status indications.
* DON'T: Introduce alternative third-party UI component frameworks, design libraries, or heavy
  external widget suites that conflict with the unified core architecture.
* DON'T: Write raw, unmanaged Tailwind sheets or native CSS custom `div` elements for complex
  user interactions where pre-built semantic components or necessary accessibility behaviors are required.

--------------------------------------------------------------------------------
6. MOTION & INTERACTIVE ANIMATIONS
--------------------------------------------------------------------------------

All structural adjustments and selection responses must use instantaneous,
responsive curves. Extended, linear, or bouncy ease timings break interface continuity.

* Micro-actions (Selection inputs, checkbox toggles, hover shifts):
  transition: all 150ms cubic-bezier(0, 0, 0, 1);

* Container Shifts (Panel expansion, tab page navigation entries):
  transition: transform 300ms cubic-bezier(0, 0, 0, 1), opacity 300ms ease;

* Exit / Light-dismiss Interchanges:
  transition: all 150ms cubic-bezier(1, 0, 1, 1);

--------------------------------------------------------------------------------
7. AUTHORITATIVE REFERENCE REPOSITORIES FOR VERIFICATION
--------------------------------------------------------------------------------

When generating layouts, cross-validate raw layout outputs or platform
configurations against these official live specifications:

1. Fluent 2 System Web Design Core
   - Resource URL: https://fluent2.microsoft.com
   - Agent Context: Use to fetch strict variable token names, dark/light theme
     color scales, layout configurations, and utility padding mappings.

2. Windows Native WinUI 3 Component Ecosystem
   - Resource URL: https://learn.microsoft.com/en-us/windows/apps/winui/winui3/
   - Agent Context: Provides foundational component layout structures for inputs,
     pickers, split-view panels, and standard data grids.

3. Figma Windows 11 Community UI Specification
   - Search Term: "Windows 11 Design Toolkit" (Official release within Figma)
   - Agent Context: Offers pixel-accurate spacing rules, text margins, and
     shadow coordinate profiles.
================================================================================
