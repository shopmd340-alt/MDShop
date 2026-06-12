/* ═══════════════════════════════════════════════════════════════
   MDShop Storefront v4.0 — Unified Firebase & Variant Support
   ═══════════════════════════════════════════════════════════════ */

const firebaseConfig = {
  apiKey: "AIzaSyD3_kOnZJP6tzVKXjy-4L3ZRshJn1Vt8Do",
  authDomain: "mdshop-6c80f.firebaseapp.com",
  databaseURL: "https://mdshop-6c80f-default-rtdb.firebaseio.com",
  projectId: "mdshop-6c80f",
  storageBucket: "mdshop-6c80f.firebasestorage.app",
  messagingSenderId: "569350847527",
  appId: "1:569350847527:web:78151796e7d7b340ede202"
};

const app = firebase.initializeApp(firebaseConfig);
const db = firebase.database();

/* ── App State ──────────────────────────────────────────────── */
let state = {
  products: [],
  categories: [],
  cart: JSON.parse(localStorage.getItem('md_cart') || '[]'),
  favorites: JSON.parse(localStorage.getItem('md_favs') || '[]'),
  currentPage: 'home',
  currentCategory: 'all',
  galleryIdx: 0,
  theme: localStorage.getItem('md_theme') || 'dark',
  lang: localStorage.getItem('md_lang') || 'ar',
  currentSelections: {}   // transient variant config per modal
};

let _slideshowTimer = null;
let _slideshowManual = false;

/* ── i18n ───────────────────────────────────────────────────── */
const i18n = {
  ar: {
    search: 'ابحث عن منتج...', all: 'الكل', featured: 'المميزة',
    view_now: 'عرض التفاصيل', add_cart: 'أضف للسلة', order_now: 'اطلب الآن',
    fav_empty: 'قائمة المفضلة فارغة.', cart_empty: 'عربة المشتريات فارغة.',
    no_products: 'لا توجد منتجات متاحة.', see_all: 'عرض الكل',
    order_title: 'إتمام طلب الشراء', order_sub: 'املأ بياناتك لتأكيد طلبك.',
    name: 'الاسم الكامل', phone: 'رقم الهاتف / واتساب',
    email: 'البريد الإلكتروني', notes: 'ملاحظات (اختياري)',
    submit_order: 'تأكيد الطلب', payment_methods: 'طريقة الدفع',
    total: 'الإجمالي', copy_link: 'نسخ الرابط', link_copied: 'تم نسخ الرابط!',
    order_success_title: 'تم استلام طلبك!', 
    order_success_msg: 'سنتواصل معك قريبا عبر واتساب او على بريدك الالكتروني.',
    fav_added: 'تمت الإضافة للمفضلة', fav_removed: 'تمت الإزالة من المفضلة',
    cart_added: 'تمت الإضافة للسلة', remove: 'حذف', close: 'إغلاق',
    hero_title: 'أقوى المنتجات الرقمية الحصرية',
    hero_sub: 'اكتشف حزم هندسة الأوامر، الكتب الإلكترونية والحلول البرمجية المميزة.',
    home: 'الرئيسية', categories: 'التصنيفات', favorites: 'المفضلة',
    cart: 'السلة', settings: 'الإعدادات',
    color: 'اللون', clothing_size: 'مقاس الملابس', shoe_size: 'مقاس الحذاء',
    weight: 'الوزن', volume: 'الحجم / السعة', free_shipping: 'شحن مجاني'
  },
  en: {
    search: 'Search products...', all: 'All', featured: 'Featured',
    view_now: 'View Details', add_cart: 'Add to Cart', order_now: 'Order Now',
    fav_empty: 'No favorites yet.', cart_empty: 'Your cart is empty.',
    no_products: 'No products available.', see_all: 'See all',
    order_title: 'Complete Your Order', order_sub: 'Fill your details to confirm.',
    name: 'Full Name', phone: 'Phone / WhatsApp',
    email: 'Email Address', notes: 'Notes (optional)',
    submit_order: 'Confirm Order', payment_methods: 'Payment Method',
    total: 'Total', copy_link: 'Copy Link', link_copied: 'Link copied!',
    order_success_title: 'Order Received!',
    order_success_msg: "We'll contact you soon to confirm.",
    fav_added: 'Added to favorites', fav_removed: 'Removed from favorites',
    cart_added: 'Added to cart', remove: 'Remove', close: 'Close',
    hero_title: 'Exclusive Digital Products',
    hero_sub: 'Discover AI prompts, e-books and premium digital solutions.',
    home: 'Home', categories: 'Categories', favorites: 'Favorites',
    cart: 'Cart', settings: 'Settings',
    color: 'Color', clothing_size: 'Clothing Size', shoe_size: 'Shoe Size',
    weight: 'Weight', volume: 'Volume', free_shipping: 'Free Shipping'
  },
  fr: {
    search: 'Rechercher...', all: 'Tout', featured: 'Vedettes',
    view_now: 'Voir', add_cart: 'Ajouter', order_now: 'Commander',
    fav_empty: 'Aucun favori.', cart_empty: 'Votre panier est vide.',
    no_products: 'Aucun produit.', see_all: 'Voir tout',
    order_title: 'Finaliser la commande', order_sub: 'Remplissez vos informations.',
    name: 'Nom complet', phone: 'Téléphone / WhatsApp',
    email: 'Email', notes: 'Notes (optionnel)',
    submit_order: 'Confirmer', payment_methods: 'Mode de paiement',
    total: 'Total', copy_link: 'Copier', link_copied: 'Lien copié!',
    order_success_title: 'Commande reçue!',
    order_success_msg: 'Nous vous contacterons bientôt.',
    fav_added: 'Ajouté aux favoris', fav_removed: 'Retiré des favoris',
    cart_added: 'Ajouté au panier', remove: 'Supprimer', close: 'Fermer',
    hero_title: 'Produits Numériques Exclusifs',
    hero_sub: 'Découvrez les prompts IA, livres PDF et solutions digitales.',
    home: 'Accueil', categories: 'Catégories', favorites: 'Favoris',
    cart: 'Panier', settings: 'Paramètres',
    color: 'Couleur', clothing_size: 'Taille Vêtement', shoe_size: 'Pointure',
    weight: 'Poids', volume: 'Volume', free_shipping: 'Livraison Gratuite'
  }
};

const t = (key) => (i18n[state.lang] || i18n.ar)[key] || key;

