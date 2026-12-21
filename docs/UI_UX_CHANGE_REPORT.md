# GTH UI/UX Change Report

## Summary

Implemented a cohesive UI/UX refinement across the public homepage, customer account overview, and authentication screens. The work focuses on premium fintech presentation, clearer hierarchy, purposeful motion, and a lightweight 3D-inspired experience without adding a heavy WebGL dependency.

## 1. Visual system refinement

- Re-aligned the core surfaces with the Obsidian Liquidity design direction.
- Moved primary actions, focus states, and primary status accents toward the emerald/lime brand palette.
- Replaced the previous navy-heavy surface values with the documented obsidian, charcoal, and green-tinted hierarchy.
- Preserved blue, violet, cyan, and asset-specific colors as supporting accents rather than the main product identity.
- Updated the glass panel treatment to match the darker obsidian surface family.

## 2. Homepage experience

- Added a restrained global-markets hero visual with orbiting rings, connected nodes, a market globe, and a live-status indicator.
- Added a subtle technical grid and ambient lighting to the hero to give it more depth without overwhelming the content.
- Kept the existing platform preview and illustrative disclosure visible, so the visual polish does not blur the distinction between demo and live services.
- Improved the hero visual hierarchy by pairing the new scene with the existing interactive trajectory preview.

## 3. Customer dashboard experience

- Added staggered entrance motion to the KPI card group.
- Rebalanced KPI accent colors so the dashboard follows the same emerald-first brand language.
- Kept the Demo/Live disclosure and unavailable states intact; no financial or operational claims were changed.

## 4. Motion and accessibility

- Added reusable staggered section animation support.
- Added orbit rotation, node floating, and core pulse animations to the hero scene.
- Added explicit `prefers-reduced-motion` overrides for the new motion.
- Kept the hero scene semantic and labelled for assistive technology.
- Used CSS/SVG-style DOM primitives rather than a new 3D runtime to keep bundle size, loading time, and deployment complexity low.

## 5. Scroll and authentication animation pass

- Added IntersectionObserver-powered scroll reveals for major homepage sections.
- Added a staggered reveal sequence for homepage asset cards.
- Added an animated authentication background with perspective grid, orbit rings, floating nodes, ambient glows, and security/market symbols.
- Added a floating entrance animation for the login, registration, and recovery card.
- Added staggered field and action animations for login and account creation forms.
- Added reduced-motion overrides for all new scroll, orbit, glow, card, and field animations.

## 6. Homepage product showcase

- Added a reusable `ContainerScroll` presentation component based on the supplied visual reference.
- Kept the framed platform preview and layered shadow treatment while removing the scroll-controlled rotation and sticky stage after visual review.
- The hero is now a clean, static composition with the animated market-feed background providing the motion.

## 7. Animated market-feed background

- Added a reusable `MarketFeedBackground` component for the homepage hero.
- Added animated green/red market lines, ticker cards, a scanning data beam, moving grid, and scrolling market-category ribbon.
- Used fictional symbols and explicit “Illustrative market feed · demo visual” labelling so the animation does not imply a licensed live feed.
- Added reduced-motion handling for all market-feed animation layers.

The same market-feed background is now also used by the authentication shell, giving Login, Register, and password recovery pages the full-screen animated treatment from the supplied reference while retaining the existing GTH glass form and security disclosures.

## Files changed

- `src/styles/index.css`
- `src/components/public/HeroOrbit.tsx`
- `src/components/public/ContainerScroll.tsx`
- `src/components/public/MarketFeedBackground.tsx`
- `src/layouts/AuthLayout.tsx`
- `src/pages/authPages.tsx`
- `src/components/auth/AuthMotion.tsx`
- `src/components/ui/ScrollReveal.tsx`
- `src/pages/PublicPages.tsx`
- `src/pages/customer/CustomerOverviewAndMarkets.tsx`
- `docs/UI_UX_CHANGE_REPORT.md`

## Verification

The implementation should be verified with:

```text
npm run typecheck
npm run lint
npm test
npm run build
```

The visual verification checklist is to inspect the homepage and customer overview at 360px, 768px, 1024px, and 1440px, then confirm reduced-motion behavior and that the Demo/Live disclosures remain clear.
