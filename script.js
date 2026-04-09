/**
 * Modern Shop Application Logic
 * Handles Product Rendering, Cart Management, Wishlist, and Filtering.
 */

// Initial Product Data using local asset references
const products = [
    { id: 1, name: "Premium Wireless Headphones", category: "Electronics", price: 40000, img: "headset2.jpeg" },
    { id: 2, name: "Minimalist Smart Watch V2", category: "Electronics", price: 30000, img: "watch.jpeg" },
    { id: 3, name: "Organic Glow Facial Serum", category: "Beauty", price: 28000, img: "facial serum.jpeg" },
    { id: 4, name: "City Walker Leather Shoe", category: "Fashion", price: 35000, img: "shoe.jpeg" },
    { id: 5, name: "Matte Black Espresso Machine", category: "Home", price: 89000, img: "espresso.jpeg" },
    { id: 6, name: "Fast 144Hz Gaming Monitor", category: "Electronics", price: 190000, img: "monitor.jpeg" },
    { id: 7, name: "Cotton Blend Summer Tee", category: "Fashion", price: 8500, img: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80" },
    { id: 8, name: "Essential Aromatherapy Kit", category: "Home", price: 12000, img: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80" }
];

let cart = [];
let wishlist = []; // Array of Product IDs
let currentCategory = "All";
let currentPriceFilter = "all";
let searchQuery = "";

/**
 * Initialize the application
 */
function init() {
    renderProducts(products);
    updateCartUI();
    updateWishlistUI();
}

/**
 * Renders the product grid based on filtered items
 */
function renderProducts(items) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    
    grid.innerHTML = '';

    if (items.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full py-20 text-center">
                <i class="fa-solid fa-face-frown text-4xl text-gray-300 mb-4"></i>
                <h3 class="text-xl font-bold text-gray-500">No products found</h3>
                <p class="text-gray-400">Try adjusting your filters or search terms.</p>
            </div>
        `;
        document.getElementById('product-count').innerText = `Showing 0 items`;
        return;
    }

    items.forEach(product => {
        const isWishlisted = wishlist.includes(product.id);
        const card = document.createElement('div');
        card.className = "product-card bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-md border border-gray-100 flex flex-col h-full";
        card.innerHTML = `
            <div class="relative group h-64 overflow-hidden bg-gray-50">
                <img src="${product.img}" alt="${product.name}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                <button onclick="toggleWishlist(${product.id})" class="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow hover:scale-110 transition z-10">
                    <i class="${isWishlisted ? 'fa-solid' : 'fa-regular'} fa-heart ${isWishlisted ? 'text-red-500' : 'text-gray-400'}"></i>
                </button>
            </div>
            <div class="p-6 flex-grow flex flex-col">
                <span class="text-orange-600 font-bold text-[10px] uppercase tracking-widest mb-2">${product.category}</span>
                <h3 class="text-gray-800 font-semibold mb-4 text-lg leading-snug h-12 line-clamp-2">${product.name}</h3>
                <div class="mt-auto">
                    <p class="text-2xl font-black mb-4">₦${product.price.toLocaleString()}</p>
                    <button onclick="addToCart(${product.id})" class="w-full bg-orange-500 text-white font-bold py-3 rounded-xl hover:bg-orange-600 transition flex items-center justify-center gap-2">
                        <i class="fa-solid fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    document.getElementById('product-count').innerText = `Showing ${items.length} items`;
}

// --- Filtering Logic ---

function handleSearch(val) {
    searchQuery = val.toLowerCase().trim();
    applyFilters();
}

function filterCategory(cat) {
    currentCategory = cat;
    applyFilters();
    
    document.querySelectorAll('.category-item').forEach(el => {
        el.classList.remove('active');
        if(el.innerText.includes(cat) || (cat === 'All' && el.innerText === 'All Products')) el.classList.add('active');
    });

    document.getElementById('view-title').querySelector('h2').innerText = cat === 'All' ? 'All Products' : cat;
    
    // Hide hero if searching or filtering
    const hero = document.getElementById('hero-banner');
    if(hero) {
        hero.style.display = (cat !== 'All' || searchQuery !== "") ? 'none' : 'flex';
    }
}

function filterPrice(range) {
    currentPriceFilter = range;
    applyFilters();
}

function applyFilters() {
    let filtered = products;

    if (searchQuery !== "") {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchQuery) || 
            p.category.toLowerCase().includes(searchQuery)
        );
    }

    if (currentCategory !== "All") {
        filtered = filtered.filter(p => p.category === currentCategory);
    }

    if (currentPriceFilter === "under10k") {
        filtered = filtered.filter(p => p.price < 10000);
    } else if (currentPriceFilter === "10to50k") {
        filtered = filtered.filter(p => p.price >= 10000 && p.price <= 50000);
    } else if (currentPriceFilter === "above50k") {
        filtered = filtered.filter(p => p.price > 50000);
    }

    renderProducts(filtered);
}

// --- Cart Management ---

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    openCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

function updateQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) removeFromCart(productId);
        else updateCartUI();
    }
}

function moveFromCartToWishlist(productId) {
    if (!wishlist.includes(productId)) {
        wishlist.push(productId);
    }
    removeFromCart(productId);
    updateWishlistUI();
    applyFilters();
}