const wilayasData = {
  "01 - أدرار": ["أدرار", "رقان", "أولف", "فنوغيل", "زاوية كنتة"],
  "02 - الشلف": ["الشلف", "تنس", "أولاد فارس", "بوقادير", "أبو الحسن"],
  "03 - الأغواط": ["الأغواط", "أفلو", "حاسي الرمل", "عين ماضي", "سيدي مخلوف"],
  "04 - أم البواقي": ["أم البواقي", "عين البيضاء", "عين مليلة", "عين فكرون", "مسكيانة"],
  "05 - باتنة": ["باتنة", "أريس", "بريكة", "مروانة", "عين التوتة"],
  "06 - بجاية": ["بجاية", "أقبو", "أميزور", "خراطة", "سيدي عيش"],
  "07 - بسكرة": ["بسكرة", "أولاد جلال", "طولقة", "سيدي عقبة", "زريبة الوادي"],
  "08 - بشار": ["بشار", "القنادسة", "تاغيت", "العبادلة", "بني ونيف"],
  "09 - البليدة": ["البليدة", "بوفاريك", "العفرون", "أولاد يعيش", "مفتاح"],
  "10 - البويرة": ["البويرة", "الأخضرية", "سور الغزلان", "عين بسام", "مشد الله"],
  "11 - تمنراست": ["تمنراست", "عين صالح", "عين قزام", "أبلسة"],
  "12 - تبسة": ["تبسة", "الشريعة", "بئر العاتر", "الونزة", "العقلة"],
  "13 - تلمسان": ["تلمسان", "مغنية", "سبدو", "أولاد ميمون", "الغزوات"],
  "14 - تيارت": ["تيارت", "فرندة", "السوقر", "قصر الشلالة", "مهدية"],
  "15 - تيزي وزو": ["تيزي وزو", "عزازقة", "ذراع الميزان", "واضية", "الأربعاء نات إيراثن"],
  "16 - الجزائر": ["الجزائر الوسطى", "باب الوادي", "الحراش", "الدار البيضاء", "دالي إبراهيم", "الشراقة", "الرويبة", "بئر مراد رايس", "حسين داي"],
  "17 - الجلفة": ["الجلفة", "حاسي بحبح", "مسعد", "عين وسارة", "الشارف"],
  "18 - جيجل": ["جيجل", "جيملة", "الطاهير", "الميلية", "العوانة"],
  "19 - سطيف": ["سطيف", "العلمة", "عين ولمان", "عين الكبيرة", "بوقاعة"],
  "20 - سعيدة": ["سعيدة", "الحساسنة", "أولاد خالد", "يوب", "سيدي بوبكر"],
  "21 - سكيكدة": ["سكيكدة", "الحروش", "عزابة", "القلو", "تمالوس"],
  "22 - سيدي بلعباس": ["سيدي بلعباس", "تلاغ", "سفيزف", "ابن باديس", "سيدي علي بن يوب"],
  "23 - عنابة": ["عنابة", "البوني", "الحجار", "سيدي عمار", "برحال"],
  "24 - قالمة": ["قالمة", "وادي الزناتي", "بوشقوف", "هليوبوليس", "حمام دباغ"],
  "25 - قسنطينة": ["قسنطينة", "الخروب", "حامة بوزيان", "ديدوش مراد", "زيغود يوسف"],
  "26 - المدية": ["المدية", "البرواقية", "قصر البخاري", "بني سليمان", "تابلاط"],
  "27 - مستغانم": ["مستغانم", "عين تادلس", "سيدي علي", "ماسرة", "بوقيرات"],
  "28 - المسيلة": ["المسيلة", "بوسعادة", "سيدي عيسى", "مقدة", "أولاد دراج"],
  "29 - معسكر": ["معسكر", "سيق", "المحمدية", "تيغنيف", "غريس"],
  "30 - ورقلة": ["ورقلة", "تقرت", "حاسي مسعود", "الرويسات", "تماسين"],
  "31 - وهران": ["وهران", "السانية", "أرزيو", "بطيوة", "عين الترك", "بير الجير"],
  "32 - البيض": ["البيض", "بوقطب", "الأبيض سيدي الشيخ", "رقاصة"],
  "33 - إليزي": ["إليزي", "جانت", "إن أميناس"],
  "34 - برج بوعريريج": ["برج بوعريريج", "رأس الوادي", "مجانة", "المنصورة", "بئر قصد علي"],
  "35 - بومرداس": ["بومرداس", "بودواو", "دلس", "خميس الخشنة", "الثنية"],
  "36 - الطارف": ["الطارف", "القالة", "الذرعان", "البسباس", "بوحجار"],
  "37 - تندوف": ["تندوف", "أم العسل"],
  "38 - تيسمسيلت": ["تيسمسيلت", "ثنية الحد", "لرجام", "عماري"],
  "39 - الوادي": ["الوادي", "قمار", "جامعة", "المغير", "الرباح"],
  "40 - خنشلة": ["خنشلة", "ششار", "قايس", "أولاد رشاش", "الحامة"],
  "41 - سوق أهراس": ["سوق أهراس", "سدراتة", "مداوروش", "المشروحة", "تاورة"],
  "42 - تيبازة": ["تيبازة", "شرشال", "القليعة", "حجوط", "بوسماعيل"],
  "43 - ميلة": ["ميلة", "شلغوم العيد", "تاجنانت", "فرجيوة", "القرارم قوقة"],
  "44 - عين الدفلى": ["عين الدفلى", "خميس مليانة", "مليانة", "العطاف", "العبادية"],
  "45 - النعامة": ["النعامة", "مشرية", "عين الصفراء", "عسلة"],
  "46 - عين تيموشنت": ["عين تيموشنت", "حمام بوحجر", "بني صاف", "العامرية", "المالح"],
  "47 - غرداية": ["غرداية", "القرارة", "متليلي", "بني يزقن", "ضاية بن ضحوة"],
  "48 - غليزان": ["غليزان", "وادي ارهيو", "مازونة", "عمي موسى", "يلل"],
  "49 - تيميمون": ["تيميمون", "أوقروت", "شروين"],
  "50 - برج باجي مختار": ["برج باجي مختار", "تيمياوين"],
  "51 - أولاد جلال": ["أولاد جلال", "الشعيبة", "سيدي خالد"],
  "52 - بني عباس": ["بني عباس", "كرزاز", "الواتة"],
  "53 - عين صالح": ["عين صالح", "إن غار", "فقارة الزوى"],
  "54 - عين قزام": ["عين قزام", "تين زواتين"],
  "55 - تقرت": ["تقرت", "تماسين", "المنقر", "الطيبات"],
  "56 - جانت": ["جانت", "برج الحواس"],
  "57 - المغير": ["المغير", "جامعة", "أم الطيور"],
  "58 - المنيعة": ["المنيعة", "حاسي الفحل"]
};

/* ── Theme & Lang ───────────────────────────────────────────── */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('md_theme', theme);
  const icon = document.getElementById('theme-icon');
  if (icon) icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  const toggle = document.getElementById('theme-toggle-setting');
  if (toggle) toggle.checked = theme === 'dark';
}

