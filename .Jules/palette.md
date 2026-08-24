## 2026-08-24 - Modal Accessibility in Vanilla JS
**Learning:** Custom vanilla JS modals require explicit keyboard (Escape) and click-outside management for accessibility, but critical-path modals like "Game Over" must intentionally opt-out of standard Escape-to-close patterns to prevent bypassing explicit choices.
**Action:** When adding standard modal close patterns (Escape/click-outside), always verify if certain active states should be excluded from these patterns to preserve intended user flows.
