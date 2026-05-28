/* ══════════════════════════════════════
   FARMCONNECT KENYA — app.js
   All JavaScript logic for the platform
══════════════════════════════════════ */

// ── CART STATE ──
// ── STATE ──────────────────────────────────────────────
let cart          = [];   // keep for backward compat
let cartItems     = [];   // new location-aware cart
let cartTotal     = 0;
let locationProducts  = [];
let availablePickups  = [];
let currentTown       = "";
let currentPickupId   = "";
let activeCategory    = "all";

const ZONE_LABELS = {
  zone1: "Zone 1 · Nearest",
  zone2: "Zone 2 · Mid",
  zone3: "Zone 3 · Farthest",
};


// ── API ──
const API        = "http://127.0.0.1:8000/api/auth";    // login, register, me
const PRICES_API = "http://127.0.0.1:8000/api/pickups"; // prices, pickup points

// ── FARMER DATA ──
const farmers = {
  grace: { name: 'Grace Wanjiku', loc: 'Meru, Eastern Kenya', avatar: '👩', cover: 'linear-gradient(135deg,#c8e6c9,#2d7a4f)', crops: 'Tomatoes, Capsicum', about: { exp: '5 yrs', rating: '4.9 ⭐', size: '8 acres', desc: 'Grace runs an 8-acre farm in Meru growing tomatoes and capsicum. She uses drip irrigation and has supplied MbogaXpress for 3 years.' }, produce: [{e:'🍅',n:'Tomatoes 1kg',p:120,bg:'linear-gradient(135deg,#ffcdd2,#ef9a9a)'},{e:'🫑',n:'Capsicum 500g',p:180,bg:'linear-gradient(135deg,#ffccbc,#ff8a65)',img:'images/capsicum.jpeg'},{e:'🫛',n:'Green Beans 500g',p:75,bg:'linear-gradient(135deg,#f1f8e9,#c5e1a5)',img:'images/green_beans.jpeg'}] },
  david: { name: 'David Njoroge', loc: 'Nyandarua, Rift Valley', avatar: '👨', cover: 'linear-gradient(135deg,#e8eaf6,#5c6bc0)', crops: 'Potatoes, Carrots', about: { exp: '12 yrs', rating: '4.7 ⭐', size: '20 acres', desc: 'David is a veteran farmer in Nyandarua specialising in Irish potatoes. His farm is rain-fed and supplies 500kg+ weekly.' }, produce: [{e:'🥔',n:'Potatoes 3kg',p:90,bg:'linear-gradient(135deg,#f5e6d3,#e6c9a0)',img:'images/potatoes.jpeg'},{e:'🥕',n:'Carrots 1kg',p:70,bg:'linear-gradient(135deg,#e8f5e9,#c8e6c9)',img:'images/carrot.jpeg'},{e:'🥬',n:'Cabbage (1 head)',p:55,bg:'linear-gradient(135deg,#e8f5e9,#d1fae5)',img:'images/cabbage.jpeg'}] },
  peter: { name: 'Peter Otieno', loc: 'Kisumu, Nyanza', avatar: '👨', cover: 'linear-gradient(135deg,#fff9c4,#f9a825)', crops: 'Maize, Beans', about: { exp: '8 yrs', rating: '4.8 ⭐', size: '35 acres', desc: 'Peter grows staple cereals on a large farm in Kisumu. Ideal for bulk maize and bean orders with truck delivery support.' }, produce: [{e:'🌽',n:'Maize 2kg',p:60,bg:'linear-gradient(135deg,#fff9c4,#fff176)'},{e:'🫘',n:'Beans 1kg',p:150,bg:'linear-gradient(135deg,#d7ccc8,#bcaaa4)'}] },
  rose: { name: 'Rose Chebet', loc: 'Uasin Gishu, Rift Valley', avatar: '👩', cover: 'linear-gradient(135deg,#c8e6c9,#388e3c)', crops: 'Avocado, Bananas', about: { exp: '9 yrs', rating: '4.9 ⭐', size: '14 acres', desc: 'Rose grows Hass avocados and bananas in Uasin Gishu. Export-quality produce sold at farm prices locally.' }, produce: [{e:'🥑',n:'Avocados x6',p:80,bg:'linear-gradient(135deg,#c8e6c9,#66bb6a)',img:'images/avocado.jpeg'},{e:'🍌',n:'Bananas bunch',p:120,bg:'linear-gradient(135deg,#fff9c4,#ffd54f)',img:'images/banana.jpeg'}] },
  samuel: { name: 'Samuel Koech', loc: 'Baringo, Rift Valley', avatar: '👨', cover: 'linear-gradient(135deg,#ffe0b2,#ef6c00)', crops: 'Honey, Herbs', about: { exp: '15 yrs', rating: '4.8 ⭐', size: '6 acres', desc: 'Samuel is a beekeeper and herb farmer in Baringo. His raw honey is unprocessed and certified. Herbs available year-round.' }, produce: [{e:'🍯',n:'Honey 500ml',p:350,bg:'linear-gradient(135deg,#ffe0b2,#ffcc80)'},{e:'🌿',n:'Herbs bundle',p:60,bg:'linear-gradient(135deg,#c8e6c9,#a5d6a7)'}] },
  alice: { name: 'Alice Mukami', loc: 'Kirinyaga, Central Kenya', avatar: '👩', cover: 'linear-gradient(135deg,#ffccbc,#d84315)', crops: 'Capsicum, Onions', about: { exp: '6 yrs', rating: '4.7 ⭐', size: '10 acres', desc: 'Alice specialises in capsicum and onions using greenhouse techniques for year-round supply.' }, produce: [{e:'🫑',n:'Capsicum 500g',p:180,bg:'linear-gradient(135deg,#ffccbc,#ff8a65)',img:'images/capsicum.jpeg'},{e:'🧅',n:'Onions 1kg',p:80,bg:'linear-gradient(135deg,#f3e5f5,#e1bee7)',img:'images/onions.jpeg'},{e:'🫐',n:'Beetroot 500g',p:65,bg:'linear-gradient(135deg,#fce4ec,#f48fb1)',img:'images/beetroot.jpeg'}] },
  james: { name: 'James Kamau', loc: 'Kiambu, Central Kenya', avatar: '👨', cover: 'linear-gradient(135deg,#e8f5e9,#2e7d32)', crops: 'Carrots, Mixed Veg', about: { exp: '7 yrs', rating: '4.8 ⭐', size: '12 acres', desc: 'James grows a range of vegetables in Kiambu, known for consistent quality carrots and leafy greens.' }, produce: [{e:'🥕',n:'Carrots 1kg',p:70,bg:'linear-gradient(135deg,#e8f5e9,#c8e6c9)',img:'images/carrot.jpeg'},{e:'🥬',n:'Sukuma Wiki',p:45,bg:'linear-gradient(135deg,#c8e6c9,#a5d6a7)',img:'images/collard_greens.jpeg'},{e:'🥬',n:'Collard Greens',p:40,bg:'linear-gradient(135deg,#c8e6c9,#a5d6a7)',img:'images/collard_greens.jpeg'}] },
  john: { name: 'John Kimani', loc: 'Embu, Eastern Kenya', avatar: '👨', cover: 'linear-gradient(135deg,#d7ccc8,#5d4037)', crops: 'Beans, Pulses', about: { exp: '10 yrs', rating: '4.6 ⭐', size: '18 acres', desc: 'John is a legume specialist growing Mwitemania beans and other pulses. Large orders welcome with truck delivery.' }, produce: [{e:'🫘',n:'Beans 1kg',p:150,bg:'linear-gradient(135deg,#d7ccc8,#bcaaa4)'}] },
};

