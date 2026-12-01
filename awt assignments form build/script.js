/**
 * BOOKNEST – ONLINE BOOK STORE
 * Features:
 * - Responsive Navigation & Active Scrollspy
 * - Live Search & Category Filtering for Books
 * - Google Form Embed Loader & Illustrative Preview Switcher
 * - Shopping Cart Drawer, Promo Code (READ15), Checkout & Receipt
 */

document.addEventListener('DOMContentLoaded', () => {
    // =========================================================================
    // 1. TOAST HELPER
    // =========================================================================
    const toastEl = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    let toastTimer = null;

    function showToast(message) {
        if (!toastEl || !toastMsg) return;
        toastMsg.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('show');
        }, 3000);
    }

    // =========================================================================
    // 2. NAVIGATION & SCROLLSPY
    // =========================================================================
    const header = document.getElementById('navbar');
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = menuToggle.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars');
                icon.classList.toggle('fa-xmark');
            }
        });

        navLinks.forEach((link) => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                if (icon) {
                    icon.classList.add('fa-bars');
                    icon.classList.remove('fa-xmark');
                }
            });
        });
    }

    window.addEventListener('scroll', () => {
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 30);
        }

        let currentId = '';
        document.querySelectorAll('section[id]').forEach((section) => {
            const top = section.offsetTop - 130;
            if (window.scrollY >= top && window.scrollY < top + section.offsetHeight) {
                currentId = section.getAttribute('id');
            }
        });

        navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        });
    });

    // =========================================================================
    // 3. BOOK SEARCH & CATEGORY FILTERING
    // =========================================================================
    const tabBtns = document.querySelectorAll('#category-tabs .tab-btn');
    const bookCards = document.querySelectorAll('.book-card');
    const searchInput = document.getElementById('book-search-input');
    const noBooksMsg = document.getElementById('no-books-msg');
    let activeCategory = 'all';

    function filterBooks() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        let visibleCount = 0;

        bookCards.forEach((card) => {
            const cat = card.getAttribute('data-category');
            const title = (card.getAttribute('data-title') || '').toLowerCase();
            const author = (card.getAttribute('data-author') || '').toLowerCase();

            const matchesCategory = activeCategory === 'all' || cat === activeCategory;
            const matchesSearch = !query || title.includes(query) || author.includes(query);

            if (matchesCategory && matchesSearch) {
                card.style.display = 'flex';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        if (noBooksMsg) {
            noBooksMsg.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    }

    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            tabBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.getAttribute('data-category') || 'all';
            filterBooks();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', filterBooks);
    }

    // =========================================================================
    // 4. GOOGLE FORM EMBED LOADER & PREVIEW TOGGLE
    // =========================================================================
    const formIframe = document.getElementById('google-form-iframe');
    const placeholderView = document.getElementById('placeholder-form-view');
    const urlInput = document.getElementById('google-form-url-input');
    const loadFormBtn = document.getElementById('load-google-form-btn');
    const toggleModeBtn = document.getElementById('toggle-form-mode-btn');
    const sampleFeedbackForm = document.getElementById('sample-feedback-form');

    function isValidHttpUrl(value) {
        return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
    }

    function showIframeMode(url) {
        if (!formIframe || !placeholderView) return;
        formIframe.src = url;
        formIframe.style.display = 'block';
        placeholderView.style.display = 'none';
    }

    function showPlaceholderMode() {
        if (!formIframe || !placeholderView) return;
        formIframe.style.display = 'none';
        placeholderView.style.display = 'block';
    }

    // Check if HTML already has a real URL or saved URL in localStorage
    const htmlSrc = formIframe ? formIframe.getAttribute('src') : '';
    const savedFormUrl = localStorage.getItem('booknest_google_form_url');

    if (isValidHttpUrl(htmlSrc)) {
        showIframeMode(htmlSrc);
        if (urlInput) urlInput.value = htmlSrc;
    } else if (isValidHttpUrl(savedFormUrl)) {
        showIframeMode(savedFormUrl);
        if (urlInput) urlInput.value = savedFormUrl;
    } else {
        showPlaceholderMode();
    }

    if (loadFormBtn && urlInput) {
        loadFormBtn.addEventListener('click', () => {
            let raw = urlInput.value.trim();

            // Support pasting full <iframe src="..."> snippet or direct URL
            const match = raw.match(/src=["']([^"']+)["']/i);
            if (match && match[1]) {
                raw = match[1].trim();
            }

            if (!isValidHttpUrl(raw)) {
                showToast('Please enter a valid Google Form embed URL.');
                return;
            }

            if (raw.includes('docs.google.com/forms') && !raw.includes('embedded=true')) {
                raw += raw.includes('?') ? '&embedded=true' : '?embedded=true';
            }

            urlInput.value = raw;
            localStorage.setItem('booknest_google_form_url', raw);
            showIframeMode(raw);
            showToast('Google Form embedded successfully!');
        });
    }

    if (toggleModeBtn && formIframe && placeholderView) {
        toggleModeBtn.addEventListener('click', () => {
            const iframeVisible = formIframe.style.display !== 'none';
            if (iframeVisible) {
                showPlaceholderMode();
                showToast('Showing illustrative layout preview');
            } else {
                const currentUrl = isValidHttpUrl(urlInput?.value)
                    ? urlInput.value.trim()
                    : formIframe.getAttribute('src');

                if (isValidHttpUrl(currentUrl)) {
                    showIframeMode(currentUrl);
                    showToast('Showing live Google Form iframe');
                } else {
                    showToast('Paste your Google Form Embed URL above first to view live iframe');
                }
            }
        });
    }

    if (sampleFeedbackForm) {
        sampleFeedbackForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('Demo preview submitted! Replace URL with your Google Form for live responses.');
            sampleFeedbackForm.reset();
        });
    }

    // =========================================================================
    // 5. SHOPPING CART & ORDER CHECKOUT
    // =========================================================================
    let cart = [];
    let promoApplied = false;
    const SHIPPING_FEE = 2.5;
    const PROMO_RATE = 0.15;

    try {
        const stored = localStorage.getItem('booknest_cart');
        if (stored) cart = JSON.parse(stored);
    } catch {
        cart = [];
    }

    const cartOverlay = document.getElementById('cart-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const openCartBtn = document.getElementById('open-cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const emptyBrowseBtn = document.getElementById('empty-browse-btn');
    const cartBadgeCount = document.getElementById('cart-badge-count');
    const cartTotalPreview = document.getElementById('cart-total-preview');
    const cartDrawerCount = document.getElementById('cart-drawer-count');
    const cartEmptyEl = document.getElementById('cart-empty');
    const cartFilledEl = document.getElementById('cart-filled');
    const cartFooterEl = document.getElementById('cart-footer');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const cartDiscountRow = document.getElementById('cart-discount-row');
    const cartDiscountEl = document.getElementById('cart-discount');
    const cartShippingEl = document.getElementById('cart-shipping');
    const cartGrandTotalEl = document.getElementById('cart-grand-total');
    const promoInput = document.getElementById('promo-code-input');
    const applyPromoBtn = document.getElementById('apply-promo-btn');
    const promoFeedback = document.getElementById('promo-feedback');
    const clearCartBtn = document.getElementById('clear-cart-btn');
    const checkoutBtn = document.getElementById('checkout-btn');

    const modalOverlay = document.getElementById('modal-overlay');
    const checkoutModal = document.getElementById('checkout-modal');
    const closeCheckoutBtn = document.getElementById('close-checkout-btn');
    const backToBagBtn = document.getElementById('back-to-bag-btn');
    const checkoutForm = document.getElementById('checkout-form');
    const checkoutPayable = document.getElementById('checkout-payable');

    const receiptModal = document.getElementById('receipt-modal');
    const receiptDetails = document.getElementById('receipt-details');
    const closeReceiptBtn = document.getElementById('close-receipt-btn');
    const receiptToFeedback = document.getElementById('receipt-to-feedback');

    function getCartTotals() {
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const discount = promoApplied ? subtotal * PROMO_RATE : 0;
        const shipping = subtotal - discount >= 25 || subtotal === 0 ? 0 : SHIPPING_FEE;
        const total = Math.max(0, subtotal - discount + shipping);
        return { subtotal, discount, shipping, total };
    }

    function saveAndRenderCart() {
        localStorage.setItem('booknest_cart', JSON.stringify(cart));
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        const { subtotal, discount, shipping, total } = getCartTotals();

        if (cartBadgeCount) cartBadgeCount.textContent = totalQty;
        if (cartDrawerCount) cartDrawerCount.textContent = `(${totalQty})`;
        if (cartTotalPreview) cartTotalPreview.textContent = `$${subtotal.toFixed(2)}`;

        if (cart.length === 0) {
            if (cartEmptyEl) cartEmptyEl.style.display = 'block';
            if (cartFilledEl) cartFilledEl.style.display = 'none';
            if (cartFooterEl) cartFooterEl.style.display = 'none';
            return;
        }

        if (cartEmptyEl) cartEmptyEl.style.display = 'none';
        if (cartFilledEl) cartFilledEl.style.display = 'block';
        if (cartFooterEl) cartFooterEl.style.display = 'flex';

        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = cart.map((item) => `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.title}">
                    <div class="cart-item-info">
                        <strong>${item.title}</strong>
                        <small>${item.author} • $${item.price.toFixed(2)}</small>
                        <div class="qty-controls">
                            <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}">-</button>
                            <span>${item.qty}</span>
                            <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
                        </div>
                    </div>
                    <div class="cart-item-right">
                        <strong>$${(item.price * item.qty).toFixed(2)}</strong>
                        <button type="button" class="remove-item-btn" data-action="del" data-id="${item.id}" aria-label="Remove item">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            `).join('');
        }

        if (cartSubtotalEl) cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        if (cartDiscountRow && cartDiscountEl) {
            cartDiscountRow.style.display = promoApplied && discount > 0 ? 'flex' : 'none';
            cartDiscountEl.textContent = `-$${discount.toFixed(2)}`;
        }
        if (cartShippingEl) {
            cartShippingEl.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
        }
        if (cartGrandTotalEl) cartGrandTotalEl.textContent = `$${total.toFixed(2)}`;
    }

    function openCart() {
        cartDrawer?.classList.add('active');
        cartOverlay?.classList.add('active');
    }

    function closeCart() {
        cartDrawer?.classList.remove('active');
        cartOverlay?.classList.remove('active');
    }

    openCartBtn?.addEventListener('click', openCart);
    closeCartBtn?.addEventListener('click', closeCart);
    cartOverlay?.addEventListener('click', closeCart);
    emptyBrowseBtn?.addEventListener('click', closeCart);

    document.querySelectorAll('.btn-add-cart').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const title = btn.getAttribute('data-title');
            const author = btn.getAttribute('data-author');
            const price = parseFloat(btn.getAttribute('data-price'));
            const img = btn.getAttribute('data-img');

            const existing = cart.find((item) => item.id === id);
            if (existing) {
                existing.qty += 1;
            } else {
                cart.push({ id, title, author, price, img, qty: 1 });
            }

            saveAndRenderCart();
            showToast(`Added "${title}" to your book bag`);
        });
    });

    cartItemsContainer?.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');
        const item = cart.find((i) => i.id === id);
        if (!item) return;

        if (action === 'inc') item.qty += 1;
        else if (action === 'dec') {
            if (item.qty > 1) item.qty -= 1;
            else cart = cart.filter((i) => i.id !== id);
        } else if (action === 'del') {
            cart = cart.filter((i) => i.id !== id);
        }
        saveAndRenderCart();
    });

    applyPromoBtn?.addEventListener('click', () => {
        const code = promoInput ? promoInput.value.trim().toUpperCase() : '';
        if (code === 'READ15') {
            promoApplied = true;
            if (promoFeedback) {
                promoFeedback.textContent = '15% discount applied!';
                promoFeedback.style.color = '#2E7D32';
            }
            saveAndRenderCart();
            showToast('Promo code READ15 applied!');
        } else {
            if (promoFeedback) {
                promoFeedback.textContent = 'Invalid code. Try READ15 for 15% off.';
                promoFeedback.style.color = '#C0392B';
            }
        }
    });

    clearCartBtn?.addEventListener('click', () => {
        cart = [];
        promoApplied = false;
        saveAndRenderCart();
        showToast('Book bag cleared');
    });

    function closeAllModals() {
        modalOverlay?.classList.remove('active');
        checkoutModal?.classList.remove('active');
        receiptModal?.classList.remove('active');
    }

    checkoutBtn?.addEventListener('click', () => {
        if (cart.length === 0) return;
        closeCart();
        const { total } = getCartTotals();
        if (checkoutPayable) checkoutPayable.textContent = `$${total.toFixed(2)}`;
        modalOverlay?.classList.add('active');
        checkoutModal?.classList.add('active');
    });

    closeCheckoutBtn?.addEventListener('click', closeAllModals);
    modalOverlay?.addEventListener('click', closeAllModals);
    backToBagBtn?.addEventListener('click', () => {
        closeAllModals();
        openCart();
    });

    checkoutForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('order-name').value.trim();
        const email = document.getElementById('order-email').value.trim();
        const address = document.getElementById('order-address').value.trim();
        const payment = document.getElementById('order-payment').value;
        const { total } = getCartTotals();
        const orderId = '#BN-' + Math.floor(1000 + Math.random() * 9000);

        if (receiptDetails) {
            const listHtml = cart.map((i) => `<div>• ${i.title} × ${i.qty} — <strong>$${(i.price * i.qty).toFixed(2)}</strong></div>`).join('');
            receiptDetails.innerHTML = `
                <div><strong>Order ID:</strong> ${orderId}</div>
                <div><strong>Customer:</strong> ${name} (${email})</div>
                <div><strong>Address:</strong> ${address}</div>
                <div><strong>Payment:</strong> ${payment}</div>
                <hr style="margin: 10px 0; border: none; border-top: 1px dashed #8B5E3C;">
                ${listHtml}
                <hr style="margin: 10px 0; border: none; border-top: 1px dashed #8B5E3C;">
                <div><strong>Total Paid:</strong> $${total.toFixed(2)}</div>
            `;
        }

        checkoutModal?.classList.remove('active');
        receiptModal?.classList.add('active');
        cart = [];
        promoApplied = false;
        saveAndRenderCart();
        checkoutForm.reset();
        showToast(`Order ${orderId} confirmed!`);
    });

    closeReceiptBtn?.addEventListener('click', closeAllModals);
    receiptToFeedback?.addEventListener('click', closeAllModals);

    saveAndRenderCart();
});
