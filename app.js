// State
let cart = [];
let isDarkMode = false;

// DOM Elements
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const htmlEl = document.documentElement;
const headerEl = document.getElementById('main-header');

const statusText = document.getElementById('status-text');
const statusPulse = document.getElementById('status-pulse');
const statusTime = document.getElementById('status-time');
const statusBar = document.getElementById('status-bar');
const cartCountEl = document.getElementById('cart-count');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateLiveStatus();
    setInterval(updateLiveStatus, 60000); // Check every minute
    
    // Check local storage for theme
    if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        enableDarkMode();
    } else {
        disableDarkMode();
    }
});

// Live Status Logic
function updateLiveStatus() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    
    // Time format for display (e.g., 2:04 PM)
    statusTime.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Convert current time to a comparable float (e.g., 11:30 -> 11.5)
    const currentTime = hours + (minutes / 60);
    const openingTime = 11.5; // 11:30 AM
    const closingTime = 23.5; // 11:30 PM (23:30)
    
    if (currentTime >= openingTime && currentTime < closingTime) {
        // OPEN
        statusText.textContent = "OPEN NOW - Grab a Spanish Latte!";
        statusPulse.className = "inline-block w-2 h-2 rounded-full mr-2 animate-pulse bg-pesto";
        statusBar.className = "w-full text-cream text-center text-xs py-2 font-medium tracking-wide transition-colors duration-500 z-50 relative bg-espresso dark:bg-black";
    } else {
        // CLOSED
        statusText.textContent = "CLOSED - We open at 11:30 AM.";
        statusPulse.className = "inline-block w-2 h-2 rounded-full mr-2 bg-red-500 animate-pulse";
        statusBar.className = "w-full text-cream text-center text-xs py-2 font-medium tracking-wide transition-colors duration-500 z-50 relative bg-espresso-light dark:bg-black opacity-90";
    }
}

// Theme Toggle
themeToggleBtn.addEventListener('click', () => {
    if (htmlEl.classList.contains('dark')) {
        disableDarkMode();
    } else {
        enableDarkMode();
    }
});

function enableDarkMode() {
    htmlEl.classList.add('dark');
    themeIcon.classList.remove('fa-moon');
    themeIcon.classList.add('fa-sun');
    headerEl.classList.replace('bg-cream/90', 'bg-espresso/90');
    headerEl.classList.replace('border-espresso/10', 'border-cream/10');
    localStorage.setItem('theme', 'dark');
}

function disableDarkMode() {
    htmlEl.classList.remove('dark');
    themeIcon.classList.remove('fa-sun');
    themeIcon.classList.add('fa-moon');
    headerEl.classList.replace('bg-espresso/90', 'bg-cream/90');
    headerEl.classList.replace('border-cream/10', 'border-espresso/10');
    localStorage.setItem('theme', 'light');
}

// --- Booking Modal Logic ---
const bookingModal = document.getElementById('booking-modal');
const step1 = document.getElementById('booking-step-1');
const step2 = document.getElementById('booking-step-2');
const step3 = document.getElementById('booking-step-3');

function openReservationModal() {
    // Reset form states
    step1.classList.remove('hidden');
    step2.classList.add('hidden');
    step3.classList.add('hidden');
    step1.reset();
    step2.reset();
    
    bookingModal.showModal();
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closeReservationModal() {
    bookingModal.close();
    document.body.style.overflow = '';
}

function nextBookingStep() {
    step1.classList.add('hidden');
    step2.classList.remove('hidden');
}

function prevBookingStep() {
    step2.classList.add('hidden');
    step1.classList.remove('hidden');
}

function completeBooking() {
    step2.classList.add('hidden');
    step3.classList.remove('hidden');
}

// Close modal if clicked outside
bookingModal.addEventListener('click', (e) => {
    const dialogDimensions = bookingModal.getBoundingClientRect()
    if (
      e.clientX < dialogDimensions.left ||
      e.clientX > dialogDimensions.right ||
      e.clientY < dialogDimensions.top ||
      e.clientY > dialogDimensions.bottom
    ) {
      closeReservationModal();
    }
});


// --- Cart & Order Modal Logic ---
const cartModal = document.getElementById('cart-modal');
const cartDrawer = document.getElementById('cart-drawer');
const cartItemsContainer = document.getElementById('cart-items-container');
const emptyCartMsg = document.getElementById('empty-cart-msg');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

function openCart() {
    cartModal.classList.remove('hidden');
    // small delay to allow display block to process before opacity transition
    setTimeout(() => {
        cartModal.classList.remove('opacity-0');
        cartDrawer.classList.remove('translate-x-full');
    }, 10);
    document.body.style.overflow = 'hidden';
    renderCart();
}

// Also hook up the Order Online button in hero to open cart
function openOrderModal() {
    openCart();
}

function closeCart() {
    cartModal.classList.add('opacity-0');
    cartDrawer.classList.add('translate-x-full');
    setTimeout(() => {
        cartModal.classList.add('hidden');
        document.body.style.overflow = '';
    }, 500); // match transition duration
}

function addToCart(itemName, price) {
    const existingItem = cart.find(item => item.name === itemName);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name: itemName, price: price, quantity: 1 });
    }
    
    updateCartCount();
    
    // Add a simple toast/animation feedback (Optional polish)
    cartCountEl.classList.add('animate-ping');
    setTimeout(() => cartCountEl.classList.remove('animate-ping'), 300);
}