async function loadProduce(filter = {}) {
  let url = `${API}/produce/?`;
  if (filter.category) url += `category=${filter.category}&`;
  if (filter.search)   url += `search=${filter.search}&`;
  if (filter.ownFarm)  url += `is_own_farm=true&`;

  const res  = await fetch(url);
  const data = await res.json();

  const grid = document.getElementById("homeAllGrid");
  grid.innerHTML = data.map(item => `
    <div class="p-card" data-cat="${item.category_name}">
      <div class="p-img" style="background:#e8f5e9;">
        ${item.is_own_farm ? '<span class="p-own">Our Farm</span>' : '<span class="p-out">Sourced</span>'}
        <img src="${item.image || 'images/placeholder.jpeg'}"
             alt="${item.name}" loading="lazy"
             style="width:100%;height:100%;object-fit:contain;padding:10px;">
      </div>
      <div class="p-info">
        <h4>${item.name}</h4>
        <div class="p-farmer">${item.farmer_detail?.farm_name || "MbogaXpress Farm"}</div>
        <div class="p-foot">
          <span class="p-price">KSh ${item.price}/${item.unit}</span>
          <button class="add-b" onclick="addToCart(${item.id}, '${item.name}', ${item.price})">Add +</button>
        </div>
      </div>
    </div>`).join("");
}

const farmersList = [
  { key:'grace', name:'Grace Wanjiku', loc:'Meru', crops:'Tomatoes, Capsicum' },
  { key:'david', name:'David Njoroge', loc:'Nyandarua', crops:'Potatoes, Carrots' },
  { key:'peter', name:'Peter Otieno', loc:'Kisumu', crops:'Maize, Beans' },
  { key:'rose', name:'Rose Chebet', loc:'Uasin Gishu', crops:'Avocado, Bananas' },
  { key:'samuel', name:'Samuel Koech', loc:'Baringo', crops:'Honey, Herbs' },
  { key:'alice', name:'Alice Mukami', loc:'Kirinyaga', crops:'Capsicum, Onions' },
  { key:'james', name:'James Kamau', loc:'Kiambu', crops:'Carrots, Mixed Veg' },
  { key:'john', name:'John Kimani', loc:'Embu', crops:'Beans, Pulses' },
];