function updateCartUI() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    const countEl = document.getElementById('cart-count');
    const checkoutBtn = document.getElementById('complete-order-btn');

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center h-full text-gray-400">
                <i class="fa-solid fa-cart-arrow-down text-4xl mb-4"></i>
                <p>Your cart is empty</p>
            </div>
        `;
        totalEl.innerText = "₦0";
        countEl.innerText = "0";
        checkoutBtn.disabled = true;
        return;
    }

    checkoutBtn.disabled = false;
    container.innerHTML = '';
    let total = 0;
    let itemsCount = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        itemsCount += item.quantity;

        const el = document.createElement('div');
        el.className = "bg-white p-4 rounded-2xl shadow-sm border border-gray-100";
        el.innerHTML = `
            <div class="flex gap-4 mb-3">
                <img src="${item.img}" class="w-16 h-16 object-cover rounded-xl shadow-inner bg-gray-50">
                <div class="flex-grow">
                    <h4 class="font-bold text-sm text-gray-800 line-clamp-1">${item.name}</h4>
                    <p class="text-orange-500 font-black">₦${item.price.toLocaleString()}</p>
                </div>
                <div class="flex flex-col gap-2">
                     <button onclick="removeFromCart(${item.id})" class="text-gray-300 hover:text-red-500 transition">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                     <button onclick="moveFromCartToWishlist(${item.id})" title="Move to Wishlist" class="text-gray-300 hover:text-red-500 transition">
                        <i class="fa-solid fa-heart"></i>
                    </button>
                </div>
            </div>
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-3 bg-gray-100 rounded-lg px-2 py-1">
                    <button onclick="updateQuantity(${item.id}, -1)" class="w-6 h-6 flex items-center justify-center font-bold text-gray-500">-</button>
                    <span class="text-xs font-bold w-4 text-center">${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)" class="w-6 h-6 flex items-center justify-center font-bold text-gray-500">+</button>
                </div>
                <p class="text-sm font-bold text-gray-400">Sub: ₦${(item.price * item.quantity).toLocaleString()}</p>
            </div>
        `;
        container.appendChild(el);
    });

    totalEl.innerText = `₦${total.toLocaleString()}`;
    countEl.innerText = itemsCount;
}

// --- Wishlist Management ---

function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
    } else {
        wishlist.push(id);
    }
    updateWishlistUI();
    applyFilters(); 
}

function removeFromWishlist(id) {
    wishlist = wishlist.filter(item => item !== id);
    updateWishlistUI();
    applyFilters();
}

function moveFromWishlistToCart(id) {
    addToCart(id);
    removeFromWishlist(id);
}

function updateWishlistUI() {
    const container = document.getElementById('wishlist-items');
    const countEl = document.getElementById('wishlist-count');
    
    countEl.innerText = wishlist.length;

    if (wishlist.length === 0) {
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center h-full text-gray-400">
                <i class="fa-regular fa-heart text-4xl mb-4"></i>
                <p>No saved items yet</p>
            </div>
        `;
        return;
    }

    container.innerHTML = '';
    wishlist.forEach(id => {
        const item = products.find(p => p.id === id);
        if(!item) return;

        const el = document.createElement('div');
        el.className = "flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 group";
        el.innerHTML = `
            <img src="${item.img}" class="w-16 h-16 object-cover rounded-xl bg-gray-50">
            <div class="flex-grow">
                <h4 class="font-bold text-sm text-gray-800 line-clamp-1">${item.name}</h4>
                <p class="text-black font-black text-xs">₦${item.price.toLocaleString()}</p>
                <button onclick="moveFromWishlistToCart(${item.id})" class="text-orange-500 font-bold text-[10px] uppercase mt-1 flex items-center gap-1 hover:gap-2 transition-all">
                    Move to cart <i class="fa-solid fa-arrow-right"></i>
                </button>
            </div>
            <button onclick="removeFromWishlist(${item.id})" class="text-gray-300 hover:text-red-500">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;
        container.appendChild(el);
    });
}

// --- Navigation & UI ---

function openCart() {
    closeAllDrawers();
    document.getElementById('cart-drawer').classList.add('open');
    document.getElementById('overlay').classList.add('active');
}

function closeCart() {
    document.getElementById('cart-drawer').classList.remove('open');
    document.getElementById('overlay').classList.remove('active');
}

function openWishlist() {
    closeAllDrawers();
    document.getElementById('wishlist-drawer').classList.add('open');
    document.getElementById('overlay').classList.add('active');
}

function closeWishlist() {
    document.getElementById('wishlist-drawer').classList.remove('open');
    document.getElementById('overlay').classList.remove('active');
}

function closeAllDrawers() {
    document.getElementById('cart-drawer').classList.remove('open');
    document.getElementById('wishlist-drawer').classList.remove('open');
    document.getElementById('overlay').classList.remove('active');
}

// --- Checkout ---

function goToCheckout() {
    const subtotal = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
    const total = subtotal + 2500;

    document.getElementById('summary-subtotal').innerText = `₦${subtotal.toLocaleString()}`;
    document.getElementById('summary-total').innerText = `₦${total.toLocaleString()}`;
    
    closeCart();
    document.getElementById('checkout-modal').classList.remove('hidden');
}

function closeCheckout() {
    document.getElementById('checkout-modal').classList.add('hidden');
}

function processPayment(btn) {
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
    btn.disabled = true;

    // Simulate Payment Gateway
    setTimeout(() => {
        // Custom Modal UI could be used here instead of standard alert
        const userConfirmation = window.confirm('Order Successful! Would you like to clear your cart?');
        if(userConfirmation) {
            cart = [];
            updateCartUI();
        }
        closeCheckout();
        btn.innerHTML = originalText;
        btn.disabled = false;
    }, 2000);
}

// Initialize on Load
window.onload = init;