function removeFromCart(itemName) {
    cart = cart.filter(item => item.name !== itemName);
    updateCartCount();
    renderCart();
}

function updateQuantity(itemName, delta) {
    const item = cart.find(i => i.name === itemName);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(itemName);
        } else {
            updateCartCount();
            renderCart();
        }
    }
}

function renderCart() {
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '';
        cartItemsContainer.appendChild(emptyCartMsg);
        emptyCartMsg.classList.remove('hidden');
        cartTotalEl.textContent = '₹ 0';
        checkoutBtn.disabled = true;
        checkoutBtn.classList.add('opacity-50', 'cursor-not-allowed');
        return;
    }

    emptyCartMsg.classList.add('hidden');
    cartItemsContainer.innerHTML = ''; // Keep empty msg isolated or handle it better, for now just innerHTML clear is easiest
    
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        
        const itemEl = document.createElement('div');
        itemEl.className = 'flex justify-between items-center p-4 bg-white dark:bg-espresso-light rounded-xl border border-espresso/5 dark:border-cream/5 shadow-sm';
        itemEl.innerHTML = `
            <div class="flex-1">
                <h5 class="font-bold text-sm">${item.name}</h5>
                <p class="text-pesto font-medium text-sm">₹ ${item.price}</p>
            </div>
            <div class="flex items-center gap-3">
                <div class="flex items-center bg-cream-dark dark:bg-espresso rounded-lg p-1">
                    <button onclick="updateQuantity('${item.name}', -1)" class="w-6 h-6 flex items-center justify-center rounded hover:bg-white dark:hover:bg-espresso-light transition-colors text-xs"><i class="fa-solid fa-minus"></i></button>
                    <span class="w-6 text-center text-sm font-bold">${item.quantity}</span>
                    <button onclick="updateQuantity('${item.name}', 1)" class="w-6 h-6 flex items-center justify-center rounded hover:bg-white dark:hover:bg-espresso-light transition-colors text-xs bg-pesto/10 text-pesto"><i class="fa-solid fa-plus"></i></button>
                </div>
            </div>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    cartTotalEl.textContent = `₹ ${total}`;
    checkoutBtn.disabled = false;
    checkoutBtn.classList.remove('opacity-50', 'cursor-not-allowed');
}

function checkout() {
    if(cart.length === 0) return;
    
    checkoutBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Processing...';
    
    // Simulate API call
    setTimeout(() => {
        cart = [];
        updateCartCount();
        cartItemsContainer.innerHTML = `
            <div class="text-center py-10 animate__animated animate__fadeIn">
                <div class="w-20 h-20 bg-pesto rounded-full flex items-center justify-center text-cream text-4xl mx-auto mb-6">
                    <i class="fa-solid fa-check"></i>
                </div>
                <h4 class="font-serif text-2xl font-bold mb-2">Order Received!</h4>
                <p class="text-espresso/70 dark:text-cream/70 text-sm">Your order is being prepared. It will be ready in 15 minutes.</p>
            </div>
        `;
        cartTotalEl.textContent = '₹ 0';
        checkoutBtn.style.display = 'none'; // hide checkout button on success
        
        setTimeout(() => {
            closeCart();
            setTimeout(() => {
                checkoutBtn.style.display = 'flex';
                checkoutBtn.innerHTML = 'Proceed to Checkout <i class="fa-solid fa-arrow-right"></i>';
                renderCart(); // resetting state internally
            }, 500);
        }, 3000);
        
    }, 1500);
}

// Update Cart Count Badge
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountEl.textContent = totalItems;
    if (totalItems > 0) {
        cartCountEl.classList.remove('scale-0');
        cartCountEl.classList.add('scale-100');
    } else {
        cartCountEl.classList.remove('scale-100');
        cartCountEl.classList.add('scale-0');
    }
}

// --- Back to Top Button Logic ---
const backToTopBtn = document.getElementById('back-to-top');

window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
        backToTopBtn.classList.remove('scale-0');
        backToTopBtn.classList.add('scale-100');
    } else {
        backToTopBtn.classList.remove('scale-100');
        backToTopBtn.classList.add('scale-0');
    }
});

backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