// ── PAGE NAVIGATION ──
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const pg = document.getElementById('page-' + id);
  if (pg) pg.classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const nl = document.getElementById('nl-' + id);
  if (nl) nl.classList.add('active');
  window.scrollTo(0, 0);
}

// ── OUR FARM TABS ──
function ofTab(tab, el) {
  ['photos','produce','tools','pickup'].forEach(t => {
    const el = document.getElementById('of-' + t);
    if (el) el.style.display = t === tab ? 'block' : 'none';
  });
  document.querySelectorAll('.fp-tab').forEach(t => t.classList.remove('active'));
  if (el) el.classList.add('active');
  // If pickup tab in ourfarm, render pickup content
  if (tab === 'pickup') {
    const c = document.getElementById('pickup-content-of');
    if (c) c.innerHTML = document.getElementById('page-pickup').querySelector('.sec').innerHTML;
  }
}

// ── FARMER PROFILE ──
function showFarmerProfile(key) {
  const f = farmers[key];
  if (!f) return;
  document.getElementById('fpCover').style.background = f.cover;
  document.getElementById('fpCover').textContent = '🌱';
  document.getElementById('fpAvatar').textContent = f.avatar;
  document.getElementById('fpName').textContent = f.name;
  document.getElementById('fpLoc').innerHTML = '📍 ' + f.loc + ' · ' + f.crops;
  // Produce tab
  const pg = document.getElementById('fpProduceGrid');
  if (pg) {
    pg.innerHTML = f.produce.map(p => `
      <div class="p-card">
        <div class="p-img" style="background:${p.bg};">
          ${p.img ? `<img src="${p.img}" alt="${p.n}" loading="lazy" style="width:100%;height:100%;object-fit:contain;padding:10px;">` : p.e}
        </div>
        <div class="p-info">
          <h4>${p.n}</h4>
          <div class="p-farmer">👨‍🌾 ${f.name}</div>
          <div class="p-foot">
            <span class="p-price">KSh ${p.p}</span>
            <button class="add-b" onclick="addToCart('${p.n}',${p.p})">Add +</button>
          </div>
        </div>
      </div>`).join('');
  }
  // About tab
  const ac = document.getElementById('fpAboutCard');
  if (ac) {
    ac.innerHTML = `<h3>👨‍🌾 About the Farmer</h3>
      <div style="display:flex;flex-direction:column;gap:12px;margin-top:8px;">
        <div><div style="font-size:0.76rem;color:var(--tl);font-weight:600;">FARM SIZE</div><div style="font-weight:700;color:var(--gd);">${f.about.size}</div></div>
        <div><div style="font-size:0.76rem;color:var(--tl);font-weight:600;">EXPERIENCE</div><div style="font-weight:700;color:var(--gd);">${f.about.exp}</div></div>
        <div><div style="font-size:0.76rem;color:var(--tl);font-weight:600;">RATING</div><div style="font-weight:700;color:var(--gd);">${f.about.rating}</div></div>
        <div><div style="font-size:0.76rem;color:var(--tl);font-weight:600;">ABOUT</div><div style="font-size:0.84rem;color:var(--tl);line-height:1.6;">${f.about.desc}</div></div>
      </div>`;
  }
  fpTab('photos', document.querySelector('.fp-tab'));
  document.querySelectorAll('.fp-tab').forEach((t, i) => { t.classList.toggle('active', i === 0); });
  showPage('farmer-profile');
}

// ── FARMER PROFILE TABS ──
function fpTab(tab, el) {
  ['photos','produce','about'].forEach(t => {
    const d = document.getElementById('fpt-' + t);
    if (d) d.style.display = t === tab ? 'block' : 'none';
  });
  document.querySelectorAll('#page-farmer-profile .fp-tab').forEach(t => t.classList.remove('active'));
  if (el) el.classList.add('active');
}

// ── SEARCH ──
let searchTab = 'produce';

function setSearchTab(t) {
  searchTab = t;
  ['produce','farmers'].forEach(s => {
    document.getElementById('stab-' + s)?.classList.toggle('active', s === t);
    document.getElementById('stab2-' + s)?.classList.toggle('active', s === t);
  });
}

function doSearch() {
  const q = (
    document.getElementById('navSearch')?.value ||
    document.getElementById('homeSearch')?.value ||
    document.getElementById('shopSearch')?.value || ''
  ).trim().toLowerCase();
  if (!q) { showToast('Please enter a search term'); return; }
  if (searchTab === 'farmers') { doFarmerSearchWith(q); }
  else { doProduceSearch(q); }
}

