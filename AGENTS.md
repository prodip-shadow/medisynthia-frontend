# MediSynthia Frontend Guidelines

## Workflow
- Before starting a redesign, new feature, or non-trivial refactor, present the audit/diagnosis and proposed direction first and wait for user confirmation before editing files.
- Always inspect the existing component(s) first, map out every existing feature, API call, state, and handler, and preserve all functionality unchanged when redesigning the UI.
- Choose overlay vs. page navigation by form complexity: use a centered modal for 1 field/quick action, a right-side slide-over drawer for 2–3 fields (or any form that fits cleanly without scrolling), and navigate to a dedicated page only if a drawer would require scrolling or a dedicated route already exists.

## Storefront Layout & Responsiveness
- Use the wide responsive page container `w-full max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-14 2xl:px-20` across storefront pages so content scales cleanly from 320px mobile screens to wide desktop monitors without excessive side margins.
- Keep the homepage hero banner inside the main container as a rounded card (`rounded-[12px] sm:rounded-[16px]`) rather than full-bleed edge-to-edge.
- Keep homepage "Shop by category" items circular (`rounded-full`) in a responsive grid (`grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8`).
- Use `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6` for product grids, and keep `ProductCard` safe on narrow 320px–375px 2-column viewports (`flex-wrap` price/stock row, `whitespace-nowrap` action buttons).
- Keep slide-over drawers (prescription upload, mobile navigation) mounted in the DOM using `visible pointer-events-auto` / `invisible pointer-events-none` and animate only `transform` (`will-change-transform`) and `opacity` over `300ms cubic-bezier(0.22, 1, 0.36, 1)` without `backdrop-blur` on the full-screen backdrop so opening/closing is smooth on all devices.
- Keep navbar actions, category links, and the Cart button high-contrast (`#111827` labels, `14%–18%` borders, `#047857` Cart icon and count pill), and support `Ctrl+K` / `Cmd+K` to focus the navbar search input.
- On `< md` mobile viewports, keep cart item cards compact with checkbox + thumbnail on the left, title + unit/line price in the middle, and delete button above the `− qty +` stepper on the right.

## Visual System (Clinical, Calm, Trustworthy)
- **Surfaces & Text:** Ink light neutral ramp (`#f5f7fa` page canvas, `#ffffff` cards, `#eceff4` subtle raised surfaces, `#111827` primary, `#4b5565` secondary, `#6b7487` muted, `border-[#111827]/[0.08]` hairlines).
- **Accent:** Use `#047857` emerald as the single brand accent; avoid hue gradients, colored glow shadows, and saturated status pills.
- **Footer:** Use solid deep emerald (`#065f46`) with white/80% white text and `border-white/15` hairlines (avoid gradients).
- **Typography & Icons:** Use `Geist Sans` for UI (`font-medium` headings, sentence case) and `Geist Mono` (`tabular-nums`) for prices, discounts, counts, and pagination. Use `lucide-react` icons at `strokeWidth={1.5}` and 6px status dots for stock availability.
- **Motion:** Avoid `transition-all`, `animate-pulse`/`animate-spin` on static placeholders, and card hover scaling; transition only `color`, `background-color`, `border-color`, `opacity`, and `transform` with `cubic-bezier(0.22, 1, 0.36, 1)`.