function applyLang(lang) {
  state.lang = lang;
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  localStorage.setItem('md_lang', lang);
  renderAll();
}

/* ── Firebase Listeners ─────────────────────────────────────── */
function listenData() {
  db.ref('products').on('value', snap => {
    state.products = [];
    if (snap.exists()) {
      const data = snap.val();
      for (let id in data) {
        if (data[id]) {
          state.products.push({ id, ...data[id] });
        }
      }
    }
    renderProductGrid();
    renderFavPage();
    handleDeepLink();
  });

  db.ref('categories').on('value', snap => {
    state.categories = [];
    if (snap.exists()) {
      const data = snap.val();
      for (let id in data) {
        if (data[id]) {
          state.categories.push({ id, ...data[id] });
        }
      }
    }
    updateCatPills();
    renderCatPage();
  });
}

/* ── Render Functions ───────────────────────────────────────── */
function renderAll() {
  const si = document.getElementById('search-input');
  if (si) si.placeholder = t('search');

  const h1 = document.getElementById('hero-title');
  const p = document.getElementById('hero-sub');
  if (h1) h1.textContent = t('hero_title');
  if (p) p.textContent = t('hero_sub');

  const navLabels = ['home', 'categories', 'favorites', 'cart', 'settings'];
  navLabels.forEach(page => {
    const el = document.querySelector(`.nav-item[data-page="${page}"] .nav-label`);
    if (el) el.textContent = t(page);
  });

  renderProductGrid();
  updateCatPills();
  renderCatPage();
  renderFavPage();
  renderCartBadge();
}

function updateCatPills() {
  const wrap = document.getElementById('cat-pills');
  if (!wrap) return;
  const cats = getUniqueCats();
  let html = `<button class="cat-pill ${state.currentCategory === 'all' ? 'active' : ''}" data-cat="all">${t('all')}</button>`;
  cats.forEach(c => {
    html += `<button class="cat-pill ${state.currentCategory === c ? 'active' : ''}" data-cat="${c}">${c}</button>`;
  });
  wrap.innerHTML = html;
  wrap.querySelectorAll('.cat-pill').forEach(btn => {
    btn.onclick = () => {
      state.currentCategory = btn.dataset.cat;
      updateCatPills();
      renderProductGrid();
    };
  });
}

function getUniqueCats() {
  const names = state.categories.map(c => c.name);
  const fromProds = [...new Set(state.products.map(p => p.category).filter(Boolean))];
  return [...new Set([...names, ...fromProds])];
}

/* ── Product Grid ───────────────────────────────────────────── */
function renderProductGrid(query = '') {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  let prods = [...state.products];
  if (state.currentCategory !== 'all') prods = prods.filter(p => p.category === state.currentCategory);
  if (query) prods = prods.filter(p => (p.title || '').toLowerCase().includes(query.toLowerCase()));

  if (!prods.length) {
    grid.innerHTML = `<div class="no-products"><i class="fas fa-box-open"></i><p>${t('no_products')}</p></div>`;
    return;
  }

  grid.innerHTML = prods.map(p => productCardHTML(p)).join('');
  grid.querySelectorAll('.product-card').forEach(card => {
    const pid = card.dataset.id;
    card.onclick = () => openProductModal(pid);
    const heart = card.querySelector('.card-heart');
    if (heart) heart.onclick = e => { e.stopPropagation(); toggleFav(pid, heart); };
  });
}

function productCardHTML(p) {
  const isFav = state.favorites.includes(p.id);
  const discPct = p.originalPrice && p.price && p.originalPrice > p.price 
    ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;

  let img = p.coverImage || (p.gallery && p.gallery[0]) || (p.media && p.media[0]) || p.image 
    || 'https://placehold.co/400x300/1a1a2e/f97316?text=MDShop';

  const freeShipBadge = p.freeShipping 
    ? `<span class="free-shipping-badge"><i class="fas fa-truck-fast"></i> ${t('free_shipping')}</span>` 
    : '';

  return `
    <div class="product-card" data-id="${p.id}">
      <div class="card-img-wrap">
        <img src="${img}" alt="${p.title || ''}" loading="lazy" 
          onerror="this.src='https://placehold.co/400x300/1a1a2e/f97316?text=MDShop'">
        <button class="card-heart ${isFav ? 'active' : ''}">
          <i class="fa${isFav ? 's' : 'r'} fa-heart"></i>
        </button>
        ${p.category ? `<span class="card-cat-badge">${p.category}</span>` : ''}
        ${freeShipBadge}
      </div>
      <div class="card-body">
        <div class="card-title">${p.title || ''}</div>
        <div class="card-price-row">
          <span class="price-new">${formatPrice(p.price)}</span>
          ${p.originalPrice && p.originalPrice > p.price ? `<span class="price-old">${formatPrice(p.originalPrice)}</span>` : ''}
          ${discPct > 0 ? `<span class="price-badge">-${discPct}%</span>` : ''}
        </div>
        <button class="btn-view">${t('view_now')}</button>
      </div>
    </div>`;
}

function formatPrice(val) {
  if (val === undefined || val === null || isNaN(val)) return '0 DA';
  return `${parseFloat(val)} DA`;
}

/* ── Feature Helpers ────────────────────────────────────────── */
function getFeatureArray(p, key) {
  if (!p.features) return [];
  // Handle both singular and plural keys for backward compatibility
  const aliases = {
    colors: ['colors'],
    clothingSizes: ['clothingSizes'],
    shoeSizes: ['shoeSizes'],
    weights: ['weights', 'weight'],
    volumes: ['volumes', 'volume']
  };
  const keys = aliases[key] || [key];
  for (const k of keys) {
    if (Array.isArray(p.features[k]) && p.features[k].length > 0) return p.features[k];
  }
  return [];
}

function hasFeatures(p) {
  return ['colors', 'clothingSizes', 'shoeSizes', 'weights', 'volumes'].some(k => getFeatureArray(p, k).length > 0);
}