async function doProduceSearch(q) {
  showPage('shop');
  const sr = document.getElementById('shopSearchResults');
  if (!sr) return;

  // Show loading state
  sr.style.display = 'block';
  sr.innerHTML = `<div style="padding:28px 40px;text-align:center;color:var(--tl);">🔍 Searching...</div>`;

  try {
    const res = await fetch(`${API}/produce/?search=${encodeURIComponent(q)}`);
    const results = await res.json();

    let html = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;">
      <h2 style="font-family:'Syne',sans-serif;font-size:1.4rem;color:var(--gd);font-weight:900;">Results for "${q}"</h2>
      <span style="color:var(--tl);font-size:0.88rem;">${results.length} item${results.length !== 1 ? 's' : ''} found</span>
    </div>`;

    if (results.length === 0) {
      html += `<div style="text-align:center;padding:40px;">
        <div style="font-size:3rem;margin-bottom:12px;">🔍</div>
        <h3 style="font-family:'Syne',sans-serif;color:var(--gd);">No results</h3>
        <p style="color:var(--tl);">Try: tomatoes, maize, spinach or a farmer name</p>
      </div>`;
    } else {
      html += `<div class="products-grid">` + results.map(item => `
        <div class="p-card" data-cat="${item.category_name}">
          <div class="p-img" style="background:#e8f5e9;">
            <img src="${item.image || 'images/placeholder.jpeg'}"
                 alt="${item.name}" loading="lazy"
                 style="width:100%;height:100%;object-fit:contain;padding:10px;">
            ${item.is_own_farm ? '<span class="p-own">Our Farm</span>' : '<span class="p-out">Sourced</span>'}
          </div>
          <div class="p-info">
            <h4>${item.name}</h4>
            <div class="p-farmer">👨‍🌾 ${item.farmer_detail?.farm_name || 'MbogaXpress Farm'}</div>
            <div class="p-foot">
              <span class="p-price">KSh ${item.price}/${item.unit}</span>
              <button class="add-b" onclick="addToCart(${item.id}, '${item.name}', ${item.price})">Add +</button>
            </div>
          </div>
        </div>`).join('') + `</div>`;
    }

    sr.innerHTML = `<div style="padding:28px 40px;">${html}</div>`;

  } catch (err) {
    sr.innerHTML = `<div style="padding:28px 40px;text-align:center;color:var(--tl);">
      ⚠️ Search failed. Please check your connection.
    </div>`;
  }
}
function doFarmerSearch() {
  const q = (document.getElementById('farmerSearch')?.value || '').trim().toLowerCase();
  doFarmerSearchWith(q);
}

function doFarmerSearchWith(q) {
  const results = farmersList.filter(f =>
    f.name.toLowerCase().includes(q) ||
    f.loc.toLowerCase().includes(q) ||
    f.crops.toLowerCase().includes(q)
  );
  let html = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;">
    <h2 style="font-family:'Syne',sans-serif;font-size:1.4rem;color:var(--gd);font-weight:900;">Farmers matching "${q}"</h2>
    <span style="color:var(--tl);font-size:0.88rem;">${results.length} farmer${results.length !== 1 ? 's' : ''}</span>
  </div>`;
  if (results.length === 0) {
    html += `<div style="text-align:center;padding:40px;"><div style="font-size:3rem;margin-bottom:12px;">👨‍🌾</div><h3 style="font-family:'Syne',sans-serif;color:var(--gd);">No farmers found</h3><p style="color:var(--tl);">Try county, name or produce type</p></div>`;
  } else {
    html += `<div class="farmers-grid">` + results.map(f => `
      <div class="f-card" onclick="showFarmerProfile('${f.key}')">
        <div class="f-cover" style="background:linear-gradient(135deg,var(--gl),var(--gm));">🌾
          <div class="f-avatar">👨‍🌾</div>
          <div class="f-verified">✅ Verified</div>
        </div>
        <div class="f-body">
          <div class="f-name">${f.name}</div>
          <div class="f-loc">📍 ${f.loc}</div>
          <div class="f-crops">${f.crops.split(',').map(c => `<span class="f-crop">${c.trim()}</span>`).join('')}</div>
        </div>
      </div>`).join('') + `</div>`;
  }
  showPage('farmers');
  const sr = document.getElementById('farmerSearchResults');
  if (sr) { sr.innerHTML = `<div style="padding:28px 40px;">${html}</div>`; sr.style.display = 'block'; }
}

// ── FILTERS ──
function filterCat(btn, cat) {
  activeCategory = cat;
  if (btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  // If location products loaded, re-render with filter
  if (locationProducts.length) {
    renderShop(locationProducts);
  } else {
    // Fallback for old static cards
    document.querySelectorAll('#homeAllGrid .p-card').forEach(c => {
      c.style.display = (cat === 'all' || c.dataset.cat === cat) ? 'block' : 'none';
    });
  }
}

function shopFilter(btn, cat) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const sr = document.getElementById('shopSearchResults');
  if (sr) sr.style.display = 'none';
  document.querySelectorAll('#shopMyGrid .p-card, #shopAllGrid .p-card').forEach(c => {
    if (cat === 'all') c.style.display = 'block';
    else if (cat === 'own') c.style.display = c.querySelector('.p-own') ? 'block' : 'none';
    else c.style.display = c.dataset.cat?.includes(cat) ? 'block' : 'none';
  });
}

function farmerFilter(btn, cat) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ── TRANSPORT ──
function switchTransport(t) {
  document.getElementById('panel-boda').style.display = t === 'boda' ? 'block' : 'none';
  document.getElementById('panel-truck').style.display = t === 'truck' ? 'block' : 'none';
  document.getElementById('ttab-boda').classList.toggle('active', t === 'boda');
  document.getElementById('ttab-truck').classList.toggle('active', t === 'truck');
}

function assignRider(name, type) {
  const icon = type === 'truck' ? '🚛' : '🏍️';
  const action = type === 'truck' ? 'booked' : 'assigned';
  showToast(`${icon} ${name} ${action}! Confirmation via SMS shortly.`);
}

// ── CART ──
function addToCart(productId, name, price) {
  // Called from old static cards (farmers page) with name+price
  // Called from new location cards with just productId
  if (typeof productId === 'number' && locationProducts.length) {
    // New location-aware path
    const product = locationProducts.find(p => p.id === productId);
    if (!product) return;

    const qtyEl = document.getElementById(`qty-${productId}`);
    const qty   = qtyEl ? parseInt(qtyEl.textContent) : 1;
    if (qty === 0) return showToast("⚠️ Set a quantity first");

    const usePickup = !!currentPickupId;
    const unitPrice = usePickup ? product.pickup_price : product.delivery_price;

    const existing = cartItems.find(i => i.id === productId);
    if (existing) { existing.qty += qty; }
    else { cartItems.push({ ...product, qty, price: unitPrice, isPickup: usePickup }); }

    if (qtyEl) qtyEl.textContent = "0";
    updateCart();
    showToast(`✅ ${product.name} added — ${usePickup ? "pickup 📍" : "delivery 🏍️"}`);

  } else {
    // Old static path — from farmer profile cards
    const existing = cartItems.find(i => i.name === name);
    if (existing) { existing.qty++; }
    else { cartItems.push({ id: name, name, price, qty: 1, emoji: '🥬', isPickup: false }); }
    updateCart();
    showToast(`🛒 ${name} added · KSh ${price}`);
  }
}



function openCart() {
  document.getElementById('cartModal').classList.add('open');
  renderCart();
}

function closeCart() {
  document.getElementById('cartModal').classList.remove('open');
}

function updateCartBadge() { updateCart(); } // keep old calls working

function updateCart() {
  const badge    = document.getElementById("cartBadge");
  const itemsEl  = document.getElementById("cartItems");
  const footerEl = document.getElementById("cartFooter");
  const emptyEl  = document.getElementById("cartEmpty");
  const totalEl  = document.getElementById("cartTotalDisplay");

  const totalItems = cartItems.reduce((s, i) => s + i.qty, 0);
  if (badge) badge.textContent = totalItems;

  cartTotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);

  if (!itemsEl) return;

  if (!cartItems.length) {
    itemsEl.innerHTML = "";
    if (emptyEl)  emptyEl.style.display  = "block";
    if (footerEl) footerEl.style.display = "none";
    return;
  }

  if (emptyEl)  emptyEl.style.display  = "none";
  if (footerEl) footerEl.style.display = "block";
  if (totalEl)  totalEl.textContent    = `KSh ${cartTotal.toLocaleString()}`;

  itemsEl.innerHTML = cartItems.map(i => `
    <div class="cart-item" style="display:flex;justify-content:space-between;
      align-items:center;padding:10px 0;border-bottom:1px solid var(--gl);gap:8px;flex-wrap:wrap;">
      <div>${i.emoji || '🥬'} <strong>${i.name}</strong>
        <span style="font-size:0.75rem;color:var(--tl);">
          ${i.isPickup ? "📍 pickup" : "🏍️ delivery"}
        </span>
      </div>
      <div style="font-size:0.85rem;color:var(--tl);">×${i.qty} @ KSh ${i.price}</div>
      <div style="font-weight:700;">KSh ${(i.price * i.qty).toLocaleString()}</div>
      <button onclick="removeFromCart('${i.id}')"
        style="background:none;border:none;color:#e53935;cursor:pointer;font-size:1.1rem;">✕</button>
    </div>
  `).join("");
}

