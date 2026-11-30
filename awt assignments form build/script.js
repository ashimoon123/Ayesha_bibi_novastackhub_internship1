/**
 * BOTANICAL ROAST | COMPREHENSIVE CAFETERIA SCRIPTS
 * Features:
 * 1. Toast Notification System
 * 2. Responsive Mobile Navigation & Sticky Header
 * 3. Menu Category Filtering
 * 4. FAQ Accordion
 * 5. Google Form Embed Management & Instant Tester
 * 6. Full E-Commerce Cart System (Add to cart, Qty +/-, Promo Code, LocalStorage)
 * 7. Multi-Option Order Checkout System (Counter, Dine-in, Dept Delivery)
 * 8. Order Confirmation Receipt Generator with Print Support
 */

document.addEventListener('DOMContentLoaded', () => {
    // =========================================================================
    // 1. TOAST NOTIFICATION HELPER
    // =========================================================================
    const toast = document.getElementById('toast-notify');
    const toastText = document.getElementById('toast-text');

    function showToast(message, isSuccess = true) {
        if (!toast || !toastText) return;
        toastText.textContent = message;
        const icon = toast.querySelector('i');
        if (icon) {
            icon.className = isSuccess ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
            icon.style.color = isSuccess ? '#82e2a3' : '#f87171';
        }
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3200);
    }

    // =========================================================================
    // 2. MOBILE MENU & HEADER SCROLL
    // =========================================================================
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const header = document.getElementById('navbar');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const bars = menuToggle.querySelectorAll('.bar');
            if (bars.length === 3) {
                if (navMenu.classList.contains('active')) {
                    bars[0].style.transform = 'translateY(8.5px) rotate(45deg)';
                    bars[1].style.opacity = '0';
                    bars[2].style.transform = 'translateY(-8.5px) rotate(-45deg)';
                } else {
                    bars[0].style.transform = 'none';
                    bars[1].style.opacity = '1';
                    bars[2].style.transform = 'none';
                }
            }
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                const bars = menuToggle.querySelectorAll('.bar');
                if (bars.length === 3) {
                    bars[0].style.transform = 'none';
                    bars[1].style.opacity = '1';
                    bars[2].style.transform = 'none';
                }
            });
        });
    }

    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        let current = '';
        const sections = document.querySelectorAll('section[id]');
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // =========================================================================
    // 3. MENU CATEGORY FILTERING
    // =========================================================================
    const filterButtons = document.querySelectorAll('.menu-tab-btn');
    const menuCards = document.querySelectorAll('.menu-item-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            menuCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(12px)';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 60);
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // =========================================================================
    // 4. FAQ ACCORDION
    // =========================================================================
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        if (questionBtn) {
            questionBtn.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                faqItems.forEach(other => other.classList.remove('active'));
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });

    // =========================================================================
    // 5. GOOGLE FORM EMBED MANAGEMENT & TESTER
    // =========================================================================
    const iframe = document.getElementById('google-form-iframe');
    const customUrlInput = document.getElementById('custom-form-url');
    const applyUrlBtn = document.getElementById('apply-url-btn');
    const toggleViewBtn = document.getElementById('toggle-view-btn');
    const fallbackCard = document.getElementById('fallback-card');
    const iframeLoader = document.getElementById('iframe-loader');

    const savedUrl = localStorage.getItem('botanical_roast_form_url');
    if (savedUrl && iframe) {
        iframe.src = savedUrl;
        if (customUrlInput) customUrlInput.value = savedUrl;
    }

    if (applyUrlBtn && customUrlInput && iframe) {
        applyUrlBtn.addEventListener('click', () => {
            let inputUrl = customUrlInput.value.trim();

            if (!inputUrl) {
                showToast('Please paste a valid Google Form embed URL', false);
                return;
            }

            const iframeMatch = inputUrl.match(/src=["'](.*?)["']/);
            if (iframeMatch && iframeMatch[1]) {
                inputUrl = iframeMatch[1];
            }

            if (inputUrl.includes('docs.google.com/forms') && !inputUrl.includes('embedded=true')) {
                inputUrl += inputUrl.includes('?') ? '&embedded=true' : '?embedded=true';
            }

            if (iframeLoader) iframeLoader.style.display = 'flex';
            iframe.style.display = 'none';
            if (fallbackCard) fallbackCard.style.display = 'none';

            iframe.src = inputUrl;
            localStorage.setItem('botanical_roast_form_url', inputUrl);

            iframe.onload = () => {
                if (iframeLoader) iframeLoader.style.display = 'none';
                iframe.style.display = 'block';
            };

            setTimeout(() => {
                if (iframeLoader) iframeLoader.style.display = 'none';
                iframe.style.display = 'block';
            }, 1200);

            showToast('Google Form loaded & integrated successfully!');
        });
    }

    if (toggleViewBtn && iframe && fallbackCard) {
        let isFallback = false;
        toggleViewBtn.addEventListener('click', () => {
            isFallback = !isFallback;
            if (isFallback) {
                iframe.style.display = 'none';
                fallbackCard.style.display = 'block';
                toggleViewBtn.innerHTML = '<i class="fa-solid fa-arrow-rotate-left"></i> Switch Back to Live Google Form Iframe';
                showToast('Switched to Native Question Preview');
            } else {
                iframe.style.display = 'block';
                fallbackCard.style.display = 'none';
                toggleViewBtn.innerHTML = '<i class="fa-solid fa-sliders"></i> Toggle between Live Google Form Iframe & Fallback Demo';
                showToast('Switched to Google Form Iframe');
            }
        });
    }

    const nativeForm = document.getElementById('native-feedback-form');
    if (nativeForm) {
        nativeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('Thank you! Your feedback has been recorded.');
            nativeForm.reset();
        });
    }

    // =========================================================================
    // 6. E-COMMERCE CART SYSTEM
    // =========================================================================
    let cart = [];
    let isPromoApplied = false;
    let promoDiscountPercent = 0.15; // 15% discount with STUDENT15

    // Load cart from LocalStorage
    try {
        const storedCart = localStorage.getItem('botanical_cafeteria_cart');
        if (storedCart) {
            cart = JSON.parse(storedCart);
        }
    } catch (e) {
        cart = [];
    }

    // DOM Elements for Cart
    const openCartBtn = document.getElementById('open-cart-btn');
    const floatingCartBtn = document.getElementById('floating-cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartBadgeCount = document.getElementById('cart-badge-count');
    const floatingCartCount = document.getElementById('floating-cart-count');
    const cartTotalPreview = document.getElementById('cart-total-preview');
    const cartItemsCounter = document.getElementById('cart-items-counter');
    const cartEmptyView = document.getElementById('cart-empty-view');
    const cartFilledView = document.getElementById('cart-filled-view');
    const cartItemsList = document.getElementById('cart-items-list');
    const cartSubtotalElem = document.getElementById('cart-subtotal');
    const discountRow = document.getElementById('discount-row');
    const cartDiscountElem = document.getElementById('cart-discount');
    const cartFinalTotalElem = document.getElementById('cart-final-total');
    const cartFooter = document.getElementById('cart-footer');
    const clearCartBtn = document.getElementById('clear-cart-btn');
    const emptyExploreBtn = document.getElementById('empty-explore-btn');
    const promoInput = document.getElementById('promo-input');
    const applyPromoBtn = document.getElementById('apply-promo-btn');
    const promoStatus = document.getElementById('promo-status');
    const proceedCheckoutBtn = document.getElementById('proceed-checkout-btn');

    // Save Cart Helper
    function saveCart() {
        localStorage.setItem('botanical_cafeteria_cart', JSON.stringify(cart));
        renderCart();
    }

    // Open/Close Cart Drawer
    function openCart() {
        if (cartDrawer && cartOverlay) {
            cartDrawer.classList.add('active');
            cartOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeCart() {
        if (cartDrawer && cartOverlay) {
            cartDrawer.classList.remove('active');
            cartOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (openCartBtn) openCartBtn.addEventListener('click', openCart);
    if (floatingCartBtn) floatingCartBtn.addEventListener('click', openCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
    if (emptyExploreBtn) emptyExploreBtn.addEventListener('click', closeCart);

    // Calculate Totals Helper
    function calculateTotals() {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = isPromoApplied ? (subtotal * promoDiscountPercent) : 0;
        const total = Math.max(0, subtotal - discount);
        return { subtotal, discount, total };
    }

    // Render Cart Contents
    function renderCart() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const { subtotal, discount, total } = calculateTotals();

        // Update Badges & Counters
        if (cartBadgeCount) cartBadgeCount.textContent = totalItems;
        if (floatingCartCount) floatingCartCount.textContent = totalItems;
        if (cartTotalPreview) cartTotalPreview.textContent = `$${subtotal.toFixed(2)}`;
        if (cartItemsCounter) cartItemsCounter.textContent = `${totalItems} item${totalItems === 1 ? '' : 's'}`;

        // Toggle Empty vs Filled States
        if (cart.length === 0) {
            if (cartEmptyView) cartEmptyView.style.display = 'flex';
            if (cartFilledView) cartFilledView.style.display = 'none';
            if (cartFooter) cartFooter.style.display = 'none';
            return;
        }

        if (cartEmptyView) cartEmptyView.style.display = 'none';
        if (cartFilledView) cartFilledView.style.display = 'block';
        if (cartFooter) cartFooter.style.display = 'flex';

        // Render Item Rows
        if (cartItemsList) {
            cartItemsList.innerHTML = '';
            cart.forEach(item => {
                const itemRow = document.createElement('div');
                itemRow.className = 'cart-item-row';
                itemRow.innerHTML = `
                    <img src="${item.img}" alt="${item.name}">
                    <div class="cart-item-info">
                        <strong>${item.name}</strong>
                        <span class="cart-item-unit-price">$${item.price.toFixed(2)} each</span>
                        <div class="cart-item-controls">
                            <button type="button" class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">
                                <i class="fa-solid fa-minus"></i>
                            </button>
                            <span class="qty-val">${item.quantity}</span>
                            <button type="button" class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Increase quantity">
                                <i class="fa-solid fa-plus"></i>
                            </button>
                        </div>
                    </div>
                    <div class="cart-item-right">
                        <span class="cart-item-subtotal">$${(item.price * item.quantity).toFixed(2)}</span>
                        <button type="button" class="cart-item-delete" data-action="remove" data-id="${item.id}" title="Remove item">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                `;
                cartItemsList.appendChild(itemRow);
            });
        }

        // Update Pricing Rows
        if (cartSubtotalElem) cartSubtotalElem.textContent = `$${subtotal.toFixed(2)}`;
        if (discountRow) {
            if (isPromoApplied && discount > 0) {
                discountRow.style.display = 'flex';
                if (cartDiscountElem) cartDiscountElem.textContent = `-$${discount.toFixed(2)}`;
            } else {
                discountRow.style.display = 'none';
            }
        }
        if (cartFinalTotalElem) cartFinalTotalElem.textContent = `$${total.toFixed(2)}`;

        // Update Proceed to Checkout button label
        if (proceedCheckoutBtn) {
            proceedCheckoutBtn.innerHTML = `<span>Proceed to Checkout ($${total.toFixed(2)})</span> <i class="fa-solid fa-arrow-right"></i>`;
        }
    }

    // Add to Cart Buttons on Menu Cards
    const addToCartBtns = document.querySelectorAll('.btn-add-cart');
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseFloat(btn.getAttribute('data-price'));
            const img = btn.getAttribute('data-img');

            const existingItem = cart.find(item => item.id === id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ id, name, price, img, quantity: 1 });
            }

            // Button feedback animation
            const originalHtml = btn.innerHTML;
            btn.classList.add('added');
            btn.innerHTML = `<i class="fa-solid fa-check"></i> Added!`;
            setTimeout(() => {
                btn.classList.remove('added');
                btn.innerHTML = originalHtml;
            }, 900);

            showToast(`Added ${name} to your order tray!`);
            saveCart();
        });
    });

    // Cart List Action Handlers (Quantity +/- & Delete)
    if (cartItemsList) {
        cartItemsList.addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (!target) return;

            const action = target.getAttribute('data-action');
            const id = target.getAttribute('data-id');
            const item = cart.find(i => i.id === id);

            if (!item) return;

            if (action === 'increase') {
                item.quantity += 1;
                saveCart();
            } else if (action === 'decrease') {
                if (item.quantity > 1) {
                    item.quantity -= 1;
                } else {
                    cart = cart.filter(i => i.id !== id);
                    showToast(`Removed ${item.name}`);
                }
                saveCart();
            } else if (action === 'remove') {
                cart = cart.filter(i => i.id !== id);
                showToast(`Removed ${item.name}`);
                saveCart();
            }
        });
    }

    // Clear Cart Button
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear your current order tray?')) {
                cart = [];
                isPromoApplied = false;
                saveCart();
                showToast('Order tray cleared.');
            }
        });
    }

    // Apply Promo Code
    if (applyPromoBtn && promoInput && promoStatus) {
        applyPromoBtn.addEventListener('click', () => {
            const code = promoInput.value.trim().toUpperCase();
            if (code === 'STUDENT15') {
                isPromoApplied = true;
                promoStatus.className = 'promo-status-msg success';
                promoStatus.textContent = '🎉 15% Student Discount Applied Successfully!';
                showToast('15% Student Discount Applied!');
                saveCart();
            } else if (code === '') {
                promoStatus.className = 'promo-status-msg error';
                promoStatus.textContent = 'Please enter a promo code (Try: STUDENT15)';
            } else {
                promoStatus.className = 'promo-status-msg error';
                promoStatus.textContent = 'Invalid promo code. Use STUDENT15 for 15% off.';
            }
        });
    }

    // Initial render of cart
    renderCart();

    // =========================================================================
    // 7. CHECKOUT MODAL & ORDER PROCESS
    // =========================================================================
    const checkoutModal = document.getElementById('checkout-modal');
    const checkoutOverlay = document.getElementById('checkout-overlay');
    const closeCheckoutBtn = document.getElementById('close-checkout-btn');
    const backToCartBtn = document.getElementById('back-to-cart-btn');
    const checkoutForm = document.getElementById('checkout-form');
    const checkoutItemsSummary = document.getElementById('checkout-items-summary');
    const checkoutTotalPayable = document.getElementById('checkout-total-payable');

    function openCheckout() {
        if (cart.length === 0) {
            showToast('Your order tray is empty. Please add items first!', false);
            return;
        }

        closeCart();

        // Calculate and display mini summary
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const { total } = calculateTotals();

        if (checkoutItemsSummary) checkoutItemsSummary.textContent = `${totalItems} item${totalItems === 1 ? '' : 's'}`;
        if (checkoutTotalPayable) checkoutTotalPayable.textContent = `$${total.toFixed(2)}`;

        if (checkoutModal && checkoutOverlay) {
            checkoutModal.classList.add('active');
            checkoutOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeCheckout() {
        if (checkoutModal && checkoutOverlay) {
            checkoutModal.classList.remove('active');
            checkoutOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (proceedCheckoutBtn) proceedCheckoutBtn.addEventListener('click', openCheckout);
    if (closeCheckoutBtn) closeCheckoutBtn.addEventListener('click', closeCheckout);
    if (checkoutOverlay) checkoutOverlay.addEventListener('click', closeCheckout);
    if (backToCartBtn) {
        backToCartBtn.addEventListener('click', () => {
            closeCheckout();
            openCart();
        });
    }

    // =========================================================================
    // 8. ORDER CONFIRMATION & RECEIPT GENERATOR
    // =========================================================================
    const confirmationModal = document.getElementById('confirmation-modal');
    const confirmationOverlay = document.getElementById('confirmation-overlay');
    const printReceiptBtn = document.getElementById('print-receipt-btn');
    const finishOrderBtn = document.getElementById('finish-order-btn');
    const receiptFeedbackBtn = document.getElementById('receipt-feedback-btn');

    // Receipt fields
    const receiptOrderId = document.getElementById('receipt-order-id');
    const receiptReadyTime = document.getElementById('receipt-ready-time');
    const receiptCustName = document.getElementById('receipt-cust-name');
    const receiptPickupType = document.getElementById('receipt-pickup-type');
    const receiptPaymentMethod = document.getElementById('receipt-payment-method');
    const receiptTimestamp = document.getElementById('receipt-timestamp');
    const receiptItemsTbody = document.getElementById('receipt-items-tbody');
    const receiptSubtotal = document.getElementById('receipt-subtotal');
    const receiptDiscountLine = document.getElementById('receipt-discount-line');
    const receiptDiscount = document.getElementById('receipt-discount');
    const receiptGrandTotal = document.getElementById('receipt-grand-total');

    function closeConfirmation() {
        if (confirmationModal && confirmationOverlay) {
            confirmationModal.classList.remove('active');
            confirmationOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (finishOrderBtn) finishOrderBtn.addEventListener('click', closeConfirmation);
    if (confirmationOverlay) confirmationOverlay.addEventListener('click', closeConfirmation);

    if (printReceiptBtn) {
        printReceiptBtn.addEventListener('click', () => {
            window.print();
        });
    }

    if (receiptFeedbackBtn) {
        receiptFeedbackBtn.addEventListener('click', () => {
            closeConfirmation();
        });
    }

    // Checkout Form Submission
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('cust-name').value.trim();
            const phone = document.getElementById('cust-phone').value.trim();
            const email = document.getElementById('cust-email').value.trim();
            const pickupTypeRadio = document.querySelector('input[name="pickup_type"]:checked');
            const pickupType = pickupTypeRadio ? pickupTypeRadio.value : 'counter';
            const locationDetail = document.getElementById('dining-location-detail').value.trim();
            const paymentMethodRadio = document.querySelector('input[name="payment_method"]:checked');
            const paymentMethod = paymentMethodRadio ? paymentMethodRadio.value : 'cash';

            // Generate unique Order Number like #BR-4829
            const orderNum = '#BR-' + Math.floor(1000 + Math.random() * 9000);

            // Calculate prep time based on item count
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            const prepMinutes = Math.min(15, Math.max(4, totalItems * 2 + 2));

            // Format Pickup string
            let pickupString = 'Express Counter (Pickup Desk 1)';
            if (pickupType === 'dinein') {
                pickupString = `Dine-In Table ${locationDetail ? `(${locationDetail})` : ''}`;
            } else if (pickupType === 'department') {
                pickupString = `Campus Dept Delivery ${locationDetail ? `(${locationDetail})` : ''}`;
            }

            // Format Payment string
            let paymentString = 'Cash at Counter';
            if (paymentMethod === 'student_card') paymentString = 'Student Campus Card';
            else if (paymentMethod === 'jazzcash') paymentString = 'JazzCash / EasyPaisa';

            // Current date and time
            const now = new Date();
            const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + now.toLocaleDateString([], { month: 'short', day: 'numeric' });

            const { subtotal, discount, total } = calculateTotals();

            // Populate Receipt Card
            if (receiptOrderId) receiptOrderId.textContent = orderNum;
            if (receiptReadyTime) receiptReadyTime.textContent = `${prepMinutes} Mins`;
            if (receiptCustName) receiptCustName.textContent = name;
            if (receiptPickupType) receiptPickupType.textContent = pickupString;
            if (receiptPaymentMethod) receiptPaymentMethod.textContent = paymentString;
            if (receiptTimestamp) receiptTimestamp.textContent = timeString;

            // Populate Items Table
            if (receiptItemsTbody) {
                receiptItemsTbody.innerHTML = '';
                cart.forEach(item => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${item.name}</td>
                        <td>${item.quantity}x</td>
                        <td>$${item.price.toFixed(2)}</td>
                        <td><strong>$${(item.price * item.quantity).toFixed(2)}</strong></td>
                    `;
                    receiptItemsTbody.appendChild(row);
                });
            }

            if (receiptSubtotal) receiptSubtotal.textContent = `$${subtotal.toFixed(2)}`;
            if (receiptDiscountLine) {
                if (isPromoApplied && discount > 0) {
                    receiptDiscountLine.style.display = 'flex';
                    if (receiptDiscount) receiptDiscount.textContent = `-$${discount.toFixed(2)}`;
                } else {
                    receiptDiscountLine.style.display = 'none';
                }
            }
            if (receiptGrandTotal) receiptGrandTotal.textContent = `$${total.toFixed(2)}`;

            // Close checkout modal & open confirmation receipt
            closeCheckout();

            if (confirmationModal && confirmationOverlay) {
                confirmationModal.classList.add('active');
                confirmationOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            }

            showToast(`Order ${orderNum} received! Cooking started.`);

            // Reset cart
            cart = [];
            isPromoApplied = false;
            saveCart();
            checkoutForm.reset();
        });
    }
});
