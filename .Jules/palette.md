## 2024-08-21 - Custom UI Modal Accessibility
**Learning:** The custom vanilla JS modals in this app require explicit ARIA attributes (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`) and manual event listeners for keyboard accessibility, specifically handling the Escape key to close `.modal.active` elements.
**Action:** When working with vanilla JS modals without a UI library, always ensure you manually add `role="dialog"`, link the title with `aria-labelledby`, and provide an Escape key listener to close them.
