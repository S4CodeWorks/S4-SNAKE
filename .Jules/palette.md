## 2024-05-18 - Modal Accessibility
**Learning:** Custom UI components in this repository, such as modals and interactive toggles, require manual accessibility management (e.g., ARIA attributes like `role="dialog"`, explicit `:focus-visible` styles, and keyboard navigation like Escape-to-close).
**Action:** Add role="dialog", aria-modal="true", and aria-label attributes to custom modal divs, add global Escape key listeners to close active modals, and ensure interactive elements have clear :focus-visible states.