function buildFeatureHTML(p) {
  const groups = [];

  const colors = getFeatureArray(p, 'colors');
  if (colors.length) {
    const chips = colors.map((c, i) => {
      const isObj = typeof c === 'object' && c !== null;
      const hex = isObj ? c.hex : c;
      return `<button type="button" class="feature-chip color-chip" data-type="color" data-value="${hex}" onclick="selectFeatureOption(this,'color','${hex}')" title="${hex}"><span class="color-preview-circle" style="background:${hex}"></span></button>`;
    }).join('');
    groups.push(`<div class="feature-group"><div class="feature-label"><i class="fas fa-palette"></i> ${t('color')}</div><div class="feature-chips">${chips}</div></div>`);
  }

  const clothing = getFeatureArray(p, 'clothingSizes');
  if (clothing.length) {
    const chips = clothing.map((s, i) => 
      `<button type="button" class="feature-chip" data-type="clothingSize" data-value="${s}" onclick="selectFeatureOption(this,'clothingSize','${s}')">${s}</button>`
    ).join('');
    groups.push(`<div class="feature-group"><div class="feature-label"><i class="fas fa-shirt"></i> ${t('clothing_size')}</div><div class="feature-chips">${chips}</div></div>`);
  }

  const shoes = getFeatureArray(p, 'shoeSizes');
  if (shoes.length) {
    const chips = shoes.map((s, i) => 
      `<button type="button" class="feature-chip" data-type="shoeSize" data-value="${s}" onclick="selectFeatureOption(this,'shoeSize','${s}')">${s}</button>`
    ).join('');
    groups.push(`<div class="feature-group"><div class="feature-label"><i class="fas fa-shoe-prints"></i> ${t('shoe_size')}</div><div class="feature-chips">${chips}</div></div>`);
  }

  const weights = getFeatureArray(p, 'weights');
  if (weights.length) {
    const chips = weights.map((w, i) => 
      `<button type="button" class="feature-chip" data-type="weight" data-value="${w}" onclick="selectFeatureOption(this,'weight','${w}')">${w}</button>`
    ).join('');
    groups.push(`<div class="feature-group"><div class="feature-label"><i class="fas fa-weight-scale"></i> ${t('weight')}</div><div class="feature-chips">${chips}</div></div>`);
  }

  const volumes = getFeatureArray(p, 'volumes');
  if (volumes.length) {
    const chips = volumes.map((v, i) => 
      `<button type="button" class="feature-chip" data-type="volume" data-value="${v}" onclick="selectFeatureOption(this,'volume','${v}')">${v}</button>`
    ).join('');
    groups.push(`<div class="feature-group"><div class="feature-label"><i class="fas fa-flask"></i> ${t('volume')}</div><div class="feature-chips">${chips}</div></div>`);
  }

  if (!groups.length) return '';
  return `<div class="pm-features">${groups.join('')}</div>`;
}

/* ── Product Modal ──────────────────────────────────────────── */
function openProductModal(pid) {
  const p = state.products.find(x => x.id === pid);
  if (!p) return;

  // Reset transient selections for this product
  state.currentSelections = {};

  state.galleryIdx = 0;
  stopSlideshow();
  _slideshowManual = false;

  const body = document.getElementById('pm-body');

  // Build media array from admin structure
  const media = [];
  if (p.coverImage) media.push({ type: 'image', url: p.coverImage });
  if (p.gallery && Array.isArray(p.gallery)) p.gallery.forEach(url => media.push({ type: 'image', url }));
  if (p.video) media.push({ type: 'video', url: p.video });
  if (!media.length) media.push({ type: 'image', url: 'https://placehold.co/720x405/1a1a2e/f97316?text=MDShop' });

  const discPct = p.originalPrice && p.price && p.originalPrice > p.price 
    ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
  const hasMultiple = media.length > 1;
  const featuresHTML = buildFeatureHTML(p);
  const freeShipBadge = p.freeShipping 
    ? `<span class="pm-free-shipping"><i class="fas fa-truck-fast"></i> ${t('free_shipping')}</span>` 
    : '';

  body.innerHTML = `
    <!-- Sticky Header -->
    <div id="pm-sticky-header">
      <button class="pm-back-btn" onclick="closeModal('product-modal')">
        <i class="fas ${state.lang === 'ar' ? 'fa-arrow-right' : 'fa-arrow-left'}"></i>
      </button>
      <div class="pm-header-title">${p.title || ''}</div>
      <div class="pm-header-actions">
        <button onclick="copyProductLink('${p.id}')" title="${t('copy_link')}" class="icon-btn" style="width:38px; height:38px;">
          <i class="fas fa-copy"></i>
        </button>
      </div>
    </div>

    <!-- Scrollable Body -->
    <div id="pm-scroll-body">
      <!-- Media Gallery -->
      <div class="pm-gallery" id="pm-gallery">
        ${renderMediaItem(media, 0)}
        ${hasMultiple ? `
          <button class="pm-nav-btn prev" id="pm-prev"><i class="fas fa-chevron-left"></i></button>
          <button class="pm-nav-btn next" id="pm-next"><i class="fas fa-chevron-right"></i></button>
          <div class="pm-dots">${media.map((_, i) => `<div class="pm-dot ${i === 0 ? 'active' : ''}" data-idx="${i}"></div>`).join('')}</div>
          <div class="pm-auto-indicator">● Auto</div>
        ` : ''}
      </div>

      <!-- Content Area -->
      <div class="pm-body">
        <div class="pm-title">${p.title || ''}</div>
        
        <div class="pm-price-row" style="margin-bottom: 20px;">
          <span class="pm-price-new">${formatPrice(p.price)}</span>
          ${p.originalPrice && p.originalPrice > p.price ? `<span class="pm-price-old">${formatPrice(p.originalPrice)}</span>` : ''}
          ${discPct > 0 ? `<span class="pm-discount">-${discPct}%</span>` : ''}
          ${freeShipBadge}
        </div>

        <div class="pm-highlights">
          <div class="pm-highlight-item">
            <i class="fas fa-shield-halved"></i>
            <span class="pm-highlight-val">آمن 100%</span>
            <span class="pm-highlight-label">ضمان الدفع</span>
          </div>
          <div class="pm-highlight-item">
            <i class="fas fa-truck-fast"></i>
            <span class="pm-highlight-val">سريع جداً</span>
            <span class="pm-highlight-label">شحن متوفر</span>
          </div>
          <div class="pm-highlight-item">
            <i class="fas fa-headset"></i>
            <span class="pm-highlight-val">دعم متواصل</span>
            <span class="pm-highlight-label">خدمة العملاء</span>
          </div>
        </div>

        ${p.description ? `
          <div class="pm-desc-section">
            <div class="pm-desc-section-title"><i class="fas fa-align-right"></i> وصف المنتج</div>
            <p>${p.description}</p>
          </div>
        ` : ''}

        ${featuresHTML ? `
          <div class="pm-section-divider">خصائص المنتج</div>
          ${featuresHTML}
        ` : ''}

        <div class="pm-guarantee-row" style="margin-top: 24px;">
          <div class="pm-guarantee-chip"><i class="fas fa-circle-check"></i> الدفع عند الاستلام</div>
          <div class="pm-guarantee-chip"><i class="fas fa-circle-check"></i> معاينة المنتج قبل الدفع</div>
        </div>
      </div>
    </div>

    <!-- Sticky Bottom CTA -->
    <div id="pm-sticky-cta">
      <div class="cta-price-col">
        <span class="cta-price">${formatPrice(p.price)}</span>
        ${p.originalPrice && p.originalPrice > p.price ? `<span class="cta-price-old">${formatPrice(p.originalPrice)}</span>` : ''}
      </div>
      <div class="cta-btns">
        <button class="btn btn-outline" onclick="addToCart('${p.id}')" style="flex:1;"><i class="fas fa-shopping-cart"></i> ${t('add_cart')}</button>
        <button class="btn btn-primary" onclick="openOrderModal('${p.id}')" style="flex:2;"><i class="fas fa-bolt"></i> ${t('order_now')}</button>
      </div>
    </div>
  `;

  window._pmMedia = media;

  if (hasMultiple) {
    document.getElementById('pm-prev').addEventListener('click', () => {
      stopSlideshow(); _slideshowManual = true; updateAutoIndicator(false);
      state.galleryIdx = (state.galleryIdx - 1 + media.length) % media.length;
      renderGalleryFrame(media, state.galleryIdx);
    });
    document.getElementById('pm-next').addEventListener('click', () => {
      stopSlideshow(); _slideshowManual = true; updateAutoIndicator(false);
      state.galleryIdx = (state.galleryIdx + 1) % media.length;
      renderGalleryFrame(media, state.galleryIdx);
    });
    document.querySelectorAll('.pm-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        stopSlideshow(); _slideshowManual = true; updateAutoIndicator(false);
        state.galleryIdx = parseInt(dot.dataset.idx);
        renderGalleryFrame(media, state.galleryIdx);
      });
    });
    startSlideshow(media);
  }

  openModal('product-modal');
}