// Keep renderCart() pointing to updateCart so old calls don't break
function renderCart() { updateCart(); }

function removeFromCart(id) {
  cartItems = cartItems.filter(i => i.id != id);
  updateCart();
}

async function checkout() {
  if (!cartItems.length) return showToast("🛒 Cart is empty");

  const token = localStorage.getItem("access_token");
  if (!token) { openModal("login"); return; }

  const isPickup    = !!currentPickupId;
  const deliveryFee = isPickup ? 0 : (locationProducts[0]?.delivery_fee || 0);
  const grandTotal  = cartTotal + deliveryFee;
  const townLabel   = currentTown.replace("_", " ").toUpperCase();

  const deliveryMethod = document.querySelector('input[name="delivery"]:checked')?.value || 'boda';

  const payload = {
    items:           cartItems.map(i => ({ id: i.id, price: i.price, qty: i.qty })),
    delivery_method: deliveryMethod,
    town:            currentTown,
    pickup_id:       currentPickupId || null,
  };

  try {
   const res  = await fetch(`http://127.0.0.1:8000/api/orders/`, { method: "POST", headers: HEADERS(), body: JSON.stringify(payload) });
        const data = await res.json();

    if (data.success) {
      showToast(`✅ Order #${data.order_id} placed! KSh ${grandTotal.toLocaleString()}`);
      cartItems = []; updateCart(); closeCart();
      showOrderConfirmation(data);
    } else {
      showToast(`❌ ${data.error || 'Order failed'}`);
    }
  } catch (err) {
    showToast("❌ Checkout failed. Try again.");
  }
}

