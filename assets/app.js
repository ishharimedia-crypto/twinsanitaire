// Twin Sanitaire — boutique vitrine (commande par WhatsApp, sans paiement en ligne).
// Données : Firestore (projet sanitaire-pro) — siteMeta/index (index léger),
// siteCatalog/{id} (fiche produit avec image), siteOverrides (retouches du
// tableau de bord), siteMeta/content (bannière, catégories/marques ajoutées).
// Si le catalogue n'est pas encore publié, affichage du catalogue de démo.
(function () {
  'use strict';
  var CFG = window.TS_CONFIG;
  var FS = 'https://firestore.googleapis.com/v1/projects/' + CFG.firebase.projectId + '/databases/(default)/documents';

  var ICONS = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.1 4.49.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35M12.04 21.79h-.01a9.77 9.77 0 0 1-4.99-1.37l-.36-.21-3.71.97 1-3.62-.23-.37a9.77 9.77 0 1 1 8.3 4.6m8.34-18.1A11.8 11.8 0 0 0 12.04.12C5.5.12.18 5.44.18 11.98c0 2.09.55 4.13 1.58 5.93L.08 24l6.24-1.64a11.85 11.85 0 0 0 5.72 1.46h.01c6.54 0 11.86-5.32 11.86-11.86 0-3.17-1.23-6.15-3.53-8.27"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.25a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z"/></svg>',
    insta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M1 8h13v9H1zM14 11h4l3 3v3h-7z"/><circle cx="6" cy="19" r="1.8"/><circle cx="17.5" cy="19" r="1.8"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5 4.5 5v6c0 5 3.2 8.7 7.5 10.5C16.3 19.7 19.5 16 19.5 11V5z"/><path d="m8.8 11.6 2.2 2.2 4.2-4.4"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="m8.6 14-2 7 5.4-3 5.4 3-2-7"/></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7 5.6 10a8 8 0 1 0 12.8 0z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5 10-11"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>'
  };

  var state = {
    products: [], categories: [], brands: [], overrides: {}, content: {},
    demo: false, loaded: false, docCache: {},
    filters: { cat: 'all', brands: {}, avail: 'all', q: '', sort: 'featured', limit: 24 }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtPrice(centimes) {
    var v = (Number(centimes) || 0) / 100;
    var s = v.toLocaleString('fr-FR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
    return s.replace(/ | /g, ' ');
  }
  function catName(id) {
    if (id && id.indexOf('group:') === 0) {
      var g = groupById(id.slice(6));
      return g ? g.name : id;
    }
    for (var i = 0; i < state.categories.length; i++) if (state.categories[i].id === id) return state.categories[i].name;
    return id || '';
  }

  // ---- regroupement des catégories (menus déroulants) ----
  // Chaque catégorie, qu'elle vienne du programme ou du tableau de bord,
  // est rangée dans un univers par mots-clés sur son nom et son identifiant.
  // Une catégorie inconnue tombe dans « Autres catégories » : aucune ne
  // disparaît jamais de la navigation.
  var CAT_GROUPS = [
    { id: 'robinetterie', name: 'Robinetterie', keys: ['robinet', 'mitigeur', 'bath', 'shower', 'kitchen', 'tub'] },
    { id: 'meubles', name: 'Meubles & accessoires', keys: ['meuble', 'miroir', 'accessoire', 'armoire', 'furniture', 'mirrors', 'acc'] },
    { id: 'eau-plomberie', name: 'Eau & plomberie', keys: ['pompe', 'filtre', 'osmose', 'raccord', 'plomberie', 'tube', 'ppr', 'pumps', 'filters', 'plumbing'] },
    { id: 'sanitaire', name: 'Sanitaire & baignoires', keys: ['baignoire', 'cabine', 'sanitaire', 'ceramique', 'vasque', 'wc', 'tubs', 'san'] },
    { id: 'autres', name: 'Autres catégories', keys: [] }
  ];
  function normText(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  // Le magasin ne vend pas de chauffage : cette catégorie du programme
  // n'apparaît jamais sur le site, quelle que soit la source des données.
  function isExcludedCategory(id, name) {
    return id === 'heaters' || normText(id).indexOf('chauff') !== -1 || normText(name).indexOf('chauff') !== -1;
  }
  function groupOfCategory(cat) {
    var id = normText(cat.id), name = normText(cat._origName || cat.name);
    for (var i = 0; i < CAT_GROUPS.length - 1; i++) {
      var keys = CAT_GROUPS[i].keys;
      for (var j = 0; j < keys.length; j++) {
        if (id === keys[j]) return CAT_GROUPS[i].id;
        if (keys[j].length >= 4 && name.indexOf(keys[j]) !== -1) return CAT_GROUPS[i].id;
      }
    }
    return 'autres';
  }
  function groupById(id) {
    for (var i = 0; i < CAT_GROUPS.length; i++) if (CAT_GROUPS[i].id === id) return CAT_GROUPS[i];
    return null;
  }
  // Univers présents (avec produits), dans l'ordre défini ci-dessus.
  function categoryGroups() {
    var counts = {};
    state.products.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    return CAT_GROUPS.map(function (g) {
      var subs = state.categories.filter(function (c) { return counts[c.id] && groupOfCategory(c) === g.id; })
        .map(function (c) { return { id: c.id, name: c.name, n: counts[c.id] }; });
      var n = subs.reduce(function (s, c) { return s + c.n; }, 0);
      return { id: g.id, name: g.name, subs: subs, n: n };
    }).filter(function (g) { return g.subs.length; });
  }
  function catMatches(filterCat, productCat) {
    if (filterCat === 'all') return true;
    if (filterCat.indexOf('group:') === 0) {
      var gid = filterCat.slice(6);
      var cat = null;
      state.categories.forEach(function (c) { if (c.id === productCat) cat = c; });
      return cat ? groupOfCategory(cat) === gid : gid === 'autres';
    }
    return productCat === filterCat;
  }
  function waLink(text) { return 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(text); }
  function productUrl(id) { return location.origin + location.pathname + '#/produit/' + encodeURIComponent(id); }

  // ---- Firestore REST (lecture publique) ----
  function decodeValue(v) {
    if (!v || typeof v !== 'object') return null;
    if ('stringValue' in v) return v.stringValue;
    if ('integerValue' in v) return parseInt(v.integerValue, 10);
    if ('doubleValue' in v) return v.doubleValue;
    if ('booleanValue' in v) return v.booleanValue;
    if ('nullValue' in v) return null;
    if ('arrayValue' in v) return (v.arrayValue.values || []).map(decodeValue);
    if ('mapValue' in v) { var o = {}; var f = v.mapValue.fields || {}; Object.keys(f).forEach(function (k) { o[k] = decodeValue(f[k]); }); return o; }
    return null;
  }
  function decodeDoc(doc) {
    if (!doc || !doc.fields) return null;
    var o = {}; Object.keys(doc.fields).forEach(function (k) { o[k] = decodeValue(doc.fields[k]); });
    o.__id = (doc.name || '').split('/').pop();
    return o;
  }
  function fsGet(path) {
    return fetch(FS + '/' + path + '?key=' + CFG.firebase.apiKey)
      .then(function (r) { if (r.status === 404) return null; if (!r.ok) throw new Error('fs ' + r.status); return r.json(); })
      .then(function (j) { return j ? decodeDoc(j) : null; });
  }
  function fsList(collection) {
    return fetch(FS + '/' + collection + '?pageSize=300&key=' + CFG.firebase.apiKey)
      .then(function (r) { if (!r.ok) throw new Error('fs ' + r.status); return r.json(); })
      .then(function (j) { return (j.documents || []).map(decodeDoc); });
  }

  function loadData() {
    return Promise.all([
      fsGet('siteMeta/index').catch(function () { return null; }),
      fsGet('siteMeta/content').catch(function () { return null; }),
      fsList('siteOverrides').catch(function () { return []; })
    ]).then(function (res) {
      var indexDoc = res[0], contentDoc = res[1], overrides = res[2];
      overrides.forEach(function (o) { if (o && o.__id) state.overrides[o.__id] = o; });
      if (contentDoc && contentDoc.json) { try { state.content = JSON.parse(contentDoc.json) || {}; } catch (e) {} }
      var index = null;
      if (indexDoc && indexDoc.json) { try { index = JSON.parse(indexDoc.json); } catch (e) {} }
      if (index && Array.isArray(index.products) && index.products.length) {
        state.demo = false;
        state.products = index.products;
        state.categories = (index.categories && index.categories.length) ? index.categories : window.TS_CATEGORIES.slice();
        state.brands = index.brands || [];
      } else {
        state.demo = true;
        state.products = window.TS_DEMO.map(function (p) {
          return { id: p.id, name: p.name, priceCentimes: p.priceCentimes, cat: p.cat, brand: p.brand, inStock: p.inStock, hasImg: !!p.img, _demoImg: p.img, _demoDesc: p.desc };
        });
        state.categories = window.TS_CATEGORIES.slice();
        state.brands = [];
      }
      // Catégories et marques ajoutées depuis le tableau de bord.
      (state.content.extraCategories || []).forEach(function (c) {
        if (c && c.id && !state.categories.some(function (x) { return x.id === c.id; })) state.categories.push(c);
      });
      state.categories = state.categories.filter(function (c) { return !isExcludedCategory(c.id, c.name); });
      // Noms d'affichage des catégories réglés depuis le tableau de bord :
      // le site seul change, le programme du magasin n'est pas touché.
      var catNames = state.content.categoryNames || {};
      state.categories.forEach(function (c) {
        c._origName = c.name;
        if (catNames[c.id]) c.name = catNames[c.id];
      });
      state.products = state.products.filter(function (p) { return !isExcludedCategory(p.cat, catName(p.cat)); });
      var brandSet = {};
      state.products.forEach(function (p) { if (p.brand) brandSet[p.brand] = true; });
      (state.content.extraBrands || []).forEach(function (b) { if (b) brandSet[b] = true; });
      state.brands.forEach(function (b) { brandSet[b] = true; });
      state.brands = Object.keys(brandSet).sort(function (a, b) { return a.localeCompare(b, 'fr'); });
      // Retouches du tableau de bord.
      state.products = state.products.filter(function (p) {
        var o = state.overrides[p.id];
        return !(o && o.hidden);
      }).map(function (p) {
        var o = state.overrides[p.id] || {};
        return Object.assign({}, p, {
          displayName: o.displayName || p.name,
          featured: !!o.featured,
          promoCentimes: (o.promoCentimes && o.promoCentimes > 0 && o.promoCentimes < p.priceCentimes) ? o.promoCentimes : 0,
          inStock: o.stockOverride === 'out' ? false : (o.stockOverride === 'in' ? true : p.inStock)
        });
      });
      state.loaded = true;
    });
  }

  // Fiche produit complète (image + description), chargée à la demande.
  function loadProductDoc(p) {
    if (state.docCache[p.id]) return Promise.resolve(state.docCache[p.id]);
    if (state.demo) {
      var d = { img: p._demoImg || '', desc: p._demoDesc || '' };
      state.docCache[p.id] = d; return Promise.resolve(d);
    }
    return fsGet('siteCatalog/' + encodeURIComponent(p.id)).then(function (doc) {
      var o = state.overrides[p.id] || {};
      var d = {
        img: o.displayImg || (doc && doc.img) || '',
        desc: o.displayDesc || (doc && doc.desc) || ''
      };
      state.docCache[p.id] = d; return d;
    }).catch(function () {
      var o = state.overrides[p.id] || {};
      return { img: o.displayImg || '', desc: o.displayDesc || '' };
    });
  }
  function hydrateImages(scope) {
    var imgs = scope.querySelectorAll('img[data-pid]');
    var byId = {};
    state.products.forEach(function (p) { byId[p.id] = p; });
    imgs.forEach(function (img) {
      var p = byId[img.getAttribute('data-pid')];
      if (!p) return;
      loadProductDoc(p).then(function (d) {
        if (d.img) { img.src = d.img; img.style.opacity = '1'; }
        else { img.outerHTML = '<div class="ph">' + ICONS.drop + '</div>'; }
      });
    });
  }

  function priceHtml(p) {
    if (!p.priceCentimes && !p.promoCentimes) return '<span class="price">Prix sur demande</span>';
    if (p.promoCentimes) {
      return '<span class="price">' + fmtPrice(p.promoCentimes) + ' <span class="cur">MAD</span></span>' +
        '<span class="price-old">' + fmtPrice(p.priceCentimes) + ' MAD</span>';
    }
    return '<span class="price">' + fmtPrice(p.priceCentimes) + ' <span class="cur">MAD</span></span>';
  }
  function orderText(p, qty) {
    var price = p.promoCentimes || p.priceCentimes;
    return 'Bonjour Twin Sanitaire, je souhaite commander :\n• ' + p.displayName +
      (p.brand ? ' (' + p.brand + ')' : '') +
      (price ? '\n• Prix : ' + fmtPrice(price) + ' MAD' : '\n• Prix : à confirmer') +
      (qty && qty > 1 ? '\n• Quantité : ' + qty : '') +
      '\n' + productUrl(p.id);
  }
  function cardHtml(p) {
    var promoPct = p.promoCentimes ? Math.round((1 - p.promoCentimes / p.priceCentimes) * 100) : 0;
    return '<article class="card">' +
      '<a class="card-img" href="#/produit/' + encodeURIComponent(p.id) + '" aria-label="' + esc(p.displayName) + '">' +
        (promoPct ? '<span class="badge badge-promo">-' + promoPct + '%</span>' : (p.featured ? '<span class="badge badge-feat">Sélection</span>' : '')) +
        (!p.inStock ? '<span class="badge badge-out">Rupture de stock</span>' : '') +
        '<img data-pid="' + esc(p.id) + '" alt="' + esc(p.displayName) + '" loading="lazy" style="opacity:0;transition:opacity .3s">' +
      '</a>' +
      '<div class="card-body">' +
        (p.brand ? '<span class="card-brand">' + esc(p.brand) + '</span>' : '') +
        '<a class="card-name" href="#/produit/' + encodeURIComponent(p.id) + '">' + esc(p.displayName) + '</a>' +
        '<span class="card-cat">' + esc(catName(p.cat)) + '</span>' +
        '<div class="card-foot">' +
          '<div class="price-row">' + priceHtml(p) + '</div>' +
          '<div class="stock ' + (p.inStock ? 'in' : 'out') + '">' + (p.inStock ? 'En stock' : 'Rupture de stock') + '</div>' +
          '<a class="btn btn-view" href="#/produit/' + encodeURIComponent(p.id) + '">Voir le produit →</a>' +
        '</div>' +
      '</div></article>';
  }

  // ---- vues ----
  var app = document.getElementById('app');

  function viewHome() {
    var c = state.content;
    var heroTitle = c.bannerTitle || 'Votre maison mérite <span class="gold">le meilleur</span>';
    var heroSub = c.bannerSubtitle || 'Robinetterie, sanitaire, meubles et accessoires des plus grandes marques, sélectionnés pour durer. Commandez en un message, on s\'occupe du reste.';
    var featured = state.products.filter(function (p) { return p.featured; });
    if (featured.length < 4) {
      var prio = { bath: 0, shower: 1, san: 2, furniture: 3, tub: 4, tubs: 5, kitchen: 6, mirrors: 7, acc: 8 };
      var rest = state.products.filter(function (p) { return !p.featured && p.inStock; })
        .sort(function (a, b) {
          var pa = prio[a.cat] != null ? prio[a.cat] : 9, pb = prio[b.cat] != null ? prio[b.cat] : 9;
          return (pa - pb) || (b.priceCentimes - a.priceCentimes);
        });
      featured = featured.concat(rest).slice(0, 8);
    } else featured = featured.slice(0, 8);
    var catsWith = categoryGroups().map(function (g) {
      var subIds = {};
      g.subs.forEach(function (c) { subIds[c.id] = true; });
      var sample = state.products.filter(function (p) { return subIds[p.cat] && p.inStock; })[0] ||
        state.products.filter(function (p) { return subIds[p.cat]; })[0];
      return { cat: { id: 'group:' + g.id, name: g.name }, n: g.n, sample: sample, subs: g.subs };
    });
    var brands = state.brands.slice(0, 14);

    app.innerHTML =
    '<section class="hero"><img class="hero-bg" src="assets/hero.jpg" alt="Salle de bain haut de gamme Twin Sanitaire">' +
      '<div class="wrap">' +
        '<span class="hero-badge">' + ICONS.drop + ' Sanitaire &amp; robinetterie haut de gamme</span>' +
        '<h1>' + heroTitle + '</h1><p>' + esc(heroSub) + '</p>' +
        '<div class="hero-cta"><a class="btn btn-gold" href="#/produits">Découvrir le catalogue</a>' +
        '<a class="btn btn-ghost" target="_blank" rel="noopener" href="' + waLink('Bonjour Twin Sanitaire, je cherche un conseil pour mon projet.') + '">' + ICONS.wa + 'Demander conseil</a></div>' +
        '<div class="hero-points">' +
          '<span>' + ICONS.check + ' Grandes marques originales</span>' +
          '<span>' + ICONS.check + ' Prix magasin, sans intermédiaire</span>' +
          '<span>' + ICONS.check + ' Commande simple par WhatsApp</span>' +
        '</div>' +
      '</div></section>' +

    '<div class="trust"><div class="wrap">' +
      trustItem(ICONS.award, 'Marques originales', 'Grohe, Roca, Geberit et plus') +
      trustItem(ICONS.chat, 'Conseil d\'experts', 'On vous aide à bien choisir') +
      trustItem(ICONS.truck, 'Retrait au magasin', 'Commande préparée pour vous') +
      trustItem(ICONS.shield, 'Achat en confiance', 'Produits vérifiés en magasin') +
    '</div></div>' +

    '<section class="section"><div class="wrap">' +
      '<div class="section-head"><div><span class="eyebrow">Nos univers</span><h2>Explorez par catégorie</h2>' +
      '<p>De la robinetterie aux meubles de salle de bain, tout pour équiper votre maison avec des produits qui durent.</p></div>' +
      '<a class="link-arrow" href="#/produits">Tout le catalogue →</a></div>' +
      '<div class="cat-grid">' + catsWith.map(function (x) {
        return '<a class="cat-card" href="#/produits?cat=' + encodeURIComponent(x.cat.id) + '">' +
          (x.sample ? '<img data-pid="' + esc(x.sample.id) + '" alt="' + esc(x.cat.name) + '" loading="lazy" style="object-fit:cover;padding:0">' : '') +
          '<span class="cat-info"><b>' + esc(x.cat.name) + '</b>' +
          '<span class="cat-subs">' + x.subs.map(function (c) { return esc(c.name); }).join(' · ') + '</span>' +
          '<span>' + x.n + ' produit' + (x.n > 1 ? 's' : '') + ' →</span></span></a>';
      }).join('') + '</div>' +
    '</div></section>' +

    '<section class="section" style="background:linear-gradient(180deg,var(--cream-2),var(--cream));border-block:1px solid var(--line)"><div class="wrap">' +
      '<div class="section-head"><div><span class="eyebrow">Sélection du magasin</span><h2>Produits en vedette</h2>' +
      '<p>Nos coups de cœur du moment, choisis pour leur qualité, leur design et leur rapport qualité-prix.</p></div>' +
      '<a class="link-arrow" href="#/produits">Voir tous les produits →</a></div>' +
      '<div class="prod-grid">' + featured.map(cardHtml).join('') + '</div>' +
    '</div></section>' +

    '<section class="section"><div class="wrap"><div class="promo">' +
      '<img src="assets/banner-shower.jpg" alt="Douche haut de gamme">' +
      '<div class="promo-body"><span class="eyebrow" style="color:var(--gold)">Espace douche</span>' +
      '<h2>Transformez votre douche en moment de détente</h2>' +
      '<p>Colonnes thermostatiques, douches de tête pluie et mitigeurs encastrés des plus grandes marques.</p>' +
      '<a class="btn btn-gold" href="#/produits?cat=shower">Voir la robinetterie de douche</a></div>' +
    '</div></div></section>' +

    (brands.length ? '<div class="brands"><div class="wrap">' + brands.map(function (b) { return '<span>' + esc(b) + '</span>'; }).join('') + '</div></div>' : '') +

    '<section class="section"><div class="wrap">' +
      '<div class="section-head"><div><span class="eyebrow">Pourquoi Twin Sanitaire</span><h2>Le magasin des gens qui construisent bien</h2></div></div>' +
      '<div class="why-grid">' +
        whyCard(ICONS.award, 'Qualité vérifiée', 'Chaque produit est sélectionné en magasin pour sa finition, sa durabilité et la disponibilité des pièces.') +
        whyCard(ICONS.chat, 'Conseil avant achat', 'Un doute sur une référence ou une compatibilité ? Écrivez-nous sur WhatsApp, on vous répond avec le sourire.') +
        whyCard(ICONS.box, 'Stock réel du magasin', 'Les prix et la disponibilité affichés ici sont ceux du magasin, mis à jour en continu.') +
        whyCard(ICONS.shield, 'Commande sans risque', 'Pas de paiement en ligne : vous commandez par WhatsApp et vous payez comme vous avez l\'habitude.') +
      '</div>' +
    '</div></section>' +

    '<section class="section" style="padding-top:0"><div class="wrap"><div class="promo">' +
      '<img src="assets/banner-kitchen.jpg" alt="Cuisine moderne">' +
      '<div class="promo-body"><span class="eyebrow" style="color:var(--gold)">Espace cuisine</span>' +
      '<h2>Des mitigeurs de cuisine qui changent le quotidien</h2>' +
      '<p>Becs orientables, douchettes extractibles et filtration intégrée pour une cuisine aussi belle que pratique.</p>' +
      '<a class="btn btn-gold" href="#/produits?cat=kitchen">Voir la robinetterie de cuisine</a></div>' +
    '</div></div></section>';

    hydrateImages(app);
    document.title = 'Twin Sanitaire — Sanitaire & robinetterie haut de gamme';
  }
  function trustItem(icon, t, s) {
    return '<div class="trust-item"><span class="ic">' + icon + '</span><div><b>' + t + '</b><span>' + s + '</span></div></div>';
  }
  function whyCard(icon, t, s) {
    return '<div class="why-card"><span class="ic">' + icon + '</span><h3>' + t + '</h3><p>' + s + '</p></div>';
  }

  function filteredProducts() {
    var f = state.filters;
    var list = state.products.filter(function (p) {
      if (!catMatches(f.cat, p.cat)) return false;
      var anyBrand = Object.keys(f.brands).some(function (b) { return f.brands[b]; });
      if (anyBrand && !f.brands[p.brand]) return false;
      if (f.avail === 'in' && !p.inStock) return false;
      if (f.avail === 'out' && p.inStock) return false;
      if (f.q) {
        var q = normText(f.q);
        var hay = normText(p.displayName + ' ' + (p.brand || '') + ' ' + catName(p.cat));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var price = function (p) { return p.promoCentimes || p.priceCentimes; };
    if (f.sort === 'price-asc') list.sort(function (a, b) { return price(a) - price(b); });
    else if (f.sort === 'price-desc') list.sort(function (a, b) { return price(b) - price(a); });
    else if (f.sort === 'name') list.sort(function (a, b) { return a.displayName.localeCompare(b.displayName, 'fr'); });
    else list.sort(function (a, b) {
      return (b.featured - a.featured) || (b.inStock - a.inStock) || (price(b) - price(a));
    });
    return list;
  }

  function viewCatalog(params) {
    var f = state.filters;
    if (params.cat) f.cat = params.cat;
    if (params.q != null) f.q = params.q;
    var title = f.cat !== 'all' ? catName(f.cat) : 'Catalogue';
    var catCounts = {};
    state.products.forEach(function (p) { catCounts[p.cat] = (catCounts[p.cat] || 0) + 1; });
    var brandCounts = {};
    state.products.forEach(function (p) { if (p.brand) brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1; });

    app.innerHTML =
    '<div class="page-head"><div class="wrap">' +
      '<div class="crumbs"><a href="#/">Accueil</a> · <a href="#/produits">Catalogue</a>' + (f.cat !== 'all' ? ' · ' + esc(title) : '') + '</div>' +
      '<h1>' + esc(title) + '</h1>' +
      '<p>Prix et disponibilité du magasin, mis à jour en continu. Cliquez sur un produit pour le détail, commandez en un message WhatsApp.</p>' +
    '</div></div>' +
    '<div class="wrap"><div class="catalog">' +
      '<aside class="filters">' +
        '<h3>Filtres</h3>' +
        '<div class="filter-group"><h4>Catégories</h4>' +
          '<label><input type="radio" name="fcat" value="all"' + (f.cat === 'all' ? ' checked' : '') + '> Toutes <span class="count">' + state.products.length + '</span></label>' +
          categoryGroups().map(function (g) {
            var gv = 'group:' + g.id;
            return '<label class="filter-group-head"><input type="radio" name="fcat" value="' + esc(gv) + '"' + (f.cat === gv ? ' checked' : '') + '> ' + esc(g.name) + '<span class="count">' + g.n + '</span></label>' +
              g.subs.map(function (c) {
                return '<label class="filter-sub"><input type="radio" name="fcat" value="' + esc(c.id) + '"' + (f.cat === c.id ? ' checked' : '') + '> ' + esc(c.name) + '<span class="count">' + c.n + '</span></label>';
              }).join('');
          }).join('') +
        '</div>' +
        '<div class="filter-group"><h4>Disponibilité</h4>' +
          '<label><input type="radio" name="favail" value="all"' + (f.avail === 'all' ? ' checked' : '') + '> Tous les produits</label>' +
          '<label><input type="radio" name="favail" value="in"' + (f.avail === 'in' ? ' checked' : '') + '> En stock</label>' +
          '<label><input type="radio" name="favail" value="out"' + (f.avail === 'out' ? ' checked' : '') + '> Rupture de stock</label>' +
        '</div>' +
        (state.brands.length ? '<div class="filter-group"><h4>Marques</h4>' +
          state.brands.filter(function (b) { return brandCounts[b]; }).map(function (b) {
            return '<label><input type="checkbox" data-brand="' + esc(b) + '"' + (f.brands[b] ? ' checked' : '') + '> ' + esc(b) + '<span class="count">' + brandCounts[b] + '</span></label>';
          }).join('') + '</div>' : '') +
      '</aside>' +
      '<div>' +
        '<div class="toolbar"><button class="btn btn-outline btn-sm filter-toggle" id="filterToggle" type="button">Filtres</button><span class="results" id="resCount"></span>' +
          '<span class="active-filters" id="activeFilters"></span>' +
          '<select id="sortSel" aria-label="Trier">' +
            '<option value="featured">Nos recommandations</option>' +
            '<option value="price-asc">Prix croissant</option>' +
            '<option value="price-desc">Prix décroissant</option>' +
            '<option value="name">Nom A → Z</option>' +
          '</select></div>' +
        '<div id="gridZone"></div>' +
      '</div>' +
    '</div></div>';

    document.getElementById('sortSel').value = f.sort;
    var ft = document.getElementById('filterToggle');
    if (ft) ft.addEventListener('click', function () {
      var panel = app.querySelector('.filters');
      if (panel) panel.classList.toggle('open');
    });
    function renderGrid() {
      var list = filteredProducts();
      var shown = list.slice(0, f.limit);
      document.getElementById('resCount').innerHTML = '<b>' + list.length + '</b> produit' + (list.length > 1 ? 's' : '');
      var chips = [];
      if (f.q) chips.push('<button class="chip" data-clear="q">Recherche : ' + esc(f.q) + ' ✕</button>');
      if (f.cat !== 'all') chips.push('<button class="chip" data-clear="cat">' + esc(catName(f.cat)) + ' ✕</button>');
      document.getElementById('activeFilters').innerHTML = chips.join('');
      var zone = document.getElementById('gridZone');
      if (!list.length) {
        zone.innerHTML = '<div class="empty">' + ICONS.search + '<h3>Aucun produit trouvé</h3>' +
          '<p>Essayez un autre mot-clé, ou demandez-nous sur WhatsApp : on a peut-être ce qu\'il vous faut en magasin.</p>' +
          '<p style="margin-top:18px"><a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink('Bonjour Twin Sanitaire, je cherche un produit précis.') + '">' + ICONS.wa + 'Demander sur WhatsApp</a></p></div>';
        return;
      }
      zone.innerHTML = '<div class="prod-grid">' + shown.map(cardHtml).join('') + '</div>' +
        (list.length > shown.length ? '<div class="load-more"><button class="btn btn-outline" id="moreBtn">Afficher plus de produits (' + (list.length - shown.length) + ' restants)</button></div>' : '');
      hydrateImages(zone);
      var more = document.getElementById('moreBtn');
      if (more) more.addEventListener('click', function () { f.limit += 24; renderGrid(); });
      zone.querySelectorAll('[data-clear]').forEach(function (b) { /* chips are outside zone */ });
      document.querySelectorAll('[data-clear]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.getAttribute('data-clear') === 'q') f.q = '';
          if (b.getAttribute('data-clear') === 'cat') f.cat = 'all';
          f.limit = 24; viewCatalog({});
        });
      });
    }
    app.querySelectorAll('input[name=fcat]').forEach(function (r) {
      r.addEventListener('change', function () { f.cat = r.value; f.limit = 24; viewCatalog({}); window.scrollTo(0, 0); });
    });
    app.querySelectorAll('input[name=favail]').forEach(function (r) {
      r.addEventListener('change', function () { f.avail = r.value; f.limit = 24; renderGrid(); });
    });
    app.querySelectorAll('input[data-brand]').forEach(function (cb) {
      cb.addEventListener('change', function () { f.brands[cb.getAttribute('data-brand')] = cb.checked; f.limit = 24; renderGrid(); });
    });
    document.getElementById('sortSel').addEventListener('change', function (e) { f.sort = e.target.value; renderGrid(); });
    renderGrid();
    document.title = title + ' — Twin Sanitaire';
  }

  function viewProduct(id) {
    var p = null;
    state.products.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) {
      app.innerHTML = '<div class="wrap"><div class="empty">' + ICONS.box + '<h3>Produit introuvable</h3>' +
        '<p>Ce produit n\'est plus au catalogue.</p><p style="margin-top:18px"><a class="btn btn-primary" href="#/produits">Voir le catalogue</a></p></div></div>';
      return;
    }
    var related = state.products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);
    var promoPct = p.promoCentimes ? Math.round((1 - p.promoCentimes / p.priceCentimes) * 100) : 0;
    app.innerHTML =
    '<div class="wrap">' +
      '<button class="back-link" id="backBtn" type="button">← Retour</button>' +
      '<div class="crumbs" style="color:var(--muted);padding-top:14px"><a href="#/">Accueil</a> · <a href="#/produits">Catalogue</a> · ' +
        '<a href="#/produits?cat=' + encodeURIComponent(p.cat) + '">' + esc(catName(p.cat)) + '</a> · ' + esc(p.displayName) + '</div>' +
      '<div class="product">' +
        '<div class="gallery"><div class="main-img">' +
          (promoPct ? '<span class="badge badge-promo">-' + promoPct + '%</span>' : '') +
          (!p.inStock ? '<span class="badge badge-out">Rupture de stock</span>' : '') +
          '<img data-pid="' + esc(p.id) + '" alt="' + esc(p.displayName) + '" style="opacity:0;transition:opacity .3s">' +
        '</div></div>' +
        '<div class="p-info">' +
          (p.brand ? '<span class="card-brand">' + esc(p.brand) + '</span>' : '') +
          '<h1>' + esc(p.displayName) + '</h1>' +
          '<div class="p-meta"><span>' + esc(catName(p.cat)) + '</span>' + (p.brand ? '<span>Marque : ' + esc(p.brand) + '</span>' : '') +
          '<span>Réf. ' + esc(p.id) + '</span></div>' +
          '<div class="p-price-box"><div class="price-row">' + priceHtml(p) + '</div>' +
            '<div class="stock ' + (p.inStock ? 'in' : 'out') + '" style="margin:8px 0 0">' +
            (p.inStock ? 'En stock au magasin' : 'Rupture de stock — contactez-nous pour la disponibilité') + '</div></div>' +
          '<p class="p-desc" id="pDesc">Chargement de la description…</p>' +
          '<div class="qty-row">' +
            '<div class="qty"><button id="qMinus" aria-label="Diminuer">−</button><input id="qVal" value="1" inputmode="numeric" aria-label="Quantité"><button id="qPlus" aria-label="Augmenter">+</button></div>' +
            (p.inStock
              ? '<a class="btn btn-wa" id="orderBtn" target="_blank" rel="noopener" href="' + waLink(orderText(p, 1)) + '">' + ICONS.wa + 'Commander sur WhatsApp</a>'
              : '<a class="btn btn-outline" style="flex:1;min-width:230px;padding:15px 26px" target="_blank" rel="noopener" href="' + waLink('Bonjour Twin Sanitaire, quand le produit « ' + p.displayName + ' » sera-t-il de nouveau disponible ?\n' + productUrl(p.id)) + '">' + ICONS.wa + 'Me prévenir du retour en stock</a>') +
          '</div>' +
          '<div class="p-points">' +
            '<div>' + ICONS.check + '<span><b>Commande simple :</b> un message WhatsApp suffit, sans compte ni paiement en ligne.</span></div>' +
            '<div>' + ICONS.truck + '<span><b>Retrait &amp; livraison :</b> à convenir ensemble sur WhatsApp selon votre ville.</span></div>' +
            '<div>' + ICONS.shield + '<span><b>Produit original :</b> vendu par le magasin, avec le conseil et le suivi Twin Sanitaire.</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      (related.length ? '<section class="section" style="padding-top:36px"><div class="section-head"><div>' +
        '<span class="eyebrow">À découvrir aussi</span><h2>Dans la même catégorie</h2></div>' +
        '<a class="link-arrow" href="#/produits?cat=' + encodeURIComponent(p.cat) + '">Tout voir →</a></div>' +
        '<div class="prod-grid">' + related.map(cardHtml).join('') + '</div></section>' : '') +
    '</div>';
    hydrateImages(app);
    loadProductDoc(p).then(function (d) {
      var el = document.getElementById('pDesc');
      if (el) el.textContent = d.desc || 'Produit sélectionné par Twin Sanitaire pour sa qualité et sa durabilité. Contactez-nous sur WhatsApp pour plus de détails techniques, les finitions disponibles et les délais.';
    });
    document.getElementById('backBtn').addEventListener('click', function () {
      if (window.history.length > 1) window.history.back();
      else location.hash = '#/produits?cat=' + encodeURIComponent(p.cat);
    });
    var qVal = document.getElementById('qVal');
    function syncQty() {
      var q = Math.max(1, Math.min(999, parseInt(qVal.value, 10) || 1));
      qVal.value = q;
      var btn = document.getElementById('orderBtn');
      if (btn) btn.href = waLink(orderText(p, q));
    }
    document.getElementById('qMinus').addEventListener('click', function () { qVal.value = (parseInt(qVal.value, 10) || 1) - 1; syncQty(); });
    document.getElementById('qPlus').addEventListener('click', function () { qVal.value = (parseInt(qVal.value, 10) || 1) + 1; syncQty(); });
    qVal.addEventListener('change', syncQty);
    document.title = p.displayName + ' — Twin Sanitaire';
  }

  // ---- chrome (en-tête, navigation, pied de page) ----
  function renderChrome() {
    var groups = categoryGroups();
    var chevron = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
    document.getElementById('navCats').innerHTML =
      '<a class="nav-link" href="#/">Accueil</a><a class="nav-link" href="#/produits">Tout le catalogue</a>' +
      groups.map(function (g) {
        return '<div class="nav-item">' +
          '<a class="nav-link" href="#/produits?cat=' + encodeURIComponent('group:' + g.id) + '">' + esc(g.name) + chevron + '</a>' +
          '<div class="nav-drop">' +
            '<a class="drop-head" href="#/produits?cat=' + encodeURIComponent('group:' + g.id) + '">Tout : ' + esc(g.name) + '<span class="count">' + g.n + '</span></a>' +
            g.subs.map(function (c) {
              return '<a href="#/produits?cat=' + encodeURIComponent(c.id) + '">' + esc(c.name) + '<span class="count">' + c.n + '</span></a>';
            }).join('') +
          '</div></div>';
      }).join('');
    document.getElementById('drawerCats').innerHTML =
      '<a href="#/">Accueil</a><a href="#/produits">Tout le catalogue</a>' +
      groups.map(function (g) {
        return '<div class="drawer-group">' +
          '<div class="drawer-head"><a href="#/produits?cat=' + encodeURIComponent('group:' + g.id) + '">' + esc(g.name) + '</a>' +
          '<button type="button" class="drawer-toggle" aria-label="Afficher les sous-catégories" aria-expanded="false">' + chevron + '</button></div>' +
          '<div class="drawer-subs">' + g.subs.map(function (c) {
            return '<a href="#/produits?cat=' + encodeURIComponent(c.id) + '">' + esc(c.name) + '<span class="count">' + c.n + '</span></a>';
          }).join('') + '</div></div>';
      }).join('');
    document.querySelectorAll('.nav-item').forEach(function (item) {
      item.addEventListener('mouseenter', function () { item.classList.add('open'); });
      item.addEventListener('mouseleave', function () { item.classList.remove('open'); });
    });
    document.querySelectorAll('.drawer-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.closest('.drawer-group');
        var open = group.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    document.getElementById('footCats').innerHTML = groups.map(function (g) {
      return '<li><a href="#/produits?cat=' + encodeURIComponent('group:' + g.id) + '">' + esc(g.name) + '</a></li>';
    }).join('');
  }

  function route() {
    if (!state.loaded) return;
    var hash = location.hash || '#/';
    var path = hash.replace(/^#/, '');
    var qIndex = path.indexOf('?');
    var params = {};
    if (qIndex >= 0) {
      path.slice(qIndex + 1).split('&').forEach(function (kv) {
        var parts = kv.split('=');
        params[decodeURIComponent(parts[0])] = decodeURIComponent(parts[1] || '');
      });
      path = path.slice(0, qIndex);
    }
    if (path === '/' || path === '') { state.filters.q = ''; viewHome(); }
    else if (path === '/produits') {
      state.filters.cat = params.cat || 'all';
      state.filters.q = params.q != null ? params.q : '';
      state.filters.limit = 24;
      viewCatalog(params);
    }
    else if (path.indexOf('/produit/') === 0) viewProduct(decodeURIComponent(path.slice('/produit/'.length)));
    else viewHome();
    window.scrollTo(0, 0);
    document.getElementById('drawer').classList.remove('open');
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('year').textContent = new Date().getFullYear();
    var form = document.getElementById('searchForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = document.getElementById('searchInput').value.trim();
      state.filters.q = q; state.filters.cat = 'all';
      location.hash = '#/produits?q=' + encodeURIComponent(q);
      if ((location.hash || '').indexOf('/produits') >= 0) route();
    });
    document.getElementById('burger').addEventListener('click', function () {
      document.getElementById('drawer').classList.add('open');
    });
    document.getElementById('drawerScrim').addEventListener('click', function () {
      document.getElementById('drawer').classList.remove('open');
    });
    window.addEventListener('hashchange', route);
    loadData().then(function () { renderChrome(); route(); }).catch(function () {
      state.demo = true; state.loaded = true;
      state.products = window.TS_DEMO.map(function (p) {
        return { id: p.id, name: p.name, displayName: p.name, priceCentimes: p.priceCentimes, cat: p.cat, brand: p.brand, inStock: p.inStock, hasImg: !!p.img, _demoImg: p.img, _demoDesc: p.desc, featured: false, promoCentimes: 0 };
      });
      state.categories = window.TS_CATEGORIES.slice();
      state.products = state.products.filter(function (p) { return !isExcludedCategory(p.cat, catName(p.cat)); });
      renderChrome(); route();
    });
  });
})();