function renderGalleryFrame(media, idx) {
  const gallery = document.getElementById('pm-gallery');
  if (!gallery) return;
  const old = gallery.querySelector('img, video');
  if (old) old.remove();
  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderMediaItem(media, idx);
  const newEl = wrapper.firstElementChild;
  if (newEl) {
    newEl.classList.add('slide-enter');
    gallery.insertBefore(newEl, gallery.firstChild);
  }
  gallery.querySelectorAll('.pm-dot').forEach((dot, i) => dot.classList.toggle('active', i === idx));
}

function renderMediaItem(media, idx) {
  if (!media.length) return `<img src="https://placehold.co/720x405/1a1a2e/f97316?text=MDShop" style="width:100%;height:100%;object-fit:cover">`;
  const item = media[idx];
  if (item.type === 'video') {
    return `<video src="${item.url}" controls autoplay muted loop playsinline style="width:100%;height:100%;object-fit:cover"></video>`;
  }
  return `<img src="${item.url}" alt="Product" style="width:100%;height:100%;object-fit:cover" onerror="this.src='https://placehold.co/720x405/1a1a2e/f97316?text=MDShop'">`;
}

function startSlideshow(media) {
  stopSlideshow();
  if (!media || media.length <= 1) return;
  _slideshowManual = false;
  updateAutoIndicator(true);
  _slideshowTimer = setInterval(() => {
    if (_slideshowManual) { stopSlideshow(); return; }
    state.galleryIdx = (state.galleryIdx + 1) % media.length;
    renderGalleryFrame(media, state.galleryIdx);
  }, 3000);
}

function stopSlideshow() {
  if (_slideshowTimer) { clearInterval(_slideshowTimer); _slideshowTimer = null; }
}

function updateAutoIndicator(isAuto) {
  const el = document.querySelector('.pm-auto-indicator');
  if (!el) return;
  el.textContent = isAuto ? '● Auto' : '◎ Manual';
}

/* ── Feature Selection ────────────────────────────────────── */
window.selectFeatureOption = function(el, featureType, value) {
  // Toggle UI: deactivate siblings, activate clicked
  const container = el.closest('.feature-chips');
  if (!container) return;
  container.querySelectorAll('.feature-chip').forEach(chip => chip.classList.remove('active'));
  el.classList.add('active');
  state.currentSelections[featureType] = value;
};

/* ── Favorites ────────────────────────────────────────────── */
function toggleFav(pid, btn) {
  const idx = state.favorites.indexOf(pid);
  if (idx >= 0) {
    state.favorites.splice(idx, 1);
    if (btn) { btn.classList.remove('active'); btn.innerHTML = '<i class="far fa-heart"></i>'; }
    showToast(t('fav_removed'), 'error');
  } else {
    state.favorites.push(pid);
    if (btn) { btn.classList.add('active'); btn.innerHTML = '<i class="fas fa-heart"></i>'; }
    showToast(t('fav_added'), 'success');
  }
  localStorage.setItem('md_favs', JSON.stringify(state.favorites));
  renderFavPage();
}

function renderFavPage() {
  const grid = document.getElementById('fav-grid');
  if (!grid) return;
  const favs = state.products.filter(p => state.favorites.includes(p.id));
  if (!favs.length) {
    grid.innerHTML = `<div class="fav-empty"><i class="far fa-heart"></i><p>${t('fav_empty')}</p></div>`;
    return;
  }
  grid.innerHTML = favs.map(p => productCardHTML(p)).join('');
  grid.querySelectorAll('.product-card').forEach(card => {
    const pid = card.dataset.id;
    card.onclick = () => openProductModal(pid);
    const heart = card.querySelector('.card-heart');
    if (heart) heart.onclick = e => { e.stopPropagation(); toggleFav(pid, e.currentTarget); };
  });
}

/* ── Cart ───────────────────────────────────────────────────── */
function buildCartItemId(pid, selections) {
  if (!selections || !Object.keys(selections).length) return pid;
  const parts = Object.entries(selections).map(([k, v]) => `${k}=${v}`);
  return `${pid}#${parts.join('&')}`;
}

function addToCart(pid) {
  const p = state.products.find(x => x.id === pid);
  if (!p) return;

  const cartItemId = buildCartItemId(pid, state.currentSelections);
  const existing = state.cart.find(i => i.cartItemId === cartItemId);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    state.cart.push({
      cartItemId,
      id: pid,
      title: p.title,
      price: p.price,
      coverImage: p.coverImage,
      qty: 1,
      selections: { ...state.currentSelections }
    });
  }
  localStorage.setItem('md_cart', JSON.stringify(state.cart));
  renderCartBadge();
  showToast(`${p.title} — ${t('cart_added')}`, 'success');
}

function renderCartBadge() {
  const badge = document.getElementById('cart-badge');
  const total = state.cart.reduce((s, i) => s + (i.qty || 1), 0);
  if (badge) badge.textContent = total;
  const navBadge = document.getElementById('cart-nav-badge');
  if (navBadge) navBadge.textContent = total > 0 ? `${t('cart')} (${total})` : t('cart');
}