// ── AUTH ──
function openModal(type) {
  document.getElementById('authModal').classList.add('open');
  if (type === 'register') showReg(); else showLog();
}

function closeModal() {
  document.getElementById('authModal').classList.remove('open');
}

function showLog() {
  document.getElementById('loginF').style.display = 'block';
  document.getElementById('regF').style.display = 'none';
  document.getElementById('mTitle').textContent = 'Welcome Back';
  document.getElementById('mSub').textContent = 'Login to order produce or manage your farm.';
}

function showReg() {
  document.getElementById('loginF').style.display = 'none';
  document.getElementById('regF').style.display = 'block';
  document.getElementById('mTitle').textContent = 'Create Account';
  document.getElementById('mSub').textContent = 'Join as a buyer, farmer, boda rider or truck driver.';
}

function switchRole(r) {
  document.querySelectorAll('.m-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('mt-' + r)?.classList.add('active');
}
// ── CSRF helper (Django requires this for POST) ─────────
function getCookie(name) {
  const cookies = document.cookie.split(';');
  for (let c of cookies) {
    c = c.trim();
    if (c.startsWith(name + '=')) return decodeURIComponent(c.slice(name.length + 1));
  }
  return null;
}

const HEADERS = () => ({
  'Content-Type': 'application/json',
  'X-CSRFToken':  getCookie('csrftoken'),
});

// ── Current logged-in user state ────────────────────────
let currentUser = null;

// ── Check login state on page load ──────────────────────
async function initAuth() {
  try {
    const res  = await fetch(`${API}/current/`);
    const data = await res.json();

    if (data.logged_in) {
      currentUser = data.user;
      onLoginSuccess(data.user, false); // false = silent (no toast)
    }
  } catch (e) {
    console.warn('Auth check failed:', e);
  }
}

// ── Register ─────────────────────────────────────────────
async function regUser() {
  const payload = {
    full_name:  document.getElementById('regName')?.value?.trim(),
    phone:      document.getElementById('regPhone')?.value?.trim(),
    email:      document.getElementById('regEmail')?.value?.trim(),
    town:       document.getElementById('regTown')?.value,
    password1:  document.getElementById('regPass1')?.value,
    password2:  document.getElementById('regPass2')?.value,
  };

  // Basic client-side check
  if (!payload.town) return showToast('⚠️ Please select your town');
  if (payload.password1 !== payload.password2) return showToast('⚠️ Passwords do not match');

  try {
    const res  = await fetch(`${API}/register/session/`, { method: 'POST', headers: HEADERS(), body: JSON.stringify(payload) });
    const data = await res.json();

    if (data.success) {
      currentUser = data.user;
      onLoginSuccess(data.user, true);
      closeModal();
    } else {
      // Show first error from Django
      const firstError = Object.values(data.errors || {})[0] || data.error || 'Registration failed';
      showToast(`❌ ${firstError}`);
    }
  } catch (e) {
    showToast('❌ Network error. Try again.');
  }
}

// ── Login ────────────────────────────────────────────────
async function loginUser() {
  const payload = {
    email:    document.getElementById('loginEmail')?.value?.trim(),
    password: document.getElementById('loginPass')?.value,
  };

  try {
   const res  = await fetch(`${API}/login/session/`, { method: 'POST', headers: HEADERS(), body: JSON.stringify(payload) });
    const data = await res.json();

    if (data.success) {
      currentUser = data.user;
      onLoginSuccess(data.user, true);
      closeModal();
    } else {
      showToast(`❌ ${data.error || 'Login failed'}`);
    }
  } catch (e) {
    showToast('❌ Network error. Try again.');
  }
}

// ── Logout ───────────────────────────────────────────────
async function logoutUser() {
 await fetch(`${API}/logout/`, { method: 'POST', headers: HEADERS() });
  showToast('👋 Logged out');
  // Reset to default zone prices
  await fetchPrices('westlands', '');
  updateNavForLogout();
}

// ── After login or register succeeds ────────────────────
async function onLoginSuccess(user, showWelcome) {
  if (showWelcome) {
    showToast(`👋 Welcome, ${user.name.split(' ')[0]}! Prices set for ${formatTown(user.town)}`);
  }

  // Auto-load this user's town prices immediately
  const townSel = document.getElementById('townSelect');
  if (townSel) townSel.value = user.town;

  await fetchPrices(user.town, '');
  updateNavForUser(user);
}

// ── Update nav icon to show user is logged in ───────────
function updateNavForUser(user) {
  const icon = document.querySelector('.nav-icon[onclick*="login"]');
  if (icon) {
    icon.textContent = '👤';
    icon.title       = `${user.name} · ${formatTown(user.town)}`;
    icon.onclick     = () => showUserMenu(user);
  }
}

function updateNavForLogout() {
  const icon = document.querySelector('.nav-icon[title*="·"]');
  if (icon) {
    icon.title   = 'Profile';
    icon.onclick = () => openModal('login');
  }
}

// ── Simple user dropdown after login ────────────────────
function showUserMenu(user) {
  const existing = document.getElementById('userMenu');
  if (existing) { existing.remove(); return; }

  const menu = document.createElement('div');
  menu.id = 'userMenu';
  menu.style.cssText = `
    position:fixed; top:70px; right:20px; z-index:9999;
    background:var(--card,#fff); border-radius:16px;
    box-shadow:0 8px 32px rgba(0,0,0,0.15);
    padding:20px; min-width:220px;
    font-family:inherit;
  `;
  menu.innerHTML = `
    <div style="font-weight:700;font-size:1rem;margin-bottom:4px;">👤 ${user.name}</div>
    <div style="font-size:0.8rem;color:#666;margin-bottom:4px;">${user.email}</div>
    <div style="font-size:0.8rem;color:#666;margin-bottom:4px;">📞 ${user.phone}</div>
    

<div style="margin-bottom:12px;">
    <label style="font-size:0.78rem;color:#666;font-weight:600;">CHANGE YOUR TOWN</label>
    <select id="menuTownSelect" style="width:100%;margin-top:6px;padding:8px;
      border-radius:8px;border:1px solid #eee;font-family:inherit;">
      <option value="">Select new town</option>
      <optgroup label="Zone 1 — Nearest">
        <option value="limuru">Limuru</option>
        <option value="wangige">Wangige</option>
      </optgroup>
      <optgroup label="Zone 2 — Mid">
        <option value="kiambu">Kiambu</option>
        <option value="kangemi">Kangemi</option>
        <option value="kikuyu">Kikuyu</option>
        <option value="ruaka">Ruaka</option>
      </optgroup>
      <optgroup label="Zone 3 — Farthest">
        <option value="nairobi_cbd">Nairobi CBD</option>
        <option value="parklands">Parklands</option>
        <option value="westlands">Westlands</option>
        <option value="thendegwa">Thendegwa</option>
      </optgroup>
    </select>
    <button onclick="updateUserTown()" style="width:100%;margin-top:6px;padding:8px;
      background:#e8f5e9;color:#2e7d32;border:none;border-radius:8px;
      font-weight:700;cursor:pointer;">
      📍 Update My Town
    </button>
  </div>

  <button onclick="loadOrderHistory();document.getElementById('userMenu').remove();"
    style="width:100%;padding:10px;border:none;border-radius:10px;margin-bottom:8px;
           background:#e8f5e9;color:#2e7d32;font-weight:700;cursor:pointer;">
    <div style="font-size:0.82rem;font-weight:600;color:#2e7d32;margin-bottom:16px;">
      📍 ${formatTown(user.town)} · ${zoneLabel(user.zone)}
    </div>
    <hr style="border:none;border-top:1px solid #eee;margin-bottom:12px;">        
    📋 My Orders
  </button>
  <button onclick="logoutUser();document.getElementById('userMenu').remove();"
    style="width:100%;padding:10px;border:none;border-radius:10px;
           background:#ffebee;color:#c62828;font-weight:700;cursor:pointer;">
    🚪 Logout
  </button>
`;
    
  document.body.appendChild(menu);

  // Close on outside click
  setTimeout(() => {
    document.addEventListener('click', function handler(e) {
      if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', handler); }
    });
  }, 100);
}

// ── Helpers ──────────────────────────────────────────────
function formatTown(town) {
  if (!town) return '';
  return town.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function zoneLabel(zone) {
  return { zone1: 'Zone 1 · Nearest', zone2: 'Zone 2 · Mid', zone3: 'Zone 3 · Farthest' }[zone] || zone;
}





// Helper — adds Authorization header to every protected request
function authHeaders() {
  const token = localStorage.getItem("access_token");
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`,
  };
}


// ── DELIVERY ──/ LOCATION
// ── DELIVERY / LOCATION ─────────────────────────────────
async function setLoc() {
  const town     = document.getElementById("townSelect")?.value || currentTown;
  const pickupId = document.getElementById("pickupSelect")?.value || "";
  await fetchPrices(town, pickupId);
}

async function fetchPrices(town, pickupId) {
  if (!town) return;
  currentTown     = town;
  currentPickupId = pickupId;

  let url = `${PRICES_API}/prices/?town=${town}`;
  if (pickupId) url += `&pickup_id=${pickupId}`;

  try {
    const res  = await fetch(url);
    const data = await res.json();

    locationProducts = data.products;
    availablePickups = data.pickup_points;

    renderShop(locationProducts);
    renderPickupSelector(availablePickups, pickupId);
    updateDeliveryBadge(data);

  } catch (err) {
    showToast("❌ Could not load prices. Check connection.");
    console.error(err);
  }
}

function updateDeliveryBadge(data) {
  let badge = document.getElementById("zoneBadge");
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "zoneBadge";
    badge.style.cssText = `
      display:inline-block; margin-top:8px; padding:6px 14px;
      background:var(--gl); border-radius:20px;
      font-size:0.8rem; font-weight:600; color:var(--gd);
    `;
    document.querySelector(".delivery-bar")?.appendChild(badge);
  }
  const zl = ZONE_LABELS[data.zone] || data.zone;
  badge.textContent = `📍 ${data.town?.toUpperCase()} · ${zl} · Delivery: KSh ${data.delivery_fee}`;
}

function renderPickupSelector(pickups, selectedId) {
  const sel = document.getElementById("pickupSelect");
  if (!sel) return;
  if (!pickups.length) { sel.style.display = "none"; return; }
  sel.style.display = "block";
  sel.innerHTML =
    `<option value="">🏍️ Home Delivery</option>` +
    pickups.map(p =>
      `<option value="${p.id}" ${p.id == selectedId ? "selected" : ""}>
        📍 ${p.name} · save ${p.discount_percent}%
       </option>`
    ).join("");
}

async function initPrices() {
  const metaTown = document.querySelector('meta[name="user-town"]')?.content || "";
  const town = metaTown || "westlands";
  const sel = document.getElementById("townSelect");
  if (sel && town) sel.value = town;
  await fetchPrices(town, "");
}

// ── SCROLL HELPERS ──
function scrollToFarmerDash() {
  showPage('home');
  setTimeout(() => document.getElementById('farmer-dash')?.scrollIntoView({ behavior: 'smooth' }), 100);
}

// ── TOAST ──
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.style.transform = 'translateY(0)';
  t.style.opacity = '1';
  clearTimeout(window._tt);
  window._tt = setTimeout(() => {
    t.style.transform = 'translateY(80px)';
    t.style.opacity = '0';
  }, 3400);
}// ── INIT ──
// ── INIT ──
loadProduce();

document.addEventListener("DOMContentLoaded", async () => {
  await initAuth();       // check if already logged in → loads their town prices
  if (!currentUser) {
    await initPrices();   // not logged in → load default prices
  }
});
async function updateUserTown() {
  const newTown = document.getElementById('menuTownSelect')?.value;
  if (!newTown) return showToast('⚠️ Please select a town first');

  const token = localStorage.getItem('access_token');
  if (!token) return openModal('login');

  try {
    const res  = await fetch(`${API}/update-town/`, {
      method:  'PATCH',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ town: newTown }),
    });
    const data = await res.json();

    if (data.success) {
      currentUser.town = data.town;
      currentUser.zone = data.zone;
      document.getElementById('userMenu')?.remove();
      showToast(`📍 Town updated to ${formatTown(data.town)} — prices refreshed`);
      await fetchPrices(data.town, '');
    } else {
      showToast(`❌ ${data.error}`);
    }
  } catch (e) {
    showToast('❌ Could not update town. Try again.');
  }
}
