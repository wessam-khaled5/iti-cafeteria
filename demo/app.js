(() => {
    'use strict';

    const STORAGE_KEY = 'iti_cafeteria_portfolio_demo_v1';

    const PRESET_IMAGES = [
        { label: 'Espresso Coffee', file: 'coffee.png' },
        { label: 'Lipton Tea', file: 'tea.png' },
        { label: 'Cold Cola', file: 'cola.png' },
        { label: 'Ice Coffee', file: 'ice-coffee.png' },
        { label: 'Fresh Orange', file: 'orange.png' },
        { label: 'Caramel Frappe', file: 'frappe.png' },
        { label: 'Hot Chocolate', file: 'hot-chocolate.png' },
        { label: 'Turkish Coffee', file: 'turkish.png' },
        { label: 'Mango Smoothie', file: 'mango.png' }
    ];

    const ROOMS = [2010, 2011, 2012];

    function daysAgoIso(days, hour = 10, minute = 15) {
        const d = new Date();
        d.setDate(d.getDate() - days);
        d.setHours(hour, minute, 0, 0);
        return d.toISOString();
    }

    function createSeedState() {
        return {
            users: [
                { id: 1, name: 'Admin User', email: 'admin@gmail.com', role: 'admin', ext: '1001', image: 'default.png' },
                { id: 2, name: 'Normal User', email: 'user@gmail.com', role: 'user', ext: '2042', image: 'default.png' },
                { id: 3, name: 'Sara Ahmed', email: 'sara@iti.edu', role: 'user', ext: '2085', image: 'default.png' },
                { id: 4, name: 'Omar Hassan', email: 'omar@iti.edu', role: 'user', ext: '2110', image: 'default.png' }
            ],
            products: [
                { id: 1, name: 'Espresso Coffee', price: 25, img: 'coffee.png', available: true },
                { id: 2, name: 'Lipton Tea', price: 10, img: 'tea.png', available: true },
                { id: 3, name: 'Cold Cola', price: 15, img: 'cola.png', available: true },
                { id: 4, name: 'Ice Coffee', price: 45, img: 'ice-coffee.png', available: true },
                { id: 5, name: 'Fresh Orange', price: 30, img: 'orange.png', available: true },
                { id: 6, name: 'Caramel Frappe', price: 60, img: 'frappe.png', available: true },
                { id: 7, name: 'Hot Chocolate', price: 40, img: 'hot-chocolate.png', available: true },
                { id: 8, name: 'Turkish Coffee', price: 20, img: 'turkish.png', available: true },
                { id: 9, name: 'Mango Smoothie', price: 35, img: 'mango.png', available: true }
            ],
            orders: [
                {
                    id: 103,
                    userId: 2,
                    roomNo: 2010,
                    notes: 'Extra hot, less sugar please',
                    status: 'processing',
                    createdAt: daysAgoIso(0, 10, 20),
                    items: [
                        { productId: 6, qty: 1, price: 60 },
                        { productId: 1, qty: 2, price: 25 }
                    ],
                    totalPrice: 110
                },
                {
                    id: 102,
                    userId: 3,
                    roomNo: 2011,
                    notes: 'Mint on the side',
                    status: 'out for delivery',
                    createdAt: daysAgoIso(1, 13, 45),
                    items: [
                        { productId: 2, qty: 2, price: 10 },
                        { productId: 9, qty: 1, price: 35 }
                    ],
                    totalPrice: 55
                },
                {
                    id: 101,
                    userId: 4,
                    roomNo: 2012,
                    notes: 'Medium sweet Turkish coffee',
                    status: 'delivered',
                    createdAt: daysAgoIso(2, 9, 10),
                    items: [
                        { productId: 8, qty: 2, price: 20 },
                        { productId: 5, qty: 1, price: 30 }
                    ],
                    totalPrice: 70
                },
                {
                    id: 100,
                    userId: 2,
                    roomNo: 2010,
                    notes: '',
                    status: 'delivered',
                    createdAt: daysAgoIso(4, 15, 30),
                    items: [
                        { productId: 4, qty: 1, price: 45 },
                        { productId: 7, qty: 1, price: 40 }
                    ],
                    totalPrice: 85
                }
            ],
            cart: { 1: 1, 6: 1 },
            currentUserId: 2,
            view: 'home',
            searchQuery: '',
            selectedRoom: '',
            roomDropdownOpen: false,
            myOrderFilters: { from: '', to: '' },
            checksFilters: { from: '', to: '', userId: '' },
            expandedOrderId: null,
            expandedCheckUserId: null,
            nextProductId: 10,
            nextOrderId: 104,
            nextUserId: 5
        };
    }

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return createSeedState();
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.users) || !Array.isArray(parsed.orders)) {
                return createSeedState();
            }
            return Object.assign(createSeedState(), parsed, {
                roomDropdownOpen: false,
                expandedOrderId: parsed.expandedOrderId ?? null,
                expandedCheckUserId: parsed.expandedCheckUserId ?? null
            });
        } catch {
            return createSeedState();
        }
    }

    let state = loadState();
    let sidebarOpen = false;
    let demoModalInstance = null;

    function saveState() {
        try {
            const snapshot = { ...state, roomDropdownOpen: false };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
        } catch {
            // Ignore storage quota errors in restricted browsers.
        }
    }

    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function imgSrc(img) {
        if (!img) return 'assets/images/coffee.png';
        if (/^https?:\/\//i.test(img)) return img;
        return `assets/images/${encodeURIComponent(img)}`;
    }

    function formatCurrency(amount) {
        return `${Number(amount || 0).toFixed(2)} EGP`;
    }

    function formatDateTime(iso) {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return iso;
        return d.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function dateOnly(iso) {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '';
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function currentUser() {
        return state.users.find(u => u.id === state.currentUserId) || state.users[0];
    }

    function getUserById(id) {
        return state.users.find(u => u.id === Number(id));
    }

    function getProductById(id) {
        return state.products.find(p => p.id === Number(id));
    }

    function statusClass(status) {
        if (status === 'delivered') return 'status-delivered';
        if (status === 'out for delivery') return 'status-out';
        return 'status-processing';
    }

    function showToast(message, icon = 'fa-check-circle') {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        const el = document.createElement('div');
        el.className = 'demo-toast';
        el.innerHTML = `<i class="fas ${icon}" style="color:#d4a373;"></i><span>${escapeHtml(message)}</span>`;
        container.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(10px)';
            el.style.transition = 'all 0.25s ease';
            setTimeout(() => el.remove(), 260);
        }, 2800);
    }

    function isAdminView(view) {
        return ['dashboard', 'orders', 'manual_order', 'checks', 'products', 'users'].includes(view);
    }

    function updateDemoRibbon() {
        const customerBtn = document.getElementById('switchCustomerBtn');
        const adminBtn = document.getElementById('switchAdminBtn');
        const loginBtn = document.getElementById('showLoginBtn');

        customerBtn?.classList.toggle('active', ['home', 'my_orders', 'myprofile'].includes(state.view));
        adminBtn?.classList.toggle('active', isAdminView(state.view));
        loginBtn?.classList.toggle('active', state.view === 'login');
    }

    function navigate(view) {
        state.view = view;
        sidebarOpen = false;
        saveState();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderCustomerNavbar() {
        const user = currentUser();
        const myOrdersCount = state.orders.filter(o => o.userId === user.id).length;
        return `
            <nav class="cafe-navbar">
                <div class="container d-flex align-items-center justify-content-between flex-wrap gap-3">
                    <a class="cafe-brand" href="#home" data-nav="home">
                        <i class="fas fa-mug-hot"></i>
                        <span>ITI CAFETERIA</span>
                    </a>
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <button class="nav-btn-link ${state.view === 'home' ? 'active' : ''}" data-nav="home" type="button">
                            Home
                        </button>
                        <button class="nav-btn-link ${state.view === 'my_orders' ? 'active' : ''}" data-nav="my_orders" type="button">
                            My Orders <span class="badge rounded-pill ms-1" style="background:#432818;color:#f5ebe0;">${myOrdersCount}</span>
                        </button>
                        <button class="profile-pill ms-md-2" data-nav="myprofile" type="button" title="My Profile">
                            <img src="assets/images/users/default.png" alt="Profile">
                            <span class="small text-muted d-none d-sm-inline">Hi,</span>
                            <span class="fw-800">${escapeHtml(user.name)}</span>
                        </button>
                        <button class="btn-logout" data-nav="login" type="button">
                            <i class="fas fa-sign-out-alt me-1"></i>Logout
                        </button>
                    </div>
                </div>
            </nav>
        `;
    }

    function renderHomeView() {
        const q = state.searchQuery.trim().toLowerCase();
        const filteredProducts = state.products.filter(p => !q || p.name.toLowerCase().includes(q));
        const cartEntries = Object.entries(state.cart)
            .map(([id, qty]) => ({ product: getProductById(Number(id)), qty: Number(qty) }))
            .filter(entry => entry.product && entry.qty > 0);
        const total = cartEntries.reduce((sum, entry) => sum + entry.product.price * entry.qty, 0);

        return `
            ${renderCustomerNavbar()}
            <main class="container pb-5">
                <div class="row g-4 g-lg-5">
                    <div class="col-lg-8">
                        <div class="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
                            <div>
                                <h1 class="section-title">Morning Brews</h1>
                                <p class="text-muted fs-5 mb-0">Crafted with passion, served with love.</p>
                            </div>
                            <div class="search-box">
                                <i class="fas fa-search"></i>
                                <input type="text" id="menuSearchInput" placeholder="Search drinks..." value="${escapeHtml(state.searchQuery)}">
                            </div>
                        </div>

                        <div class="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-4" id="productsGrid">
                            ${filteredProducts.length ? filteredProducts.map(p => `
                                <div class="col">
                                    <div class="product-card ${p.available ? '' : 'unavailable'}">
                                        ${p.available ? '' : '<span class="unavailable-badge">Unavailable</span>'}
                                        <div>
                                            <div class="img-wrapper">
                                                <img src="${escapeHtml(imgSrc(p.img))}" alt="${escapeHtml(p.name)}" loading="lazy">
                                            </div>
                                            <h3 class="product-name font-sans">${escapeHtml(p.name)}</h3>
                                            <span class="price-tag">${Number(p.price).toFixed(2)} EGP</span>
                                        </div>
                                        <button class="btn-add" type="button" data-add-cart="${p.id}" ${p.available ? '' : 'disabled'}>
                                            <i class="fas ${p.available ? 'fa-plus' : 'fa-ban'} me-2"></i>${p.available ? 'Add to Tray' : 'Out of Stock'}
                                        </button>
                                    </div>
                                </div>
                            `).join('') : `
                                <div class="col-12">
                                    <div class="glass-card text-center py-5">
                                        <i class="fas fa-mug-saucer fa-3x mb-3 opacity-50"></i>
                                        <h4 class="fw-bold">No matching drinks found</h4>
                                        <p class="text-muted mb-0">Try clearing your search filter.</p>
                                    </div>
                                </div>
                            `}
                        </div>
                    </div>

                    <div class="col-lg-4">
                        <div class="cart-panel">
                            <div class="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3 border-secondary border-opacity-50">
                                <h3 class="mb-0 fw-bold"><i class="fas fa-concierge-bell me-2" style="color:#d4a373;"></i>My Tray</h3>
                                ${cartEntries.length ? `<button type="button" class="btn btn-sm text-light opacity-75 p-0 border-0 bg-transparent" id="clearCartBtn">Empty Tray</button>` : ''}
                            </div>

                            <div style="max-height: 300px; overflow-y: auto; padding-right: 2px;">
                                ${cartEntries.length ? cartEntries.map(({ product, qty }) => `
                                    <div class="cart-item d-flex justify-content-between align-items-center gap-2">
                                        <div>
                                            <span class="d-block fw-bold">${escapeHtml(product.name)}</span>
                                            <small style="color:#d4a373;">${Number(product.price * qty).toFixed(2)} EGP</small>
                                        </div>
                                        <div class="qty-box">
                                            <button type="button" class="qty-btn" data-qty-dec="${product.id}" aria-label="Decrease">−</button>
                                            <span class="fw-bold">${qty}</span>
                                            <button type="button" class="qty-btn" data-qty-inc="${product.id}" aria-label="Increase">+</button>
                                        </div>
                                    </div>
                                `).join('') : `
                                    <div class="text-center py-5 opacity-50">
                                        <i class="fas fa-coffee fa-3x mb-3"></i>
                                        <p class="mb-0">Start adding some joy!</p>
                                    </div>
                                `}
                            </div>

                            <form id="placeOrderForm" class="mt-3">
                                <div class="mb-3">
                                    <label class="small fw-bold mb-2 opacity-75" for="orderNotes">Special Request</label>
                                    <textarea id="orderNotes" class="form-control custom-input" rows="2" placeholder="Any notes for your order?"></textarea>
                                </div>

                                <div class="mb-3">
                                    <label class="deliver-label">Deliver to <span id="roomRequiredDot" class="text-danger d-none">• Required</span></label>
                                    <div class="select-wrapper">
                                        <div class="room-dropdown" id="roomDropdown" role="button" tabindex="0">
                                            <span id="selectedRoomText">${state.selectedRoom ? `Room ${escapeHtml(state.selectedRoom)}` : 'Select Room'}</span>
                                            <i class="fas fa-chevron-down"></i>
                                        </div>
                                        <div class="room-options ${state.roomDropdownOpen ? 'show' : ''}" id="roomOptions">
                                            ${ROOMS.map(room => `<div class="room-option" data-room="${room}">Room ${room}</div>`).join('')}
                                        </div>
                                    </div>
                                </div>

                                <div class="total-box">
                                    <span class="text-uppercase small fw-bold d-block">Total Payment</span>
                                    <h2 class="fw-900 mb-0">${Number(total).toFixed(2)} <small class="fs-5">EGP</small></h2>
                                </div>

                                <button type="submit" class="order-now-btn" ${cartEntries.length ? '' : 'disabled'}>
                                    PLACE ORDER NOW <i class="fas fa-arrow-right ms-2"></i>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </main>
        `;
    }

    function renderMyOrdersView() {
        const user = currentUser();
        const { from, to } = state.myOrderFilters;
        const orders = state.orders
            .filter(o => o.userId === user.id)
            .filter(o => {
                const d = dateOnly(o.createdAt);
                if (from && d < from) return false;
                if (to && d > to) return false;
                return true;
            })
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        const grandTotal = orders.reduce((s, o) => s + Number(o.totalPrice || 0), 0);

        return `
            ${renderCustomerNavbar()}
            <main class="container pb-5">
                <div class="glass-card mb-4">
                    <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                        <div>
                            <h1 class="section-title fs-2 mb-1">My Orders</h1>
                            <p class="text-muted mb-0">Track active drinks or review your order history.</p>
                        </div>
                        <button type="button" class="btn-brown" data-nav="home">
                            <i class="fas fa-plus me-2"></i>New Order
                        </button>
                    </div>

                    <form id="myOrderFilterForm" class="row g-3 align-items-end">
                        <div class="col-md-4">
                            <label class="form-label small fw-bold text-uppercase">From Date</label>
                            <input type="date" class="form-control" name="from" value="${escapeHtml(from)}">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label small fw-bold text-uppercase">To Date</label>
                            <input type="date" class="form-control" name="to" value="${escapeHtml(to)}">
                        </div>
                        <div class="col-md-4 d-flex gap-2">
                            <button class="btn-brown flex-grow-1" type="submit"><i class="fas fa-filter me-1"></i>Filter</button>
                            <button class="btn btn-outline-secondary rounded-4 px-3" type="button" id="clearMyOrderFilters">Clear</button>
                        </div>
                    </form>
                </div>

                ${orders.length ? orders.map(order => `
                    <div class="order-card">
                        <div class="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
                            <div>
                                <div class="d-flex align-items-center gap-2 flex-wrap">
                                    <h5 class="fw-800 mb-0">Order #${order.id}</h5>
                                    <span class="status-pill ${statusClass(order.status)}">${escapeHtml(order.status)}</span>
                                </div>
                                <div class="small text-muted mt-1">
                                    <i class="far fa-clock me-1"></i>${formatDateTime(order.createdAt)}
                                    <span class="mx-2">•</span>
                                    <i class="fas fa-door-open me-1"></i>Room ${escapeHtml(order.roomNo)}
                                </div>
                            </div>
                            <div class="text-end">
                                <div class="fs-4 fw-900" style="color:#432818;">${formatCurrency(order.totalPrice)}</div>
                                ${order.status === 'processing' ? `
                                    <button type="button" class="btn btn-sm btn-outline-danger rounded-pill mt-1" data-cancel-order="${order.id}">
                                        <i class="fas fa-times me-1"></i>Cancel Order
                                    </button>
                                ` : ''}
                            </div>
                        </div>

                        <div class="d-flex flex-wrap gap-2">
                            ${order.items.map(it => {
                                const prod = getProductById(it.productId);
                                const label = prod ? prod.name : `Item #${it.productId}`;
                                return `<span class="badge rounded-pill px-3 py-2" style="background:#f5ebe0;color:#432818;font-weight:700;">${escapeHtml(it.qty)}× ${escapeHtml(label)} (${Number(it.price).toFixed(0)} EGP)</span>`;
                            }).join('')}
                        </div>
                        ${order.notes ? `<p class="small text-muted mt-3 mb-0"><i class="fas fa-comment-alt me-1" style="color:#d4a373;"></i>${escapeHtml(order.notes)}</p>` : ''}
                    </div>
                `).join('') : `
                    <div class="glass-card text-center py-5">
                        <i class="fas fa-receipt fa-3x mb-3 opacity-50"></i>
                        <h4 class="fw-bold">No orders yet</h4>
                        <p class="text-muted mb-3">Head back to the menu and place your first order!</p>
                        <button class="btn-brown" data-nav="home" type="button">Browse Menu</button>
                    </div>
                `}

                <div class="total-banner d-flex justify-content-between align-items-center flex-wrap gap-2 mt-4">
                    <div>
                        <span class="small text-uppercase opacity-75 fw-bold">Total Spend</span>
                        <h3 class="mb-0 fw-900">${orders.length} Order${orders.length === 1 ? '' : 's'}</h3>
                    </div>
                    <div class="fs-2 fw-900">${formatCurrency(grandTotal)}</div>
                </div>
            </main>
        `;
    }

    function renderMyProfileView() {
        const user = currentUser();
        const userOrders = state.orders.filter(o => o.userId === user.id);
        const totalSpent = userOrders.reduce((s, o) => s + Number(o.totalPrice || 0), 0);

        return `
            ${renderCustomerNavbar()}
            <main class="container pb-5">
                <div class="row justify-content-center">
                    <div class="col-lg-7">
                        <div class="glass-card">
                            <div class="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
                                <img src="assets/images/users/default.png" alt="Avatar" style="width:78px;height:78px;border-radius:50%;border:3px solid #d4a373;object-fit:cover;">
                                <div>
                                    <h2 class="fw-900 mb-0">${escapeHtml(user.name)}</h2>
                                    <div class="text-muted">${escapeHtml(user.email)}</div>
                                    <span class="status-pill status-out mt-1">${escapeHtml(user.role)}</span>
                                </div>
                            </div>

                            <div class="row g-3 mb-4">
                                <div class="col-sm-6">
                                    <div class="p-3 rounded-4 bg-white border">
                                        <div class="stat-label">Total Orders</div>
                                        <div class="stat-number mt-1">${userOrders.length}</div>
                                    </div>
                                </div>
                                <div class="col-sm-6">
                                    <div class="p-3 rounded-4 bg-white border">
                                        <div class="stat-label">Total Spent</div>
                                        <div class="stat-number mt-1">${Number(totalSpent).toFixed(2)} <small class="fs-6">EGP</small></div>
                                    </div>
                                </div>
                            </div>

                            <form id="profileForm">
                                <div class="mb-3">
                                    <label class="form-label fw-bold">Full Name</label>
                                    <input type="text" class="form-control" name="name" value="${escapeHtml(user.name)}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label fw-bold">Extension</label>
                                    <input type="text" class="form-control" name="ext" value="${escapeHtml(user.ext || '')}" placeholder="e.g. 2042">
                                </div>
                                <div class="d-flex gap-2">
                                    <button type="submit" class="btn-brown"><i class="fas fa-save me-2"></i>Save Profile</button>
                                    <button type="button" class="btn btn-outline-dark rounded-4 px-3" data-nav="home">Back to Menu</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </main>
        `;
    }

    function renderLoginView() {
        return `
            <main class="login-shell">
                <div class="login-card">
                    <h1 class="fs-2 fw-900 mb-1"><i class="fas fa-mug-hot me-2" style="color:#d4a373;"></i>ITI CAFETERIA</h1>
                    <p class="text-muted mb-4">Sign in to continue your coffee ritual.</p>

                    <div class="quick-demo-box mb-4">
                        <div class="small fw-800 text-uppercase mb-2" style="color:#6f4e37;">
                            <i class="fas fa-bolt me-1"></i>Instant Portfolio Demo Access
                        </div>
                        <div class="d-flex flex-wrap gap-2">
                            <button type="button" class="btn btn-sm fw-bold rounded-pill px-3" style="background:#432818;color:#f5ebe0;" id="demoLoginAdmin">
                                <i class="fas fa-shield-alt me-1"></i>Enter as Admin
                            </button>
                            <button type="button" class="btn btn-sm fw-bold rounded-pill px-3" style="background:#d4a373;color:#2c180e;" id="demoLoginUser">
                                <i class="fas fa-user me-1"></i>Enter as Customer
                            </button>
                        </div>
                        <div class="small text-muted mt-2">
                            Admin: <code>admin@gmail.com</code> · User: <code>user@gmail.com</code>
                        </div>
                    </div>

                    <form id="loginForm">
                        <div class="mb-3">
                            <label class="form-label fw-bold">Email Address</label>
                            <input type="email" class="form-control" name="email" placeholder="user@gmail.com" value="user@gmail.com" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label fw-bold">Password</label>
                            <input type="password" class="form-control" name="password" placeholder="Any password works in demo" value="demo1234" required>
                        </div>
                        <button type="submit" class="btn-brown w-100 py-3">
                            Sign In <i class="fas fa-arrow-right ms-2"></i>
                        </button>
                    </form>
                </div>
            </main>
        `;
    }

    function renderAdminShell(contentHtml) {
        const processingCount = state.orders.filter(o => o.status === 'processing').length;
        return `
            <div class="sidebar-backdrop ${sidebarOpen ? 'open' : ''}" id="sidebarBackdrop"></div>
            <div class="admin-layout">
                <aside class="admin-sidebar ${sidebarOpen ? 'open' : ''}" id="adminSidebar">
                    <div class="sidebar-brand">
                        <i class="fas fa-mug-hot"></i>
                        <span>ITI Cafeteria</span>
                    </div>

                    <div class="sidebar-section">Main</div>
                    <ul class="sidebar-nav">
                        <li><button type="button" class="${state.view === 'dashboard' ? 'active' : ''}" data-nav="dashboard"><i class="fas fa-th-large"></i>Dashboard</button></li>
                    </ul>

                    <div class="sidebar-section">Management</div>
                    <ul class="sidebar-nav">
                        <li><button type="button" class="${state.view === 'orders' ? 'active' : ''}" data-nav="orders"><i class="fas fa-receipt"></i>Orders ${processingCount ? `<span class="sidebar-badge">${processingCount}</span>` : ''}</button></li>
                        <li><button type="button" class="${state.view === 'manual_order' ? 'active' : ''}" data-nav="manual_order"><i class="fas fa-plus-circle"></i>Manual Order</button></li>
                        <li><button type="button" class="${state.view === 'checks' ? 'active' : ''}" data-nav="checks"><i class="fas fa-chart-line"></i>Checks</button></li>
                        <li><button type="button" class="${state.view === 'users' ? 'active' : ''}" data-nav="users"><i class="fas fa-users"></i>All Users</button></li>
                    </ul>

                    <div class="sidebar-section">Products</div>
                    <ul class="sidebar-nav">
                        <li><button type="button" class="${state.view === 'products' ? 'active' : ''}" data-nav="products"><i class="fas fa-box-open"></i>All Products</button></li>
                    </ul>

                    <div class="sidebar-footer">
                        <button type="button" class="btn btn-sm text-start text-light opacity-75 border-0 bg-transparent p-0" data-nav="home">
                            <i class="fas fa-store me-2"></i>Customer View
                        </button>
                        <button type="button" class="btn btn-sm text-start text-light opacity-75 border-0 bg-transparent p-0" data-nav="login">
                            <i class="fas fa-sign-out-alt me-2"></i>Logout
                        </button>
                    </div>
                </aside>

                <main class="admin-content">
                    <div class="admin-mobile-bar">
                        <strong class="font-display fs-5"><i class="fas fa-mug-hot me-2" style="color:#d4a373;"></i>Admin Panel</strong>
                        <button type="button" class="btn-brown py-2 px-3" id="openSidebarBtn"><i class="fas fa-bars"></i></button>
                    </div>
                    ${contentHtml}
                </main>
            </div>
        `;
    }

    function renderDashboardView() {
        const totalProducts = state.products.length;
        const availableCount = state.products.filter(p => p.available).length;
        const unavailableCount = totalProducts - availableCount;
        const totalRevenue = state.orders.reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);
        const recentOrders = [...state.orders]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        return renderAdminShell(`
            <div class="welcome-banner mb-4 d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                    <h1 class="fw-900 mb-1">Welcome Back, Admin!</h1>
                    <p class="mb-0 opacity-75">Manage your cafeteria orders, menu items, users, and sales checks in real time.</p>
                </div>
                <button type="button" class="btn btn-light fw-bold rounded-4 px-4 py-2" data-nav="manual_order">
                    <i class="fas fa-plus me-2"></i>Manual Order
                </button>
            </div>

            <div class="row g-3 g-md-4 mb-4">
                <div class="col-6 col-xl-3">
                    <div class="stat-card d-flex align-items-center gap-3">
                        <div class="stat-icon" style="background:#fef3e2;color:#b58453;"><i class="fas fa-mug-hot"></i></div>
                        <div>
                            <div class="stat-number">${totalProducts}</div>
                            <div class="stat-label">Products</div>
                        </div>
                    </div>
                </div>
                <div class="col-6 col-xl-3">
                    <div class="stat-card d-flex align-items-center gap-3">
                        <div class="stat-icon" style="background:#d4edda;color:#155724;"><i class="fas fa-check-circle"></i></div>
                        <div>
                            <div class="stat-number">${availableCount}</div>
                            <div class="stat-label">Available</div>
                        </div>
                    </div>
                </div>
                <div class="col-6 col-xl-3">
                    <div class="stat-card d-flex align-items-center gap-3">
                        <div class="stat-icon" style="background:#f8d7da;color:#842029;"><i class="fas fa-ban"></i></div>
                        <div>
                            <div class="stat-number">${unavailableCount}</div>
                            <div class="stat-label">Unavailable</div>
                        </div>
                    </div>
                </div>
                <div class="col-6 col-xl-3">
                    <div class="stat-card d-flex align-items-center gap-3">
                        <div class="stat-icon" style="background:#e8dfd6;color:#432818;"><i class="fas fa-coins"></i></div>
                        <div>
                            <div class="stat-number">${Number(totalRevenue).toFixed(0)}</div>
                            <div class="stat-label">Revenue (EGP)</div>
                        </div>
                    </div>
                </div>
            </div>

            <h5 class="fw-800 mb-3">Quick Actions</h5>
            <div class="row g-3 mb-4">
                <div class="col-6 col-md-3"><button type="button" class="quick-action" data-nav="orders"><i class="fas fa-receipt"></i><span class="fw-bold">Manage Orders</span></button></div>
                <div class="col-6 col-md-3"><button type="button" class="quick-action" id="quickAddProductBtn"><i class="fas fa-plus-circle"></i><span class="fw-bold">Add Product</span></button></div>
                <div class="col-6 col-md-3"><button type="button" class="quick-action" data-nav="checks"><i class="fas fa-chart-line"></i><span class="fw-bold">Sales Checks</span></button></div>
                <div class="col-6 col-md-3"><button type="button" class="quick-action" data-nav="users"><i class="fas fa-user-plus"></i><span class="fw-bold">Manage Users</span></button></div>
            </div>

            <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="fw-800 mb-0">Recent Orders</h5>
                <button type="button" class="btn btn-sm btn-outline-dark rounded-pill px-3" data-nav="orders">View All</button>
            </div>
            <div class="table-card table-responsive">
                <table class="table align-middle">
                    <thead>
                        <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Room</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recentOrders.map(o => {
                            const u = getUserById(o.userId);
                            return `
                                <tr>
                                    <td class="fw-bold">#${o.id}</td>
                                    <td>${escapeHtml(u ? u.name : 'Guest')}</td>
                                    <td>${escapeHtml(o.roomNo || '-')}</td>
                                    <td class="fw-bold">${formatCurrency(o.totalPrice)}</td>
                                    <td><span class="status-pill ${statusClass(o.status)}">${escapeHtml(o.status)}</span></td>
                                    <td class="small text-muted">${formatDateTime(o.createdAt)}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `);
    }

    function renderOrdersView() {
        const orders = [...state.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return renderAdminShell(`
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h1 class="fw-900 mb-1">Orders Queue</h1>
                    <p class="text-muted mb-0">Update order status — changes reflect immediately in Customer My Orders.</p>
                </div>
                <button type="button" class="btn-brown" data-nav="manual_order"><i class="fas fa-plus me-2"></i>Manual Order</button>
            </div>

            <div class="table-card table-responsive">
                <table class="table align-middle">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Customer</th>
                            <th>Room</th>
                            <th>Ext</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orders.map(o => {
                            const u = getUserById(o.userId);
                            const isExpanded = state.expandedOrderId === o.id;
                            return `
                                <tr>
                                    <td class="small">${formatDateTime(o.createdAt)}</td>
                                    <td class="fw-bold">${escapeHtml(u ? u.name : 'Unknown')}</td>
                                    <td>${escapeHtml(o.roomNo || '-')}</td>
                                    <td>${escapeHtml(u?.ext || '-')}</td>
                                    <td class="fw-bold">${formatCurrency(o.totalPrice)}</td>
                                    <td>
                                        <select class="form-select form-select-sm" style="min-width:155px;" data-status-order="${o.id}">
                                            <option value="processing" ${o.status === 'processing' ? 'selected' : ''}>Processing</option>
                                            <option value="out for delivery" ${o.status === 'out for delivery' ? 'selected' : ''}>Out for Delivery</option>
                                            <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                                        </select>
                                    </td>
                                    <td class="text-nowrap">
                                        <button type="button" class="btn btn-sm btn-outline-dark rounded-pill" data-toggle-order="${o.id}">
                                            <i class="fas fa-eye me-1"></i>${isExpanded ? 'Hide' : 'Details'}
                                        </button>
                                    </td>
                                </tr>
                                ${isExpanded ? `
                                    <tr style="background:#fcf8f3;">
                                        <td colspan="7" class="p-3">
                                            <div class="d-flex flex-wrap gap-2 mb-2">
                                                ${o.items.map(it => {
                                                    const prod = getProductById(it.productId);
                                                    return `<span class="badge rounded-pill px-3 py-2" style="background:#432818;color:#f5ebe0;">${it.qty}× ${escapeHtml(prod ? prod.name : `Item #${it.productId}`)} — ${Number(it.price * it.qty).toFixed(2)} EGP</span>`;
                                                }).join('')}
                                            </div>
                                            ${o.notes ? `<div class="small text-muted"><strong>Note:</strong> ${escapeHtml(o.notes)}</div>` : ''}
                                        </td>
                                    </tr>
                                ` : ''}
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `);
    }

    function renderManualOrderView() {
        const availableProducts = state.products.filter(p => p.available);
        return renderAdminShell(`
            <div class="mb-4">
                <h1 class="fw-900 mb-1">Manual Order</h1>
                <p class="text-muted mb-0">Place an order on behalf of any cafeteria customer.</p>
            </div>

            <div class="glass-card" style="background:#fff;">
                <form id="manualOrderForm">
                    <div class="row g-3 mb-4">
                        <div class="col-md-4">
                            <label class="form-label fw-bold">Customer</label>
                            <select class="form-select" name="userId" required>
                                ${state.users.map(u => `<option value="${u.id}">${escapeHtml(u.name)} (${escapeHtml(u.email)})</option>`).join('')}
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-bold">Room</label>
                            <select class="form-select" name="roomNo" required>
                                ${ROOMS.map(r => `<option value="${r}">Room ${r}</option>`).join('')}
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-bold">Notes</label>
                            <input type="text" class="form-control" name="notes" placeholder="Optional order note">
                        </div>
                    </div>

                    <h5 class="fw-800 mb-3">Select Quantities</h5>
                    <div class="row g-3 mb-4">
                        ${availableProducts.map(p => `
                            <div class="col-sm-6 col-xl-4">
                                <div class="d-flex align-items-center justify-content-between p-3 rounded-4 border bg-light bg-opacity-50 gap-2">
                                    <div class="d-flex align-items-center gap-2">
                                        <img src="${escapeHtml(imgSrc(p.img))}" alt="${escapeHtml(p.name)}" class="admin-product-thumb">
                                        <div>
                                            <div class="fw-bold small">${escapeHtml(p.name)}</div>
                                            <div class="small text-muted">${Number(p.price).toFixed(2)} EGP</div>
                                        </div>
                                    </div>
                                    <input type="number" class="form-control text-center manual-qty" min="0" value="0" style="width:72px;" data-product-id="${p.id}" data-price="${p.price}">
                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 pt-3 border-top">
                        <div class="fs-4 fw-900">Total: <span id="manualOrderTotal">0.00 EGP</span></div>
                        <button type="submit" class="btn-brown px-4 py-3"><i class="fas fa-check me-2"></i>Create Order</button>
                    </div>
                </form>
            </div>
        `);
    }

    function renderChecksView() {
        const { from, to, userId } = state.checksFilters;
        const rows = state.users
            .filter(u => !userId || u.id === Number(userId))
            .map(u => {
                const matchedOrders = state.orders.filter(o => {
                    if (o.userId !== u.id) return false;
                    const d = dateOnly(o.createdAt);
                    if (from && d < from) return false;
                    if (to && d > to) return false;
                    return true;
                });
                const total = matchedOrders.reduce((s, o) => s + Number(o.totalPrice || 0), 0);
                return { user: u, orders: matchedOrders, count: matchedOrders.length, total };
            });

        const grandTotal = rows.reduce((s, r) => s + r.total, 0);

        return renderAdminShell(`
            <div class="mb-4">
                <h1 class="fw-900 mb-1">Checks &amp; Reports</h1>
                <p class="text-muted mb-0">Filter user spending totals across dates.</p>
            </div>

            <div class="glass-card mb-4" style="background:#fff;">
                <form id="checksFilterForm" class="row g-3 align-items-end">
                    <div class="col-md-3">
                        <label class="form-label small fw-bold text-uppercase">From</label>
                        <input type="date" class="form-control" name="from" value="${escapeHtml(from)}">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label small fw-bold text-uppercase">To</label>
                        <input type="date" class="form-control" name="to" value="${escapeHtml(to)}">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label small fw-bold text-uppercase">User</label>
                        <select class="form-select" name="userId">
                            <option value="">All Users</option>
                            ${state.users.map(u => `<option value="${u.id}" ${String(u.id) === String(userId) ? 'selected' : ''}>${escapeHtml(u.name)}</option>`).join('')}
                        </select>
                    </div>
                    <div class="col-md-3 d-flex gap-2">
                        <button type="submit" class="btn-brown flex-grow-1">Filter</button>
                        <button type="button" class="btn btn-outline-secondary rounded-4 px-3" id="clearChecksFilters">Reset</button>
                    </div>
                </form>
            </div>

            <div class="table-card table-responsive">
                <table class="table align-middle">
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Role</th>
                            <th>Orders Count</th>
                            <th>Total Amount</th>
                            <th>Breakdown</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.map(r => `
                            <tr>
                                <td class="fw-bold">${escapeHtml(r.user.name)}</td>
                                <td><span class="status-pill ${r.user.role === 'admin' ? 'status-out' : 'status-processing'}">${escapeHtml(r.user.role)}</span></td>
                                <td>${r.count}</td>
                                <td class="fw-bold">${formatCurrency(r.total)}</td>
                                <td>
                                    <button type="button" class="btn btn-sm btn-outline-dark rounded-pill" data-toggle-check="${r.user.id}" ${r.count ? '' : 'disabled'}>
                                        ${state.expandedCheckUserId === r.user.id ? 'Hide' : 'Orders'}
                                    </button>
                                </td>
                            </tr>
                            ${state.expandedCheckUserId === r.user.id ? `
                                <tr style="background:#fcf8f3;">
                                    <td colspan="5" class="p-3">
                                        ${r.orders.map(o => `
                                            <div class="d-flex justify-content-between align-items-center small py-1 border-bottom">
                                                <span><strong>#${o.id}</strong> — ${formatDateTime(o.createdAt)} (Room ${escapeHtml(o.roomNo)})</span>
                                                <span class="fw-bold">${formatCurrency(o.totalPrice)}</span>
                                            </div>
                                        `).join('')}
                                    </td>
                                </tr>
                            ` : ''}
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="total-banner d-flex justify-content-between align-items-center flex-wrap gap-2 mt-4">
                <div class="fw-bold text-uppercase opacity-75">Grand Total</div>
                <div class="fs-2 fw-900">${formatCurrency(grandTotal)}</div>
            </div>
        `);
    }

    function renderProductsView() {
        return renderAdminShell(`
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h1 class="fw-900 mb-1">All Products</h1>
                    <p class="text-muted mb-0">Add, edit, delete, or toggle availability — updates the Customer Menu live.</p>
                </div>
                <button type="button" class="btn-brown" id="addProductBtn"><i class="fas fa-plus me-2"></i>Add Product</button>
            </div>

            <div class="table-card table-responsive">
                <table class="table align-middle">
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Product</th>
                            <th>Price</th>
                            <th>Availability</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${state.products.map(p => `
                            <tr>
                                <td><img src="${escapeHtml(imgSrc(p.img))}" alt="${escapeHtml(p.name)}" class="admin-product-thumb"></td>
                                <td class="fw-bold">${escapeHtml(p.name)}</td>
                                <td class="fw-bold">${formatCurrency(p.price)}</td>
                                <td>
                                    <button type="button" class="btn btn-sm rounded-pill fw-bold ${p.available ? 'btn-success' : 'btn-secondary'}" data-toggle-prod="${p.id}">
                                        ${p.available ? 'Available' : 'Unavailable'}
                                    </button>
                                </td>
                                <td class="text-nowrap">
                                    <button type="button" class="btn btn-sm btn-outline-dark rounded-pill me-1" data-edit-prod="${p.id}"><i class="fas fa-edit"></i> Edit</button>
                                    <button type="button" class="btn btn-sm btn-outline-danger rounded-pill" data-del-prod="${p.id}"><i class="fas fa-trash"></i></button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `);
    }

    function renderUsersView() {
        return renderAdminShell(`
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h1 class="fw-900 mb-1">All Users</h1>
                    <p class="text-muted mb-0">Manage cafeteria customers and admin accounts.</p>
                </div>
                <button type="button" class="btn-brown" id="addUserBtn"><i class="fas fa-user-plus me-2"></i>Add User</button>
            </div>

            <div class="table-card table-responsive">
                <table class="table align-middle">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Ext</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${state.users.map(u => `
                            <tr>
                                <td class="fw-bold">${escapeHtml(u.name)}</td>
                                <td>${escapeHtml(u.email)}</td>
                                <td><span class="status-pill ${u.role === 'admin' ? 'status-out' : 'status-delivered'}">${escapeHtml(u.role)}</span></td>
                                <td>${escapeHtml(u.ext || '-')}</td>
                                <td class="text-nowrap">
                                    <button type="button" class="btn btn-sm btn-outline-dark rounded-pill me-1" data-edit-user="${u.id}"><i class="fas fa-edit"></i> Edit</button>
                                    ${u.id <= 2 ? `<span class="small text-muted">Demo</span>` : `<button type="button" class="btn btn-sm btn-outline-danger rounded-pill" data-del-user="${u.id}"><i class="fas fa-trash"></i></button>`}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `);
    }

    function openModal(title, html) {
        const titleEl = document.getElementById('demoModalTitle');
        const bodyEl = document.getElementById('demoModalBody');
        const modalEl = document.getElementById('demoModal');
        if (!titleEl || !bodyEl || !modalEl) return;
        titleEl.textContent = title;
        bodyEl.innerHTML = html;
        if (!demoModalInstance) {
            demoModalInstance = new bootstrap.Modal(modalEl);
        }
        demoModalInstance.show();
    }

    function closeModal() {
        demoModalInstance?.hide();
    }

    function openProductModal(product = null) {
        const isEdit = Boolean(product);
        openModal(isEdit ? 'Edit Product' : 'Add New Product', `
            <form id="productModalForm">
                <div class="mb-3">
                    <label class="form-label fw-bold">Product Name</label>
                    <input type="text" class="form-control" name="name" value="${escapeHtml(product?.name || '')}" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-bold">Price (EGP)</label>
                    <input type="number" class="form-control" name="price" step="0.5" min="1" value="${escapeHtml(product?.price ?? 25)}" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-bold">Image</label>
                    <select class="form-select" name="img">
                        ${PRESET_IMAGES.map(item => `<option value="${item.file}" ${(product?.img || 'coffee.png') === item.file ? 'selected' : ''}>${item.label}</option>`).join('')}
                    </select>
                </div>
                <div class="form-check form-switch mb-4">
                    <input class="form-check-input" type="checkbox" name="available" id="prodAvailableSwitch" ${(product?.available ?? true) ? 'checked' : ''}>
                    <label class="form-check-label fw-bold" for="prodAvailableSwitch">Available on menu</label>
                </div>
                <button type="submit" class="btn-brown w-100 py-2">${isEdit ? 'Save Changes' : 'Create Product'}</button>
            </form>
        `);

        document.getElementById('productModalForm')?.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const name = String(fd.get('name') || '').trim();
            const price = Number(fd.get('price'));
            const img = String(fd.get('img') || 'coffee.png');
            const available = e.target.querySelector('[name="available"]').checked;
            if (!name || price <= 0) return;

            if (isEdit) {
                Object.assign(product, { name, price, img, available });
                showToast(`Updated "${name}"`);
            } else {
                state.products.push({ id: state.nextProductId++, name, price, img, available });
                showToast(`Added "${name}" to menu`);
            }
            saveState();
            closeModal();
            render();
        });
    }

    function openUserModal(user = null) {
        const isEdit = Boolean(user);
        openModal(isEdit ? 'Edit User' : 'Add New User', `
            <form id="userModalForm">
                <div class="mb-3">
                    <label class="form-label fw-bold">Full Name</label>
                    <input type="text" class="form-control" name="name" value="${escapeHtml(user?.name || '')}" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-bold">Email</label>
                    <input type="email" class="form-control" name="email" value="${escapeHtml(user?.email || '')}" required>
                </div>
                <div class="row g-3 mb-4">
                    <div class="col-6">
                        <label class="form-label fw-bold">Role</label>
                        <select class="form-select" name="role">
                            <option value="user" ${(user?.role || 'user') === 'user' ? 'selected' : ''}>User</option>
                            <option value="admin" ${user?.role === 'admin' ? 'selected' : ''}>Admin</option>
                        </select>
                    </div>
                    <div class="col-6">
                        <label class="form-label fw-bold">Extension</label>
                        <input type="text" class="form-control" name="ext" value="${escapeHtml(user?.ext || '')}" placeholder="2099">
                    </div>
                </div>
                <button type="submit" class="btn-brown w-100 py-2">${isEdit ? 'Save Changes' : 'Create User'}</button>
            </form>
        `);

        document.getElementById('userModalForm')?.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const name = String(fd.get('name') || '').trim();
            const email = String(fd.get('email') || '').trim();
            const role = fd.get('role') === 'admin' ? 'admin' : 'user';
            const ext = String(fd.get('ext') || '').trim();
            if (!name || !email) return;

            if (isEdit) {
                Object.assign(user, { name, email, role, ext });
                showToast(`Updated user "${name}"`);
            } else {
                state.users.push({ id: state.nextUserId++, name, email, role, ext, image: 'default.png' });
                showToast(`Created user "${name}"`);
            }
            saveState();
            closeModal();
            render();
        });
    }

    function bindEvents() {
        document.querySelectorAll('[data-nav]').forEach(el => {
            el.addEventListener('click', e => {
                e.preventDefault();
                navigate(el.getAttribute('data-nav'));
            });
        });

        // Menu Search (preserve cursor)
        const searchInput = document.getElementById('menuSearchInput');
        searchInput?.addEventListener('input', e => {
            const pos = e.target.selectionStart;
            state.searchQuery = e.target.value;
            render();
            const nextInput = document.getElementById('menuSearchInput');
            if (nextInput) {
                nextInput.focus();
                nextInput.setSelectionRange(pos, pos);
            }
        });

        // Cart buttons
        document.querySelectorAll('[data-add-cart]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.getAttribute('data-add-cart'));
                state.cart[id] = (state.cart[id] || 0) + 1;
                const prod = getProductById(id);
                saveState();
                render();
                if (prod) showToast(`Added ${prod.name} to tray`, 'fa-mug-hot');
            });
        });

        document.querySelectorAll('[data-qty-inc]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.getAttribute('data-qty-inc'));
                state.cart[id] = (state.cart[id] || 0) + 1;
                saveState();
                render();
            });
        });

        document.querySelectorAll('[data-qty-dec]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.getAttribute('data-qty-dec'));
                if (!state.cart[id]) return;
                state.cart[id] -= 1;
                if (state.cart[id] <= 0) delete state.cart[id];
                saveState();
                render();
            });
        });

        document.getElementById('clearCartBtn')?.addEventListener('click', () => {
            state.cart = {};
            saveState();
            render();
        });

        // Custom room dropdown
        const roomDropdown = document.getElementById('roomDropdown');
        const roomOptions = document.getElementById('roomOptions');
        roomDropdown?.addEventListener('click', () => {
            state.roomDropdownOpen = !state.roomDropdownOpen;
            roomOptions?.classList.toggle('show', state.roomDropdownOpen);
        });

        document.querySelectorAll('[data-room]').forEach(opt => {
            opt.addEventListener('click', () => {
                state.selectedRoom = opt.getAttribute('data-room');
                state.roomDropdownOpen = false;
                saveState();
                render();
            });
        });

        // Place order
        document.getElementById('placeOrderForm')?.addEventListener('submit', e => {
            e.preventDefault();
            if (!state.selectedRoom) {
                document.getElementById('roomDropdown')?.classList.add('is-invalid');
                document.getElementById('roomRequiredDot')?.classList.remove('d-none');
                showToast('Please select a delivery room first', 'fa-exclamation-circle');
                return;
            }
            const items = Object.entries(state.cart)
                .map(([id, qty]) => {
                    const prod = getProductById(Number(id));
                    return prod && qty > 0 ? { productId: prod.id, qty: Number(qty), price: prod.price } : null;
                })
                .filter(Boolean);
            if (!items.length) return;

            const totalPrice = items.reduce((s, it) => s + it.qty * it.price, 0);
            const notes = document.getElementById('orderNotes')?.value.trim() || '';
            const newOrder = {
                id: state.nextOrderId++,
                userId: currentUser().id,
                roomNo: Number(state.selectedRoom),
                notes,
                status: 'processing',
                createdAt: new Date().toISOString(),
                items,
                totalPrice
            };

            state.orders.unshift(newOrder);
            state.cart = {};
            saveState();
            showToast(`Order #${newOrder.id} placed!`, 'fa-check-circle');
            navigate('my_orders');
        });

        // My Orders filter & cancel
        document.getElementById('myOrderFilterForm')?.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(e.target);
            state.myOrderFilters = { from: String(fd.get('from') || ''), to: String(fd.get('to') || '') };
            saveState();
            render();
        });

        document.getElementById('clearMyOrderFilters')?.addEventListener('click', () => {
            state.myOrderFilters = { from: '', to: '' };
            saveState();
            render();
        });

        document.querySelectorAll('[data-cancel-order]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.getAttribute('data-cancel-order'));
                state.orders = state.orders.filter(o => o.id !== id);
                saveState();
                render();
                showToast(`Order #${id} cancelled`, 'fa-trash');
            });
        });

        // Profile form
        document.getElementById('profileForm')?.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const user = currentUser();
            user.name = String(fd.get('name') || '').trim() || user.name;
            user.ext = String(fd.get('ext') || '').trim();
            saveState();
            render();
            showToast('Profile updated');
        });

        // Login view
        document.getElementById('demoLoginAdmin')?.addEventListener('click', () => {
            state.currentUserId = 1;
            navigate('dashboard');
            showToast('Signed in as Admin User');
        });

        document.getElementById('demoLoginUser')?.addEventListener('click', () => {
            state.currentUserId = 2;
            navigate('home');
            showToast('Signed in as Normal User');
        });

        document.getElementById('loginForm')?.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const email = String(fd.get('email') || '').trim().toLowerCase();
            const matched = state.users.find(u => u.email.toLowerCase() === email);
            if (matched) {
                state.currentUserId = matched.id;
                navigate(matched.role === 'admin' ? 'dashboard' : 'home');
                showToast(`Welcome back, ${matched.name}!`);
            } else {
                state.currentUserId = 2;
                navigate('home');
                showToast('Demo login succeeded as Normal User');
            }
        });

        // Mobile sidebar drawer
        document.getElementById('openSidebarBtn')?.addEventListener('click', () => {
            sidebarOpen = true;
            document.getElementById('adminSidebar')?.classList.add('open');
            document.getElementById('sidebarBackdrop')?.classList.add('open');
        });
        document.getElementById('sidebarBackdrop')?.addEventListener('click', () => {
            sidebarOpen = false;
            document.getElementById('adminSidebar')?.classList.remove('open');
            document.getElementById('sidebarBackdrop')?.classList.remove('open');
        });

        // Admin Orders
        document.querySelectorAll('[data-status-order]').forEach(sel => {
            sel.addEventListener('change', () => {
                const id = Number(sel.getAttribute('data-status-order'));
                const order = state.orders.find(o => o.id === id);
                if (order) {
                    order.status = sel.value;
                    saveState();
                    showToast(`Order #${id} → ${order.status}`);
                }
            });
        });

        document.querySelectorAll('[data-toggle-order]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.getAttribute('data-toggle-order'));
                state.expandedOrderId = state.expandedOrderId === id ? null : id;
                render();
            });
        });

        // Manual Order
        const manualQtyInputs = document.querySelectorAll('.manual-qty');
        const manualTotalEl = document.getElementById('manualOrderTotal');
        const updateManualTotal = () => {
            let total = 0;
            manualQtyInputs.forEach(inp => {
                total += Math.max(0, Number(inp.value || 0)) * Number(inp.dataset.price || 0);
            });
            if (manualTotalEl) manualTotalEl.textContent = formatCurrency(total);
        };
        manualQtyInputs.forEach(inp => inp.addEventListener('input', updateManualTotal));

        document.getElementById('manualOrderForm')?.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const items = [];
            manualQtyInputs.forEach(inp => {
                const qty = Math.max(0, Number(inp.value || 0));
                if (qty > 0) {
                    items.push({ productId: Number(inp.dataset.productId), qty, price: Number(inp.dataset.price) });
                }
            });
            if (!items.length) {
                showToast('Select at least one drink quantity', 'fa-exclamation-circle');
                return;
            }
            const totalPrice = items.reduce((s, it) => s + it.qty * it.price, 0);
            const newOrder = {
                id: state.nextOrderId++,
                userId: Number(fd.get('userId')),
                roomNo: Number(fd.get('roomNo')),
                notes: String(fd.get('notes') || '').trim(),
                status: 'processing',
                createdAt: new Date().toISOString(),
                items,
                totalPrice
            };
            state.orders.unshift(newOrder);
            saveState();
            showToast(`Manual Order #${newOrder.id} created`);
            navigate('orders');
        });

        // Checks
        document.getElementById('checksFilterForm')?.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(e.target);
            state.checksFilters = {
                from: String(fd.get('from') || ''),
                to: String(fd.get('to') || ''),
                userId: String(fd.get('userId') || '')
            };
            saveState();
            render();
        });
        document.getElementById('clearChecksFilters')?.addEventListener('click', () => {
            state.checksFilters = { from: '', to: '', userId: '' };
            saveState();
            render();
        });
        document.querySelectorAll('[data-toggle-check]').forEach(btn => {
            btn.addEventListener('click', () => {
                const uid = Number(btn.getAttribute('data-toggle-check'));
                state.expandedCheckUserId = state.expandedCheckUserId === uid ? null : uid;
                render();
            });
        });

        // Products CRUD
        document.getElementById('addProductBtn')?.addEventListener('click', () => openProductModal(null));
        document.getElementById('quickAddProductBtn')?.addEventListener('click', () => openProductModal(null));
        document.querySelectorAll('[data-edit-prod]').forEach(btn => {
            btn.addEventListener('click', () => {
                const prod = getProductById(Number(btn.getAttribute('data-edit-prod')));
                if (prod) openProductModal(prod);
            });
        });
        document.querySelectorAll('[data-toggle-prod]').forEach(btn => {
            btn.addEventListener('click', () => {
                const prod = getProductById(Number(btn.getAttribute('data-toggle-prod')));
                if (!prod) return;
                prod.available = !prod.available;
                if (!prod.available && state.cart[prod.id]) delete state.cart[prod.id];
                saveState();
                render();
                showToast(`${prod.name} marked ${prod.available ? 'available' : 'unavailable'}`);
            });
        });
        document.querySelectorAll('[data-del-prod]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.getAttribute('data-del-prod'));
                const prod = getProductById(id);
                state.products = state.products.filter(p => p.id !== id);
                delete state.cart[id];
                saveState();
                render();
                if (prod) showToast(`Deleted "${prod.name}"`, 'fa-trash');
            });
        });

        // Users CRUD
        document.getElementById('addUserBtn')?.addEventListener('click', () => openUserModal(null));
        document.querySelectorAll('[data-edit-user]').forEach(btn => {
            btn.addEventListener('click', () => {
                const user = getUserById(Number(btn.getAttribute('data-edit-user')));
                if (user) openUserModal(user);
            });
        });
        document.querySelectorAll('[data-del-user]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.getAttribute('data-del-user'));
                const user = getUserById(id);
                if (!user || id <= 2) return;
                state.users = state.users.filter(u => u.id !== id);
                if (state.currentUserId === id) state.currentUserId = 2;
                saveState();
                render();
                showToast(`Removed "${user.name}"`, 'fa-trash');
            });
        });
    }

    function render() {
        const root = document.getElementById('app');
        if (!root) return;

        let html = '';
        switch (state.view) {
            case 'login':
                html = renderLoginView();
                break;
            case 'my_orders':
                html = renderMyOrdersView();
                break;
            case 'myprofile':
                html = renderMyProfileView();
                break;
            case 'dashboard':
                html = renderDashboardView();
                break;
            case 'orders':
                html = renderOrdersView();
                break;
            case 'manual_order':
                html = renderManualOrderView();
                break;
            case 'checks':
                html = renderChecksView();
                break;
            case 'products':
                html = renderProductsView();
                break;
            case 'users':
                html = renderUsersView();
                break;
            case 'home':
            default:
                html = renderHomeView();
                break;
        }

        root.innerHTML = html;
        updateDemoRibbon();
        bindEvents();
    }

    // Top demo ribbon bindings
    document.getElementById('switchCustomerBtn')?.addEventListener('click', () => {
        if (state.currentUserId === 1) state.currentUserId = 2;
        navigate('home');
    });
    document.getElementById('switchAdminBtn')?.addEventListener('click', () => {
        state.currentUserId = 1;
        navigate('dashboard');
    });
    document.getElementById('showLoginBtn')?.addEventListener('click', () => navigate('login'));
    document.getElementById('resetDemoBtn')?.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        state = createSeedState();
        render();
        showToast('Demo data reset to defaults', 'fa-rotate-left');
    });

    // Close custom room dropdown when clicking outside
    document.addEventListener('click', e => {
        if (state.roomDropdownOpen && !e.target.closest('.select-wrapper')) {
            state.roomDropdownOpen = false;
            document.getElementById('roomOptions')?.classList.remove('show');
        }
    });

    render();
})();
