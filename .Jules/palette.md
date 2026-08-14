## 2024-05-18 - Added focus visible states for keyboard navigation
**Learning:** Found that custom buttons, modal close buttons and input toggles lacked visual feedback when navigating by keyboard, which severely hindered keyboard accessibility.
**Action:** Added global `.menu-btn:focus-visible`, `.close-btn:focus-visible`, `#fullscreen-btn:focus-visible` and `.toggle input:focus-visible + label` styling in `styles.css` to provide a clear, green outline without compromising mouse interaction styles.
