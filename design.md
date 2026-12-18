# UI DESIGN INSTRUCTIONS & AGENT DESIGN MEMORY

> **CRITICAL DIRECTIVE FOR AI AGENTS**:
> Whenever you generate, modify, refactor, or extend frontend UI components, pages, or styling in this repository, you **MUST** strictly adhere to the UI/UX specifications, color tokens, and layout guidelines recorded in this document.

---

## 1. Core Design Philosophy: "Quiet Luxury" Editorial Aesthetic

MediSaathi's interface is inspired by the **Wispr Flow** (`flow.com`) high-end editorial look, adapted specifically for calm, intellectual digital healthcare:

- **Calm, High-End & Intellectual**: Built for clinical clarity, senior accessibility, and academic trust rather than noisy, glowing SaaS tropes.
- **Serene Bluish-White Canvas**: Uses a balanced, non-glare bluish shade of white (`#F4F7FB`) that provides visual comfort and an elevated clinical feel.
- **Deterministic & Tactile**: Clear structural hierarchy, solid flat surfaces, crisp subtle borders (`#D2DEEA`), and micro-elevations (`shadow-[0_2px_12px_rgba(15,23,42,0.03)]`).

---

## 2. NON-NEGOTIABLE RULE: Zero Gradients

> ⛔ **NEVER USE GRADIENTS ANYWHERE IN THE FRONTEND**
> - **DO NOT USE**: `bg-gradient-to-*`, `bg-gradient-*`, `linear-gradient(...)`, or `radial-gradient(...)`.
> - **DO NOT USE**: Blurred ambient glowing blobs (`blur-[140px]`, `from-[#...]/20`, etc.).
> - **DO NOT USE**: Gradient text clipping (`bg-clip-text text-transparent bg-gradient-...`).
> - **ALWAYS USE**: 100% flat, solid colors with clean, subtle borders and solid backgrounds.

---

## 3. Mild Light Theme Color System: Balanced Bluish Shade of White

Always use these exact hex tokens and semantic classes:

### Base Canvas & Surfaces
| Token | Hex Value | Tailwind / Semantic Role | Usage & Description |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | `#F4F7FB` | `bg-[#F4F7FB]` | Balanced bluish shade of white body canvas (non-glare, serene) |
| **Primary Surface** | `#FFFFFF` | `bg-white` | Main cards, modals, dialogs, floating action capsules |
| **Subtle Surface** | `#EEF4F8` | `bg-[#EEF4F8]` | Container headers, toolbars, inner secondary cards, tickers |
| **Muted Surface** | `#E5EDF4` | `bg-[#E5EDF4]` | Progress track backgrounds, table footers, metric counters |
| **Tinted Soft Accent**| `#E6F0F9` | `bg-[#E6F0F9]` | Active selection pills, selected tabs, highlight containers |

### Borders & Dividers
| Token | Hex Value | Tailwind Class | Usage & Description |
| :--- | :--- | :--- | :--- |
| **Default Border** | `#D2DEEA` | `border-[#D2DEEA]` | Standard card, container, and input borders |
| **Subtle Border** | `#E2EAF2` | `border-[#E2EAF2]` | Inner dividers, section breaks, table row separators |
| **Muted Border** | `#EDF3F8` | `border-[#EDF3F8]` | Subtle separators and nested dividers |
| **Accent Border** | `#ADC8E0` | `border-[#ADC8E0]` | Active selection borders, focused rings, status badges |

### Typography & Text Hierarchy
| Role | Hex Value | Tailwind Class | Description & Context |
| :--- | :--- | :--- | :--- |
| **Text Primary** | `#0F172A` | `text-[#0F172A]` | High-contrast deep slate navy for titles, headlines & labels |
| **Text Secondary** | `#334155` / `#475569` | `text-[#334155]` | Refined slate gray for body copy, paragraphs, and descriptions |
| **Text Muted** | `#64748B` | `text-[#64748B]` | Monospace metadata, timestamps, and secondary captions |
| **Italic Accent** | `#16405B` | `text-[#16405B]` | Editorial serif accent text inside headlines |

### Accent Colors (Strictly 100% Solid)
| Purpose | Hex Value | Matching Background / Border | Usage |
| :--- | :--- | :--- | :--- |
| **Brand Primary (Slate Navy)** | `#16405B` | `#E6F0F9` bg / `#ADC8E0` border | Primary action buttons, active tab indicators, brand icons |
| **Brand Hover** | `#0E2C3F` | Darker solid state | Hover state for primary buttons |
| **Positive / Active (Green)** | `#166534` | `#ECFDF5` bg / `#A7F3D0` border | Normal vital readings, adherence completion, success badges |
| **Warning / Attention (Amber)**| `#9A3412` | `#FFFBEB` bg / `#FDE68A` border | Elevated readings, pending tasks, warning notices |
| **Emergency / Error (Red)** | `#991B1B` | `#FEF2F2` bg / `#FECACA` border | Emergency SOS hotlines (112/108), critical vital alerts |

