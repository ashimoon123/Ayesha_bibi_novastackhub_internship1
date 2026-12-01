# BookNest – Online Book Store (AWT Lab Task)

A warm, responsive **Online Book Store** built with **HTML5, CSS3, and JavaScript**, featuring an integrated **Google Form** (`BookNest – Customer Feedback & Book Request`) styled to match the website's aesthetic.

---

## Project Structure

```text
awt assignments form build/
├── index.html   # Website layout (Home, Browse Books, About Us, Customer Feedback, Contact Us, Cart & Checkout)
├── style.css    # Warm literary color palette (#FFF9F2, #8B5E3C, #E8B98A, #333333, #C47A44)
├── script.js    # Search & category filtering, cart/order flow, Google Form URL embed loader
└── README.md    # Setup & AWT submission instructions
```

---

## Color Palette Used

| Element | Hex Color |
|---|---|
| Background | `#FFF9F2` |
| Primary | `#8B5E3C` |
| Secondary | `#E8B98A` |
| Text | `#333333` |
| Buttons | `#C47A44` |

---

## Google Form Setup Instructions

1. Open [Google Forms](https://forms.google.com/) and create a form titled:
   **`BookNest – Customer Feedback & Book Request`**
2. Description:
   `Help us improve your reading experience. Share your feedback or request your favorite books.`
3. Add these questions:
   - **Full Name** (Short answer)
   - **Email Address** (Short answer)
   - **Which book category do you like?** (Dropdown)
   - **Your favorite book** (Short answer)
   - **How was your shopping experience?** (Multiple choice)
   - **Rate our website** (Linear scale 1–5)
   - **Suggestions** (Paragraph)
4. Customize Google Form Theme:
   - Header color: `#8B5E3C`
   - Background color: `#FFF9F2`
5. Click **Send / Publish** → **Embed HTML (`<>`)** → copy the embed URL inside `src="..."`.
6. Paste your URL either:
   - Directly inside `index.html` (`id="google-form-iframe"` replacing `YOUR_GOOGLE_FORM_EMBED_URL`), **or**
   - Into the **"Load Form"** input box inside the **Customer Feedback** section on the live page.

---

## How to Run

Open `index.html` directly in your browser or run a local server:

```powershell
python -m http.server 3000
```

Then open `http://localhost:3000`.