function openCartModal() {
  renderCartModal();
  openModal('cart-modal');
}

function renderCartModal() {
  const wrap = document.getElementById('cart-items-wrap');
  const totalVal = document.getElementById('cart-total-val');
  if (!wrap) return;

  if (!state.cart.length) {
    wrap.innerHTML = `<div class="cart-empty"><i class="fas fa-shopping-bag"></i><p>${t('cart_empty')}</p></div>`;
    if (totalVal) totalVal.textContent = '0 DA';
    return;
  }

  let totalSum = 0;
  wrap.innerHTML = state.cart.map((item, idx) => {
    const p = state.products.find(x => x.id === item.id);
    if (!p) return '';
    const lineTotal = (parseFloat(p.price) || 0) * (item.qty || 1);
    totalSum += lineTotal;
    const img = p.coverImage || 'https://placehold.co/80x80/1a1a2e/f97316?text=?';

    // عرض خيارات المنتج (ألوان / مقاسات) بشكل تاغات صغيرة وأنيقة جداً
    let variantsHTML = '';
    if (item.selections && Object.keys(item.selections).length) {
      const tags = Object.entries(item.selections).map(([k, v]) => {
        let icon = 'fa-tag';
        if (k === 'color') icon = 'fa-palette';
        if (k === 'clothingSize') icon = 'fa-shirt';
        if (k === 'shoeSize') icon = 'fa-shoe-prints';
        if (k === 'weight') icon = 'fa-weight-scale';
        if (k === 'volume') icon = 'fa-flask';
        return `<span class="cart-variant-tag" style="font-size:11px; padding:2px 6px; margin:2px; display:inline-flex; align-items:center; gap:4px;"><i class="fas ${icon}"></i> ${v}</span>`;
      }).join('');
      variantsHTML = `<div class="cart-item-variants" style="display:flex; flex-wrap:wrap; gap:2px; max-width:140px;">${tags}</div>`;
    }

    return `
      <div class="cart-item" data-cart-id="${item.cartItemId}" style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 4px;">
        <img class="cart-item-img" src="${img}" alt="" style="width:50px; height:50px; object-fit:cover; border-radius:6px;">
        <div class="cart-item-info" style="flex:1; display:flex; flex-direction:column; gap:4px;">
          ${variantsHTML}
          <div class="cart-item-price" style="font-weight:bold; font-size:13px; color:var(--primary);">${formatPrice(lineTotal)}</div>
        </div>
        <div class="qty-ctrl" style="display:flex; align-items:center; gap:4px;">
          <button class="qty-btn" onclick="changeQty('${item.cartItemId}',-1)">−</button>
          <span class="qty-num" style="font-size:13px; min-width:16px; text-align:center;">${item.qty || 1}</span>
          <button class="qty-btn" onclick="changeQty('${item.cartItemId}',1)">+</button>
        </div>
        <span class="cart-remove" onclick="removeFromCart('${item.cartItemId}')" title="${t('remove')}" style="cursor:pointer; color:#ef4444; padding:4px;"><i class="fas fa-trash"></i></span>
      </div>`;
  }).join('');

  if (totalVal) totalVal.textContent = formatPrice(totalSum);
}


window.changeQty = function(cartItemId, delta) {
  const item = state.cart.find(i => i.cartItemId === cartItemId);
  if (!item) return;
  item.qty = Math.max(1, (item.qty || 1) + delta);
  localStorage.setItem('md_cart', JSON.stringify(state.cart));
  renderCartBadge();
  renderCartModal();
};

window.removeFromCart = function(cartItemId) {
  state.cart = state.cart.filter(i => i.cartItemId !== cartItemId);
  localStorage.setItem('md_cart', JSON.stringify(state.cart));
  showToast(t('fav_removed'), 'error');
  renderCartBadge();
  renderCartModal();
};

/* ── Order Form Events ───────────────────────────────────────── */
function setupOrderFormEvents() {
  const wilayaSelect = document.getElementById('o-wilaya');
  const communeSelect = document.getElementById('o-commune');
  const customCommuneWrap = document.getElementById('o-commune-custom-wrap');
  const customCommuneInput = document.getElementById('o-commune-custom');

  if (wilayaSelect && communeSelect) {
    wilayaSelect.addEventListener('change', () => {
      const selectedWilaya = wilayaSelect.value;
      communeSelect.innerHTML = '<option value="">-- اختر البلدية --</option>';
      if (selectedWilaya) {
        communeSelect.disabled = false;
        const communes = wilayasData[selectedWilaya] || [];
        communes.forEach(c => {
          const opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c;
          communeSelect.appendChild(opt);
        });
        const otherOpt = document.createElement('option');
        otherOpt.value = 'other';
        otherOpt.textContent = 'أخرى / غير موجود في القائمة';
        communeSelect.appendChild(otherOpt);
      } else {
        communeSelect.disabled = true;
      }
      if (customCommuneWrap) customCommuneWrap.style.display = 'none';
      if (customCommuneInput) {
        customCommuneInput.value = '';
        customCommuneInput.required = false;
      }
    });

    communeSelect.addEventListener('change', () => {
      if (communeSelect.value === 'other') {
        if (customCommuneWrap) customCommuneWrap.style.display = 'block';
        if (customCommuneInput) {
          customCommuneInput.required = true;
          customCommuneInput.focus();
        }
      } else {
        if (customCommuneWrap) customCommuneWrap.style.display = 'none';
        if (customCommuneInput) {
          customCommuneInput.value = '';
          customCommuneInput.required = false;
        }
      }
    });
  }
}

/* ── Order Modal ────────────────────────────────────────────── */
function openOrderModal(pid) {
  state.orderProduct = pid ? state.products.find(x => x.id === pid) : null;
  closeModal('product-modal');
  stopSlideshow();
  const box = document.getElementById('order-box');
  if (box) box.innerHTML = orderFormHTML();
  openModal('order-modal');
  setupPaymentOptions();
  setupOrderFormEvents();
}

