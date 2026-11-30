# 🌿 Botanical Roast | Artisan Campus Cafeteria & Kitchen
### Advanced Web Technologies (AWT) Lab Task: Professional Web Integration with Google Forms & Complete E-Commerce Ordering System

---

## 📌 Project Overview
Yeh project **AWT Lab Task** ke liye ek modern, award-winning standard ka **Full-Featured Cafeteria & Online Ordering Web Portal** hai. Isme:
1. **Google Forms Integration:** Google Feedback Form ko website ke design mein seamlessly embed kiya gaya hai without any iframe visual mismatch.
2. **Complete Order & Add to Cart Process:** Full interactive cart drawer, promo discount system, multi-option checkout, and printable receipt generator!

---

## 🛒 Order Process & Add to Cart Features

### 1. Add to Cart on Menu Items
- Har bistro menu item par **"Add to Order"** button diya gaya hai.
- Button click karne par:
  - Button state change hoti hai (*"Added!"*).
  - Toast notification popup show hota hai.
  - Cart badge aur preview balance foran update hote hain.
  - Cart data **LocalStorage** mein persist hota hai (page refresh karne par bhi order gayab nahi hota).

### 2. Slide-out Cart Drawer
- Navbar mein **Cart Button** aur mobile users ke liye **Floating Cart Button** diya gaya hai.
- Drawer ke andar:
  - Added items ki list with image, name, price.
  - Quantity Increment (`+`) aur Decrement (`-`) buttons.
  - Item delete/trash button.
  - **Special Kitchen Notes:** Barista aur chef ke liye custom instructions (e.g., *"Extra hot, oat milk, no sugar"*).
  - **Student Promo Coupon:** Enter **`STUDENT15`** to get an instant **15% Student Discount**!
  - Bill breakdown: Subtotal, Discount, Free Campus Tax, and Final Total.
  - *"Proceed to Checkout"* button.

### 3. Comprehensive Checkout Process
- **Step 1 - Diner Info:** Name, Roll/Student ID, WhatsApp/Phone, Campus Email.
- **Step 2 - Dining / Pickup Options:**
  - 🏢 *Express Counter Pickup* (Ground Floor Hall A)
  - 🍽️ *Dine-in Table* (with Table Number input)
  - 🚚 *Campus Department Delivery* (Room / Lab name)
- **Step 3 - Payment Methods:**
  - 💵 *Cash at Counter upon Pickup*
  - 💳 *Campus Student ID Card*
  - 📱 *JazzCash / EasyPaisa / Online*

### 4. Order Confirmation & Printable Receipt Generator
- Unique Order ID generate hota hai (e.g. `#BR-7842`).
- Live kitchen status: *"🍳 Preparing Fresh • Ready in 6 Mins"*.
- Customer info, itemized table, and total billing summary.
- **Print / Save Receipt Button:** Print layout enabled (`Ctrl + P` / Window Print).
- **Direct Feedback Link:** User receipt dekhne ke baad direct Google Form par scroll karke rating de sakta hai!

---

## 📋 Google Form Integration (Lab Task Core Requirement)

Google Forms par jayein ([forms.google.com](https://forms.google.com)):
1. **Title:** `Cafeteria Customer Feedback Form`
2. **Questions:**
   - **Full Name** (*Short Answer*)
   - **Email Address** (*Short Answer*)
   - **Select Your Role** (*Dropdown*: Student, Faculty, Staff, Visitor)
   - **How was our food?** (*Multiple Choice*: Delicious & Fresh, Good, Average, Needs Improvement)
   - **Rate our service** (*Linear Scale 1–5*)
   - **Your Suggestions** (*Paragraph*)
3. **Theme Colors:**
   - Header Color: Dark Green (`#173e27` / `#245c3a`)
   - Background Color: Pale Green (`#f4f8f3`)
4. **Embed:** Click **Send** → **`<>` (Embed HTML)** → Copy `src="..."` URL.
5. Website ke Customer Feedback section mein bane input box mein paste karein aur **"Load Form"** dabayein!

---

## 🚀 How to Run the Project

```powershell
# Tareeqa 1: Browser mein direct launch karein
start index.html

# Tareeqa 2: Local server chala kar run karein
python -m http.server 3000
```
Browser URL: `http://localhost:3000`
