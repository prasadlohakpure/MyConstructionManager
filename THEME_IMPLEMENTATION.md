# MyConstructionManager — UI Theme & UX Implementation Guide

## 1. Overview
This theme (**"Nirmana Slate & Safety Amber"**) is tailored for Indian construction workflows across two environments:
- **Site Field (Mobile/Tablet):** High-contrast `field-sunlight` mode, `44px` minimum tap targets, and animated offline-sync indicators for `SDRForm.jsx`.
- **Office / Accounting (Desktop):** Tabular-numeral `₹` formatting, GSTIN validation states, receipt-style GST breakdowns, and `0NEX` enterprise feature-flag badges.

---

## 2. Installation & Import Order
Place the CSS files in `frontend/src/styles/` and import them in `frontend/src/main.jsx` (or `frontend/src/App.jsx`) in this exact order:

```jsx
import './styles/design-tokens.css';
import './styles/mcm-ui.css';