---

## 4. Typography Guidelines

1. **Serif Headlines (Wispr Flow Editorial Aesthetic)**:
   - Font family: `font-serif` (`Newsreader`, `Georgia`, `Cambria`, serif)
   - Font weight: `font-normal` (do **not** use heavy bold for serif headlines)
   - Editorial accent pattern:
     ```tsx
     <h1 className="font-serif text-3xl font-normal text-[#0F172A]">
       Your health <span className="italic font-normal text-[#16405B]">companion</span>
     </h1>
     ```
2. **Sans-Serif UI & Body**:
   - Font family: `font-sans` (`Plus Jakarta Sans`, system-ui, sans-serif)
   - Clean, highly legible, medium/semi-bold for buttons and tabs (`font-medium`, `font-semibold`).
3. **Monospace Metadata**:
   - Font family: `font-mono` (`ui-monospace`, monospace)
   - Used for telemetry values (e.g., `120/80 mmHg`), timestamps, passcodes, and ICMR/WHO clinical ranges.

---

## 5. Component Construction Rules

### Floating Header & Navigation
```tsx
<header className="sticky top-0 z-30 border-b border-[#D2DEEA] bg-white/95 backdrop-blur-xs">
  {/* Rounded pills for navigation tabs */}
  <button className="rounded-full px-4 py-2 text-xs font-semibold bg-[#16405B] text-white shadow-xs">
    Active Tab
  </button>
  <button className="rounded-full px-4 py-2 text-xs font-medium text-[#475569] hover:bg-[#EEF4F8] hover:text-[#0F172A]">
    Inactive Tab
  </button>
</header>
```

### Buttons
- **Primary Action**:
  `rounded-full bg-[#16405B] px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-[#0E2C3F] active:scale-95 transition-all duration-200`
- **Secondary Action**:
  `rounded-full border border-[#D2DEEA] bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] shadow-2xs hover:bg-[#EEF4F8] active:scale-95 transition-all duration-200`
- **Emergency Action**:
  `rounded-full border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] active:scale-95 transition-all duration-200`

### Cards & Containers
- Containers must be `rounded-2xl` or `rounded-3xl`
- Solid white surface: `bg-white border border-[#D2DEEA] shadow-[0_2px_12px_rgba(15,23,42,0.03)]`
- Inner secondary sections: `rounded-2xl border border-[#D2DEEA] bg-[#EEF4F8] p-4`

### Input Fields & Forms
- Input style:
  `rounded-xl border border-[#D2DEEA] bg-white px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#16405B] focus:ring-1 focus:ring-[#16405B]`
- Fieldset labels:
  `font-mono text-xs uppercase tracking-wider text-[#64748B]`

### Modals & Drawers
- Backdrop: `bg-slate-900/50 backdrop-blur-xs`
- Modal card: `rounded-3xl border border-[#D2DEEA] bg-white p-6 sm:p-8 shadow-[0_20px_50px_rgba(15,23,42,0.15)]`
- Modal title: `font-serif text-2xl font-normal text-[#0F172A]`

### Clinical Status Badges
- **Normal**: `border border-[#A7F3D0] bg-[#ECFDF5] text-[#166534] rounded-full px-2.5 py-0.5 text-xs font-medium`
- **Elevated**: `border border-[#FDE68A] bg-[#FFFBEB] text-[#9A3412] rounded-full px-2.5 py-0.5 text-xs font-medium`
- **Attention**: `border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] rounded-full px-2.5 py-0.5 text-xs font-medium`

---

## 6. Pre-Commit Checklist for Agents

Before completing any frontend task:
1. [ ] **No Gradients**: Verify that `bg-gradient-*` or inline linear gradients do not exist in your changes.
2. [ ] **Palette Consistency**: Confirm canvas uses `#F4F7FB`, borders use `#D2DEEA`, and primary actions use `#16405B`.
3. [ ] **Editorial Typography**: Ensure headlines use `font-serif font-normal` with italic accents where appropriate.
4. [ ] **Type Check**: Run `npx tsc --noEmit` and confirm zero TypeScript errors.
5. [ ] **Micro-Interactions**: Confirm clickable buttons include `active:scale-95 transition-all duration-200`.
