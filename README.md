# Modern Password Generator

A responsive, client-side password generator built with vanilla JavaScript, featuring cryptographically secure randomness via the Web Crypto API, real-time strength evaluation, and single-click clipboard copying.

---

## Features

- **Cryptographically Secure Randomness:** Powered by `window.crypto.getRandomValues()` instead of pseudo-random methods (`Math.random()`).
- **Granular Controls:** Customizable character length (6 to 32 characters) with toggles for uppercase, lowercase, numeric, and symbol character sets.
- **Guaranteed Character Inclusion:** Guarantees that at least one character from each selected category is included, then shuffles via the Fisher-Yates algorithm.
- **Live Password Strength Meter:** Instant visual and textual feedback (Weak, Medium, Strong, Very Strong) evaluated across length and entropy diversity.
- **One-Click Clipboard Copy:** Integrated with the modern Clipboard API, complete with temporary visual confirmation states.
- **Accessible & Responsive Design:** Dark developer-tool UI built with CSS custom properties, responsive Flexbox layout, and full keyboard/screen-reader compatibility.

---

## Tech Stack

- **HTML5:** Semantic markup, ARIA live regions, and form controls.
- **CSS3:** Custom properties, Flexbox, custom range-slider styling, and micro-transitions.
- **JavaScript (ES6+):** Vanilla JavaScript, Web Crypto API (`window.crypto`), and Clipboard API (`navigator.clipboard`).

---

## Project Structure

```text
password-generator/
│
├── index.html     # Semantic UI and accessibility structure
├── style.css      # Design tokens, dark theme, and responsive styles
├── script.js      # CSPRNG generation logic, strength scoring, and DOM events
└── README.md      # Project documentation