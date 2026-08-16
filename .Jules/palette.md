## 2024-05-30 - Improve Modal Accessibility & Keyboard Navigation
**Learning:** The application's modals and custom UI controls (toggles, buttons) lacked clear screen reader semantics and keyboard interaction affordances (e.g., closing on Escape, visible focus states).
**Action:** Apply `role="dialog"`, `aria-modal="true"`, and `aria-labelledby` to all custom modals. Add `Escape` key dismissal to modal implementations. Ensure all interactive components have explicit `:focus-visible` styles.