function orderFormHTML() {
  return `
    <div class="modal-title">${t('order_title')}</div>
    <div class="modal-sub">${t('order_sub')}</div>
    <div class="form-group">
      <label class="form-label">${t('name')} *</label>
      <input class="form-input" id="o-name" type="text" required>
    </div>
    <div class="form-group">
      <label class="form-label">${t('phone')} *</label>
      <input class="form-input" id="o-phone" type="tel" placeholder="0X XX XX XX XX" required>
    </div>
    <div class="form-group">
      <label class="form-label">الولاية *</label>
      <select class="form-input" id="o-wilaya" required style="cursor:pointer;">
        <option value="">-- اختر الولاية --</option>
        ${Object.keys(wilayasData).map(w => `<option value="${w}">${w}</option>`).join('')}
      </select>
    </div>
    <div class="form-group">
      <label class="form-label">البلدية *</label>
      <select class="form-input" id="o-commune" required disabled style="cursor:pointer;">
        <option value="">-- اختر البلدية --</option>
      </select>
    </div>
    <div class="form-group" id="o-commune-custom-wrap" style="display: none;">
      <label class="form-label">اكتب اسم البلدية *</label>
      <input class="form-input" id="o-commune-custom" type="text" placeholder="مثال: بلدية مخصصة">
    </div>
    <div class="form-group">
      <label class="form-label">العنوان بالتفصيل (اختياري)</label>
      <input class="form-input" id="o-address" type="text" placeholder="مثال: حي 5 جويلية، عمارة 3، شقة 5">
    </div>
    <div class="form-group">
      <label class="form-label">${t('email')}</label>
      <input class="form-input" id="o-email" type="email">
    </div>
    <div class="form-group">
      <label class="form-label">${t('notes')}</label>
      <textarea class="form-input form-textarea" id="o-notes" rows="2"></textarea>
    </div>

    <div class="order-notice" style="background: #ef4444; color: #ffffff; padding: 12px; border-radius: 8px; text-align: center; font-weight: bold; margin: 15px 0 10px 0; border: 2px solid #b91c1c; font-size: 14px; box-shadow: 0 4px 10px rgba(239, 68, 68, 0.2); animation: pulse 2s infinite;">
      <i class="fas fa-exclamation-circle"></i> ملاحظة: الدفع عند الاستلام فقط!
    </div>

    <div class="payment-info">
      <div class="payment-info-title"><i class="fas fa-truck"></i> خيارات التوصيل المتوفرة:</div>
      <div class="payment-methods" style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-top:8px;">
        <div class="payment-option selected" data-method="توصيل إلى المكتب" style="padding:12px; text-align:center; border-radius:8px; cursor:pointer; border:1px solid var(--border);">
          <i class="fas fa-building" style="color:#10b981; font-size:16px; margin-bottom:4px; display:block;"></i> توصيل إلى المكتب
        </div>
        <div class="payment-option" data-method="التوصيل إلى المنزل" style="padding:12px; text-align:center; border-radius:8px; cursor:pointer; border:1px solid var(--border);">
          <i class="fas fa-home" style="color:#f97316; font-size:16px; margin-bottom:4px; display:block;"></i> التوصيل إلى المنزل
        </div>
      </div>
    </div>
    <button class="btn btn-primary" style="width:100%; justify-content:center; margin-top:16px; font-weight:bold;" onclick="submitOrder()">
      <i class="fas fa-paper-plane"></i> ${t('submit_order')}
    </button>`;
}


function setupPaymentOptions() {
  document.querySelectorAll('.payment-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
  });
}

function getSelectedPayment() {
  const selected = document.querySelector('.payment-option.selected');
  return selected ? selected.dataset.method : 'CCP';
}

window.submitOrder = async function() {
  const name = document.getElementById('o-name')?.value.trim();
  const phone = document.getElementById('o-phone')?.value.trim();
  const wilaya = document.getElementById('o-wilaya')?.value;
  const communeSelect = document.getElementById('o-commune');
  let commune = communeSelect?.value;
  if (commune === 'other') {
    commune = document.getElementById('o-commune-custom')?.value.trim();
  }
  const address = document.getElementById('o-address')?.value.trim() || '';

  if (!name || !phone || !wilaya || !commune) {
    showToast('يرجى ملء جميع الحقول المطلوبة (*)', 'error');
    return;
  }

  const paymentMethod = getSelectedPayment(); // ستحتوي على طريقة التوصيل المحددة
  const product = state.orderProduct;

  const order = {
    name, phone,
    email: document.getElementById('o-email')?.value.trim() || '',
    notes: document.getElementById('o-notes')?.value.trim() || '',
    wilaya,
    commune,
    address,
    paymentMethod,
    productTitle: product ? product.title : 'طلب من السلة',
    productId: product ? product.id : null,
    selections: product ? { ...state.currentSelections } : null,
    cart: state.cart.map(i => ({ 
      id: i.id, 
      title: i.title, 
      price: i.price, 
      qty: i.qty, 
      selections: i.selections || {} 
    })),
    totalAmount: product ? product.price : state.cart.reduce((s, i) => s + (parseFloat(i.price) * (i.qty || 1)), 0),
    timestamp: Date.now(),
    status: 'pending'
  };

  try {
    // 1. الحفظ في الفايربيس أولاً كالمعتاد
    await db.ref('orders').push(order);

    // 2. ═══ إرسال البيانات إلى بوت تيليجرام ═══
    // ⚠️ قم باستبدال القيم أدناه بالتوكن والايدي الخاصين ببوتك ⚠️
    const TELEGRAM_BOT_TOKEN = "8598188641:AAGmNQdtSIp8tujG5hzzVZYefChJWIWEHFg"; 
    const TELEGRAM_CHAT_ID = "1813066219";     

    let message = `<b>🔔 طلب جديد في المتجر!</b>\n\n`;
    message += `👤 <b>الاسم الكامل:</b> ${order.name}\n`;
    message += `📞 <b>رقم الهاتف:</b> <a href="tel:${order.phone}">${order.phone}</a>\n`;
    if (order.email) message += `📧 <b>البريد الإلكتروني:</b> ${order.email}\n`;
    message += `📍 <b>الولاية:</b> ${order.wilaya}\n`;
    message += `🏘️ <b>البلدية:</b> ${order.commune}\n`;
    if (order.address) message += `🏠 <b>العنوان:</b> ${order.address}\n`;
    message += `🚚 <b>خيارات التوصيل:</b> ${order.paymentMethod}\n`;
    if (order.notes) message += `📝 <b>ملاحظات العميل:</b> ${order.notes}\n\n`;

    message += `📦 <b>تفاصيل المنتجات المطلوبة:</b>\n`;
    let primaryImage = "";

    if (product) {
      // إذا كان الطلب مباشر لمنتج واحد
      primaryImage = product.coverImage || (product.gallery && product.gallery[0]) || "";
      message += `🔹 <b>المنتج:</b> ${product.title}\n`;
      message += `💰 <b>السعر:</b> ${formatPrice(product.price)}\n`;
      
      if (order.selections && Object.keys(order.selections).length > 0) {
        message += `⚙️ <b>الخيارات المحددة:</b>\n`;
        for (const [key, val] of Object.entries(order.selections)) {
          let label = key;
          if (key === 'color') label = 'اللون';
          if (key === 'clothingSize') label = 'مقاس الملابس';
          if (key === 'shoeSize') label = 'مقاس الحذاء';
          if (key === 'weight') label = 'الوزن';
          if (key === 'volume') label = 'الحجم / السعة';
          message += `   • ${label}: ${val}\n`;
        }
      }
    } else {
      // إذا كان الطلب من السلة (منتجات متعددة)
      state.cart.forEach((item, index) => {
        if (index === 0) primaryImage = item.coverImage || "";
        message += `🛍️ <b>${index + 1}. ${item.title}</b>\n`;
        message += `   • الكمية: ${item.qty}\n`;
        message += `   • الإجمالي: ${formatPrice(parseFloat(item.price) * item.qty)}\n`;
        if (item.selections && Object.keys(item.selections).length > 0) {
          for (const [key, val] of Object.entries(item.selections)) {
            let label = key;
            if (key === 'color') label = 'اللون';
            if (key === 'clothingSize') label = 'مقاس الملابس';
            if (key === 'shoeSize') label = 'مقاس الحذاء';
            if (key === 'weight') label = 'الوزن';
            if (key === 'volume') label = 'الحجم / السعة';
            message += `     - ${label}: ${val}\n`;
          }
        }
      });
    }

    message += `\n💵 <b>الإجمالي الكلي للطلب:</b> ${formatPrice(order.totalAmount)}\n\n`;

    // تنظيف وتجهيز رقم الهاتف المتصل لإنشاء رابط واتساب متوافق مع كود الجزائر 213 تلقائياً
    let waPhone = order.phone.replace(/\s+/g, '').replace(/[-+]/g, '');
    if (waPhone.startsWith('0')) {
      waPhone = '213' + waPhone.substring(1);
    } else if (!waPhone.startsWith('213') && waPhone.length === 9) {
      waPhone = '213' + waPhone;
    }

    message += `💬 <a href="https://wa.me/${waPhone}">وتساب الخاص بالعميل</a>`;

    // تضمين رابط الصورة بشكل شفاف في بداية الرسالة ليعرضها تيليجرام تلقائياً كمعاينة غنية مرفقة بالرسالة
    if (primaryImage) {
      message = `<a href="${primaryImage}">&#8205;</a>` + message;
    }

    // إرسال الطلب الفعلي إلى تيليجرام إذا تم تغيير الإعدادات الافتراضية
    if (TELEGRAM_BOT_TOKEN !== "ضع_هنا_توكن_البوت_الخاص_بك") {
      fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: 'HTML',
          disable_web_page_preview: false
        })
      }).catch(err => console.error('Telegram error:', err));
    }
    // ══════════════════════════════════════

    const box = document.getElementById('order-box');
    if (box) box.innerHTML = `
      <div class="success-msg">
        <div class="success-icon"><i class="fas fa-check"></i></div>
        <h3>${t('order_success_title')}</h3>
        <p>${t('order_success_msg')}</p>
      </div>`;

    if (!product) {
      state.cart = [];
      localStorage.setItem('md_cart', JSON.stringify(state.cart));
      renderCartBadge();
    }
  } catch(e) {
    showToast('حدث خطأ، حاول مرة أخرى', 'error');
  }
};


