
const API = '../api';

const $ = selector => document.querySelector(selector);

const money = n =>
    Number(n || 0).toLocaleString('fr-FR') + ' DH';

function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

// =====================================
// API HELPER
// =====================================

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        credentials: 'same-origin',
        ...options
    });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error('Réponse invalide du serveur.');
    }

    if (!response.ok || !result.success) {
        throw new Error(result.message || 'Une erreur est survenue.');
    }

    return result;
}

// =====================================
// NAVIGATION
// =====================================

function activeNav() {
    const page = location.pathname.split('/').pop().replace('.html', '');

    document.querySelectorAll('.sidebar nav a').forEach(a => {
        a.classList.toggle('active', a.dataset.page === page);
    });
}

function closeProduct() {
    $('#productFormPanel')?.classList.add('hidden');
    $('#productForm')?.reset();

    if ($('#productForm')?.elements.id) {
        $('#productForm').elements.id.value = '';
    }

    if ($('#productFormTitle')) {
        $('#productFormTitle').textContent = 'Ajouter un vêtement';
    }
}

// =====================================
// LOGIN
// =====================================

async function login(e) {
    e.preventDefault();

    const form = e.target;
    const message = $('#loginMessage');
    const button = form.querySelector('button');
    const fd = new FormData(form);

    message.textContent = 'Connexion en cours...';
    button.disabled = true;

    try {
        await apiRequest(`${API}/auth.php?action=login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: fd.get('username'),
                password: fd.get('password')
            })
        });

        sessionStorage.setItem('stockdress_auth', '1');
        location.href = 'dashboard.html';

    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
    }
}

// =====================================
// LOGOUT
// =====================================

async function logout() {
    try {
        await apiRequest(`${API}/auth.php?action=logout`, {
            method: 'POST'
        });
    } catch (error) {
        console.error(error);
    }

    sessionStorage.removeItem('stockdress_auth');
    location.href = 'index.html';
}

// =====================================
// PRODUCTS
// =====================================

let products = [];
let categories = [];

async function loadProducts() {
    const result = await apiRequest(`${API}/products.php`);

    products = result.products;

    renderProducts();
    renderProductSelect();
}

function renderProducts() {
    const tbody = $('#productRows');
    if (!tbody) return;

    const search = $('#productSearch')?.value.toLowerCase() || '';

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search) ||
        String(p.id).includes(search)
    );

    tbody.innerHTML = filtered.map(p => `
        <tr>
            <td>
                <strong>${esc(p.name)}</strong>
                <small class="muted"> #${p.id}</small>
            </td>
            <td>${esc(p.category)}</td>
            <td>${esc(p.size)}</td>
            <td>${esc(p.color)}</td>
            <td>${money(p.price)}</td>
            <td>
                <span class="badge ${Number(p.quantity) <= Number(p.threshold) ? 'low' : ''}">
                    ${p.quantity}
                </span>
            </td>
            <td>
                <button class="btn secondary edit-product" data-id="${p.id}">
                    Modifier
                </button>
                <button class="btn secondary delete-product" data-id="${p.id}">
                    Supprimer
                </button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="7">Aucun vêtement.</td></tr>';

    $('#productCount').textContent =
        filtered.length + ' résultat(s)';
}

async function loadProductCategories() {
    const result = await apiRequest(`${API}/categories.php`);

    categories = result.categories;

    const select = $('#productCategory');

    if (!select) return;

    select.innerHTML =
        '<option value="">Choisir une catégorie</option>' +
        categories.map(c => `
            <option value="${c.id}">${esc(c.name)}</option>
        `).join('');
}

function renderProductSelect() {
    const select = $('#stockProduct');

    if (!select) return;

    select.innerHTML = products.map(p => `
        <option value="${p.id}">
            ${esc(p.name)} (stock : ${p.quantity})
        </option>
    `).join('');
}

async function saveProduct(e) {
    e.preventDefault();

    const form = e.target;
    const fd = new FormData(form);
    const id = fd.get('id');

    try {
        let result;

        if (id) {
            // UPDATE
            const body = new URLSearchParams();

            [
                'id',
                'name',
                'category_id',
                'size',
                'color',
                'price',
                'quantity'
            ].forEach(key => {
                body.set(key, fd.get(key) ?? '');
            });

            result = await apiRequest(`${API}/products.php`, {
                method: 'PUT',
                body
            });

        } else {
            // INSERT
            result = await apiRequest(`${API}/products.php`, {
                method: 'POST',
                body: fd
            });
        }

        closeProduct();

        await loadProducts();

        alert(result.message);

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}

async function deleteProduct(id) {
    if (!confirm('Voulez-vous vraiment supprimer ce vêtement ?')) {
        return;
    }

    try {
        const body = new URLSearchParams({ id });

        const result = await apiRequest(`${API}/products.php`, {
            method: 'DELETE',
            body
        });

        await loadProducts();

        alert(result.message);

    } catch (error) {
        alert(error.message);
    }
}

function editProduct(id) {
    const p = products.find(x => Number(x.id) === Number(id));

    if (!p) return;

    const form = $('#productForm');

    form.elements.id.value = p.id;
    form.elements.name.value = p.name;
    form.elements.category_id.value = p.category_id;
    form.elements.size.value = p.size;
    form.elements.color.value = p.color;
    form.elements.price.value = p.price;
    form.elements.quantity.value = p.quantity;

    $('#productFormTitle').textContent = 'Modifier un vêtement';

    $('#productFormPanel').classList.remove('hidden');

    scrollTo({ top: 0, behavior: 'smooth' });
}

// =====================================
// CATEGORIES
// =====================================

async function loadCategories() {
    const result = await apiRequest(`${API}/categories.php`);

    categories = result.categories;

    const tbody = $('#categoryRows');

    if (!tbody) return;

    tbody.innerHTML = categories.map(c => `
        <tr>
            <td>${esc(c.name)}</td>
            <td>${c.product_count}</td>
        </tr>
    `).join('') || '<tr><td colspan="2">Aucune catégorie.</td></tr>';
}

async function saveCategory(e) {
    e.preventDefault();

    const form = e.target;
    const name = new FormData(form).get('category').trim();

    try {
        const body = new URLSearchParams({ name });

        const result = await apiRequest(`${API}/categories.php`, {
            method: 'POST',
            body
        });

        form.reset();

        await loadCategories();

        alert(result.message);

    } catch (error) {
        alert(error.message);
    }
}

// =====================================
// DASHBOARD
// =====================================

async function loadDashboard() {
    const result = await apiRequest(`${API}/dashboard.php`);

    const stats = result.stats;

    $('#totalProducts').textContent = stats.total_products;
    $('#totalQuantity').textContent = stats.total_quantity;
    $('#lowStockCount').textContent = stats.low_stock_count;

    $('#recentProducts').innerHTML =
        result.recent_products.map(p => `
            <tr>
                <td>${esc(p.name)}</td>
                <td>${esc(p.category)}</td>
                <td>${esc(p.size)}</td>
                <td>${money(p.price)}</td>
                <td>${p.quantity}</td>
            </tr>
        `).join('') ||
        '<tr><td colspan="5">Aucun vêtement.</td></tr>';
}

// =====================================
// STOCK
// =====================================

async function loadStock() {
    const result = await apiRequest(`${API}/stock.php`);

    const stockProducts = result.products;

    $('#stockTotal').textContent =
        stockProducts.reduce((sum, p) => sum + Number(p.quantity), 0);

    $('#stockRows').innerHTML = stockProducts.map(p => `
        <tr>
            <td>${esc(p.name)}</td>
            <td>${p.quantity}</td>
            <td>${p.threshold}</td>
            <td>
                <span class="badge ${Number(p.quantity) <= Number(p.threshold) ? 'low' : ''}">
                    ${Number(p.quantity) <= Number(p.threshold)
                        ? 'Stock faible'
                        : 'Disponible'}
                </span>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="4">Aucun vêtement.</td></tr>';

    if ($('#stockProduct')) {
        $('#stockProduct').innerHTML = stockProducts.map(p => `
            <option value="${p.id}">
                ${esc(p.name)} (stock : ${p.quantity})
            </option>
        `).join('');
    }
}

async function saveStock(e) {
    e.preventDefault();

    const form = e.target;
    const fd = new FormData(form);

    const body = new URLSearchParams({
        product_id: fd.get('productId'),
        quantity: fd.get('quantity'),
        type: fd.get('type')
    });

    try {
        const result = await apiRequest(`${API}/stock.php`, {
            method: 'POST',
            body
        });

        $('#stockMessage').textContent =
            result.message + ' Nouveau stock : ' + result.new_quantity;

        form.reset();

        $('#stockFormPanel').classList.add('hidden');

        await loadStock();

    } catch (error) {
        $('#stockMessage').textContent = error.message;
    }
}

// =====================================
// ALERTS
// =====================================

async function loadAlerts() {
    const result = await apiRequest(`${API}/alerts.php`);

    $('#alertCount').textContent =
        result.count + ' article(s)';

    $('#alertRows').innerHTML = result.alerts.map(p => `
        <tr>
            <td>${esc(p.name)}</td>
            <td>${p.quantity}</td>
            <td>${p.threshold}</td>
            <td>
                <a class="btn secondary" href="products.html">Voir</a>
            </td>
        </tr>
    `).join('') ||
    '<tr><td colspan="4">Aucune alerte de stock faible.</td></tr>';
}

// =====================================
// INITIALIZATION
// =====================================

document.addEventListener('DOMContentLoaded', () => {

    activeNav();

    // Menu
    $('#menuToggle')?.addEventListener('click', () => {
        $('.sidebar')?.classList.toggle('open');
    });

    // Login / Logout
    $('#loginForm')?.addEventListener('submit', login);
    $('#logoutBtn')?.addEventListener('click', logout);

    // Products
    if ($('#productRows')) {
        loadProducts().catch(e => {
            console.error(e);
            alert(e.message);
        });

        loadProductCategories().catch(e => {
            console.error(e);
            alert(e.message);
        });
    }

    $('#showProductForm')?.addEventListener('click', () => {
        $('#productFormPanel').classList.remove('hidden');
    });

    $('#closeProductForm')?.addEventListener('click', closeProduct);
    $('#cancelProduct')?.addEventListener('click', closeProduct);

    $('#productSearch')?.addEventListener('input', renderProducts);
    $('#productForm')?.addEventListener('submit', saveProduct);

    $('#productRows')?.addEventListener('click', e => {
        const edit = e.target.closest('.edit-product');
        const del = e.target.closest('.delete-product');

        if (edit) {
            editProduct(edit.dataset.id);
        }

        if (del) {
            deleteProduct(del.dataset.id);
        }
    });

    // Categories
    if ($('#categoryRows')) {
        loadCategories().catch(e => {
            console.error(e);
            alert(e.message);
        });
    }

    $('#categoryForm')?.addEventListener('submit', saveCategory);

    // Dashboard
    if ($('#totalProducts')) {
        loadDashboard().catch(e => {
            console.error(e);
            alert(e.message);
        });
    }

    // Stock
    if ($('#stockRows')) {
        loadStock().catch(e => {
            console.error(e);
            alert(e.message);
        });
    }

    document.querySelectorAll('[data-stock-type]').forEach(button => {
        button.addEventListener('click', () => {
            $('#stockFormPanel').classList.remove('hidden');

            $('#stockForm').elements.type.value =
                button.dataset.stockType;

            $('#stockTitle').textContent =
                button.dataset.stockType === 'in'
                    ? 'Entrée de stock'
                    : 'Sortie de stock';

            $('#stockMessage').textContent = '';

            scrollTo({
                top: document.body.scrollHeight,
                behavior: 'smooth'
            });
        });
    });

    $('#cancelStock')?.addEventListener('click', () => {
        $('#stockFormPanel').classList.add('hidden');
        $('#stockForm').reset();
    });

    $('#stockForm')?.addEventListener('submit', saveStock);

    // Alerts
    if ($('#alertRows')) {
        loadAlerts().catch(e => {
            console.error(e);
            alert(e.message);
        });
    }

});