/* ── Categories Page ────────────────────────────────────────── */
function renderCatPage() {
  const grid = document.getElementById('cat-grid');
  if (!grid) return;
  const cats = getUniqueCats();
  if (!cats.length) {
    grid.innerHTML = `<p style="color:var(--text-dim);text-align:center;grid-column:1/-1">${t('no_products')}</p>`;
    return;
  }
  const icons = { 'الملابس': 'fa-tshirt', 'الأحذية': 'fa-shoe-prints', 'السيارات والمحركات': 'fa-car', 
    'المواد الكيميائية': 'fa-flask', 'الإلكترونيات': 'fa-microchip' };
  grid.innerHTML = cats.map(c => {
    const count = state.products.filter(p => p.category === c).length;
    const icon = icons[c] || 'fa-tag';
    return `<div class="cat-card" onclick="filterCat('${c}')">
      <div class="cat-card-icon"><i class="fas ${icon}"></i></div>
      <div class="cat-card-name">${c}</div>
      <div class="cat-card-count">${count} منتج</div>
    </div>`;
  }).join('');
}

window.filterCat = function(cat) {
  state.currentCategory = cat;
  navigateTo('home');
  updateCatPills();
  renderProductGrid();
};

/* ── Navigation ─────────────────────────────────────────────── */
function navigateTo(page) {
  state.currentPage = page;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
  if (page === 'favorites') renderFavPage();
  if (page === 'categories') renderCatPage();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ── Modal System ───────────────────────────────────────────── */
function openModal(id) {
  document.getElementById(id)?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id)?.classList.remove('open');
  document.body.style.overflow = '';
  if (id === 'product-modal') stopSlideshow();
}

/* ── Toast ──────────────────────────────────────────────────── */
function showToast(msg, type = 'success') {
  const wrap = document.getElementById('toast-wrap');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

/* ── Deep Link ──────────────────────────────────────────────── */
function handleDeepLink() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('p');
  if (productId && state.products.find(x => x.id === productId)) {
    openProductModal(productId);
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

/* ── Copy Link ──────────────────────────────────────────────── */
window.copyProductLink = function(pid) {
  const shareUrl = `${window.location.origin}${window.location.pathname}?p=${pid}`;
  navigator.clipboard.writeText(shareUrl).then(() => {
    showToast(t('link_copied'), 'success');
  }).catch(() => showToast('فشل النسخ', 'error'));
};

/* ── Init ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(state.theme);
  applyLang(state.lang);

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.onclick = () => navigateTo(btn.dataset.page);
  });

  document.getElementById('btn-theme')?.addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('btn-cart')?.addEventListener('click', openCartModal);

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(overlay.id); });
  });

  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.onclick = () => closeModal(btn.dataset.close);
  });

  document.getElementById('btn-cart-order')?.addEventListener('click', () => {
    state.orderProduct = null;
    closeModal('cart-modal');
    const box = document.getElementById('order-box');
    if (box) box.innerHTML = orderFormHTML();
    openModal('order-modal');
    setupPaymentOptions();
    setupOrderFormEvents();
  });

  let searchTimeout;
  document.getElementById('search-input')?.addEventListener('input', function() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      const q = this.value.trim();
      if (state.currentPage !== 'home') navigateTo('home');
      renderProductGrid(q);
    }, 300);
  });

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.onclick = () => applyLang(btn.dataset.lang);
  });

  navigateTo('home');
  listenData();
  renderCartBadge();
});

/* ── Expose globals for HTML onclick handlers ───────────────── */
window.navigateTo = navigateTo;
window.openCartModal = openCartModal;
window.openProductModal = openProductModal;
window.addToCart = addToCart;
window.openOrderModal = openOrderModal;
window.toggleFav = toggleFav;
window.closeModal = closeModal;
window.selectFeatureOption = window.selectFeatureOption;