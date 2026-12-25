// Twin Sanitaire — tableau de bord du site.
// Connexion par e-mail + mot de passe (Firebase Auth). Les retouches sont
// écrites dans siteOverrides (couche au-dessus du catalogue synchronisé,
// jamais effacée par la synchronisation du programme) et le contenu de la
// page d'accueil dans siteMeta/content.
(function () {
  'use strict';
  var CFG = window.TS_CONFIG;
  var FS = 'https://firestore.googleapis.com/v1/projects/' + CFG.firebase.projectId + '/databases/(default)/documents';
  var AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + CFG.firebase.apiKey;
  var app = document.getElementById('adminApp');

  var session = null; // {idToken, email, expiresAt}
  try { session = JSON.parse(sessionStorage.getItem('ts-admin') || 'null'); } catch (e) {}
  var data = { products: [], categories: [], overrides: {}, content: {}, demo: false, tab: 'products', q: '' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtPrice(c) {
    var v = (Number(c) || 0) / 100;
    return v.toLocaleString('fr-FR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).replace(/ | /g, ' ') + ' MAD';
  }
  function catName(id) {
    for (var i = 0; i < data.categories.length; i++) if (data.categories[i].id === id) return data.categories[i].name;
    return id || '';
  }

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
  function encodeValue(v) {
    if (v === null || v === undefined) return { nullValue: null };
    if (typeof v === 'string') return { stringValue: v };
    if (typeof v === 'boolean') return { booleanValue: v };
    if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    throw new Error('type non pris en charge');
  }
  function authHeaders() { return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + session.idToken }; }
  function fsGet(path, auth) {
    return fetch(FS + '/' + path + '?key=' + CFG.firebase.apiKey, auth ? { headers: authHeaders() } : {})
      .then(function (r) { if (r.status === 404) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { return j ? decodeDoc(j) : null; });
  }
  function fsList(collection) {
    return fetch(FS + '/' + collection + '?pageSize=300&key=' + CFG.firebase.apiKey)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { return (j.documents || []).map(decodeDoc); });
  }
  function fsPatch(path, fields) {
    var mask = Object.keys(fields).map(function (f) { return 'updateMask.fieldPaths=' + encodeURIComponent(f); }).join('&');
    var body = { fields: {} };
    Object.keys(fields).forEach(function (k) { body.fields[k] = encodeValue(fields[k]); });
    return fetch(FS + '/' + path + '?' + mask, { method: 'PATCH', headers: authHeaders(), body: JSON.stringify(body) })
      .then(function (r) {
        if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) {
          throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
        });
        return r.json();
      });
  }
  function fsDelete(path) {
    return fetch(FS + '/' + path, { method: 'DELETE', headers: authHeaders() })
      .then(function (r) { if (!r.ok && r.status !== 404) throw new Error('HTTP ' + r.status); return true; });
  }

  function loadData() {
    return Promise.all([
      fsGet('siteMeta/index').catch(function () { return null; }),
      fsGet('siteMeta/content').catch(function () { return null; }),
      fsList('siteOverrides').catch(function () { return []; })
    ]).then(function (res) {
      res[2].forEach(function (o) { if (o && o.__id) data.overrides[o.__id] = o; });
      if (res[1] && res[1].json) { try { data.content = JSON.parse(res[1].json) || {}; } catch (e) {} }
      var index = null;
      if (res[0] && res[0].json) { try { index = JSON.parse(res[0].json); } catch (e) {} }
      if (index && Array.isArray(index.products) && index.products.length) {
        data.demo = false;
        data.products = index.products;
        data.categories = (index.categories && index.categories.length) ? index.categories : window.TS_CATEGORIES.slice();
      } else {
        data.demo = true;
        data.products = window.TS_DEMO.map(function (p) {
          return { id: p.id, name: p.name, priceCentimes: p.priceCentimes, cat: p.cat, brand: p.brand, inStock: p.inStock, hasImg: !!p.img };
        });
        data.categories = window.TS_CATEGORIES.slice();
      }
      (data.content.extraCategories || []).forEach(function (c) {
        if (c && c.id && !data.categories.some(function (x) { return x.id === c.id; })) data.categories.push(c);
      });
      // Le magasin ne vend pas de chauffage : jamais affiché, même ici.
      data.categories = data.categories.filter(function (c) { return c.id !== 'heaters' && String(c.name || '').toLowerCase().indexOf('chauff') === -1; });
      var catNames = data.content.categoryNames || {};
      data.categories.forEach(function (c) { c._origName = c.name; if (catNames[c.id]) c.name = catNames[c.id]; });
      data.products = data.products.filter(function (p) { return p.cat !== 'heaters'; });
    });
  }

  function viewLogin(error) {
    app.innerHTML =
    '<div class="login-box"><div class="card-box">' +
      '<div class="logo" style="width:230px;height:53px;margin-bottom:14px"><img src="assets/logo.png" alt="Twin Sanitaire" style="width:230px;margin-top:-45px"></div>' +
      '<h2>Tableau de bord du site</h2>' +
      '<p class="sub">Connectez-vous pour gérer l\'affichage des produits, les prix promotionnels et le contenu de la page d\'accueil.</p>' +
      (error ? '<div class="msg err">' + esc(error) + '</div>' : '') +
      '<form id="loginForm">' +
        '<div class="field"><label for="email">E-mail</label><input id="email" type="email" required autocomplete="username" placeholder="vous@exemple.com"></div>' +
        '<div class="field"><label for="password">Mot de passe</label><input id="password" type="password" required autocomplete="current-password" placeholder="••••••••"></div>' +
        '<button class="btn btn-primary" style="width:100%" type="submit" id="loginBtn">Se connecter</button>' +
      '</form>' +
      '<p class="hint" style="margin-top:14px">Accès réservé au propriétaire et au directeur du magasin.</p>' +
    '</div></div>';
    document.getElementById('loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = document.getElementById('loginBtn');
      btn.disabled = true; btn.textContent = 'Connexion…';
      fetch(AUTH, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: document.getElementById('email').value.trim(),
          password: document.getElementById('password').value,
          returnSecureToken: true
        })
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok || !res.j.idToken) throw new Error('E-mail ou mot de passe incorrect.');
          session = { idToken: res.j.idToken, email: res.j.email, expiresAt: Date.now() + parseInt(res.j.expiresIn || '3600', 10) * 1000 };
          sessionStorage.setItem('ts-admin', JSON.stringify(session));
          return loadData().then(viewAdmin);
        })
        .catch(function (err) { viewLogin(err.message || 'Connexion impossible.'); });
    });
  }

  function viewAdmin(notice) {
    var tabs = [
      ['products', 'Produits (' + data.products.length + ')'],
      ['content', 'Page d\'accueil'],
      ['access', 'Accès et synchronisation']
    ];
    app.innerHTML =
    '<div class="admin-top">' +
      '<a class="logo" href="index.html"><img src="assets/logo.png" alt="Twin Sanitaire"></a>' +
      '<div><h1>Tableau de bord</h1><span style="color:var(--muted);font-size:14px">' + esc(session.email) + '</span></div>' +
      '<span class="spacer"></span>' +
      '<a class="btn btn-outline btn-sm" href="index.html" target="_blank" rel="noopener">Voir le site</a>' +
      '<button class="btn btn-outline btn-sm" id="logoutBtn">Se déconnecter</button>' +
    '</div>' +
    (data.demo ? '<div class="msg err" style="display:block">Le catalogue du magasin n\'est pas encore publié : le site affiche pour le moment un catalogue de démonstration. Dès que le programme du magasin publiera, les vrais produits apparaîtront ici et sur le site.</div>' : '') +
    (notice ? '<div class="msg ok">' + esc(notice) + '</div>' : '') +
    '<div class="tabs">' + tabs.map(function (t) {
      return '<button data-tab="' + t[0] + '"' + (data.tab === t[0] ? ' class="active"' : '') + '>' + t[1] + '</button>';
    }).join('') + '</div>' +
    '<div id="tabZone"></div>';

    document.getElementById('logoutBtn').addEventListener('click', function () {
      session = null; sessionStorage.removeItem('ts-admin'); viewLogin();
    });
    app.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () { data.tab = b.getAttribute('data-tab'); viewAdmin(); });
    });
    if (data.tab === 'products') viewProducts();
    else if (data.tab === 'content') viewContent();
    else viewAccess();
  }

  function viewProducts() {
    var zone = document.getElementById('tabZone');
    zone.innerHTML =
    '<div class="card-box"><h2>Produits du site</h2>' +
    '<p class="sub">Le nom, le prix et le stock viennent du programme du magasin. Ici, vous réglez uniquement l\'affichage sur le site : masquer, mettre en vedette, prix promotionnel, nom/description/photo d\'affichage. Ces réglages ne sont jamais effacés par la synchronisation.</p>' +
    '<div class="admin-search"><input id="adminQ" type="search" placeholder="Rechercher un produit, une marque…" value="' + esc(data.q) + '"></div>' +
    '<div style="overflow-x:auto"><table><thead><tr><th>Produit</th><th class="hide-m">Catégorie</th><th>Prix magasin</th><th>Stock</th><th>Site</th><th></th></tr></thead>' +
    '<tbody id="prodRows"></tbody></table></div></div>';
    function renderRows() {
      var q = data.q.toLowerCase();
      var list = data.products.filter(function (p) {
        return !q || (p.name + ' ' + (p.brand || '') + ' ' + catName(p.cat)).toLowerCase().indexOf(q) >= 0;
      });
      document.getElementById('prodRows').innerHTML = list.map(function (p) {
        var o = data.overrides[p.id] || {};
        var tags = [];
        if (o.hidden) tags.push('<span class="tag tag-hidden">Masqué</span>');
        if (o.featured) tags.push('<span class="tag tag-feat">Vedette</span>');
        if (o.promoCentimes > 0) tags.push('<span class="tag tag-out">Promo ' + fmtPrice(o.promoCentimes) + '</span>');
        if (o.stockOverride === 'out') tags.push('<span class="tag tag-out">Rupture forcée</span>');
        if (o.stockOverride === 'in') tags.push('<span class="tag tag-in">Stock forcé</span>');
        return '<tr><td><b>' + esc(o.displayName || p.name) + '</b>' + (p.brand ? '<br><span style="color:var(--muted);font-size:13px">' + esc(p.brand) + '</span>' : '') + '</td>' +
          '<td class="hide-m">' + esc(catName(p.cat)) + '</td>' +
          '<td>' + fmtPrice(p.priceCentimes) + '</td>' +
          '<td><span class="tag ' + (p.inStock ? 'tag-in' : 'tag-out') + '">' + (p.inStock ? 'En stock' : 'Rupture') + '</span></td>' +
          '<td>' + (tags.join(' ') || '<span style="color:var(--muted)">—</span>') + '</td>' +
          '<td style="text-align:right"><button class="btn btn-outline btn-sm" data-edit="' + esc(p.id) + '">Régler</button></td></tr>';
      }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:30px">Aucun produit.</td></tr>';
      zone.querySelectorAll('[data-edit]').forEach(function (b) {
        b.addEventListener('click', function () { openEdit(b.getAttribute('data-edit')); });
      });
    }
    document.getElementById('adminQ').addEventListener('input', function (e) { data.q = e.target.value; renderRows(); });
    renderRows();
  }

  function openEdit(id) {
    var p = null;
    data.products.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return;
    var o = data.overrides[id] || {};
    var modal = document.getElementById('editModal');
    var box = document.getElementById('editBox');
    box.innerHTML =
    '<h2>' + esc(p.name) + '</h2>' +
    '<p class="sub" style="color:var(--muted);font-size:14px;margin-bottom:18px">' + esc(p.brand || '') + ' · ' + esc(catName(p.cat)) +
      ' · Prix magasin : <b>' + fmtPrice(p.priceCentimes) + '</b> · ' + (p.inStock ? 'En stock' : 'Rupture de stock') + '</p>' +
    '<div class="msg" id="editMsg"></div>' +
    '<label class="check-row"><input type="checkbox" id="fHidden"' + (o.hidden ? ' checked' : '') + '> Masquer ce produit sur le site</label>' +
    '<label class="check-row"><input type="checkbox" id="fFeatured"' + (o.featured ? ' checked' : '') + '> Mettre en vedette sur la page d\'accueil</label>' +
    '<div class="field" style="margin-top:12px"><label for="fStock">Stock affiché sur le site</label>' +
      '<select id="fStock">' +
        '<option value=""' + (!o.stockOverride ? ' selected' : '') + '>Automatique (stock du programme)</option>' +
        '<option value="out"' + (o.stockOverride === 'out' ? ' selected' : '') + '>Rupture de stock</option>' +
        '<option value="in"' + (o.stockOverride === 'in' ? ' selected' : '') + '>En stock</option>' +
      '</select>' +
      '<p class="hint">Force l\'affichage sur le site uniquement, sans toucher au stock du programme.</p></div>' +
    '<div class="grid2" style="margin-top:12px">' +
      '<div class="field"><label for="fPromo">Prix promotionnel du site (MAD)</label>' +
        '<input id="fPromo" type="number" min="0" step="0.01" placeholder="Vide = prix du magasin" value="' + (o.promoCentimes > 0 ? (o.promoCentimes / 100) : '') + '">' +
        '<p class="hint">Le prix du magasin restera affiché barré.</p></div>' +
      '<div class="field"><label for="fName">Nom d\'affichage sur le site</label>' +
        '<input id="fName" type="text" placeholder="' + esc(p.name) + '" value="' + esc(o.displayName || '') + '"></div>' +
    '</div>' +
    '<div class="field"><label for="fDesc">Description d\'affichage</label>' +
      '<textarea id="fDesc" rows="4" placeholder="Vide = description du programme">' + esc(o.displayDesc || '') + '</textarea></div>' +
    '<div class="field"><label for="fImg">Photo d\'affichage (remplace celle du programme sur le site uniquement)</label>' +
      '<input id="fImg" type="file" accept="image/*">' +
      (o.displayImg ? '<img class="img-preview" src="' + o.displayImg + '" alt="">' : '') +
      '<p class="hint">Laissez vide pour garder la photo actuelle.</p></div>' +
    '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px">' +
      '<button class="btn btn-primary" id="saveEdit">Enregistrer</button>' +
      '<button class="btn btn-outline" id="cancelEdit">Annuler</button>' +
      '<span style="flex:1"></span>' +
      '<button class="btn btn-outline" id="resetEdit" style="color:var(--red)">Tout réinitialiser</button>' +
    '</div>';
    modal.classList.add('open');
    var newImg = null;
    document.getElementById('fImg').addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;
      compressImage(file, function (dataUrl) { newImg = dataUrl; });
    });
    document.getElementById('cancelEdit').addEventListener('click', closeEdit);
    document.getElementById('resetEdit').addEventListener('click', function () {
      if (!confirm('Réinitialiser tous les réglages site de ce produit ?')) return;
      fsDelete('siteOverrides/' + encodeURIComponent(id)).then(function () {
        delete data.overrides[id]; closeEdit(); viewAdmin('Réglages réinitialisés pour « ' + p.name + ' ».');
      }).catch(showEditError);
    });
    document.getElementById('saveEdit').addEventListener('click', function () {
      var promoRaw = document.getElementById('fPromo').value.trim();
      var promo = promoRaw ? Math.round(parseFloat(promoRaw.replace(',', '.')) * 100) : 0;
      if (promoRaw && (!(promo > 0) || promo >= p.priceCentimes)) {
        showEditError(new Error('Le prix promotionnel doit être inférieur au prix du magasin (' + fmtPrice(p.priceCentimes) + ').'));
        return;
      }
      var fields = {
        hidden: document.getElementById('fHidden').checked,
        featured: document.getElementById('fFeatured').checked,
        promoCentimes: promo || 0,
        stockOverride: document.getElementById('fStock').value,
        displayName: document.getElementById('fName').value.trim(),
        displayDesc: document.getElementById('fDesc').value.trim(),
        displayImg: newImg !== null ? newImg : (o.displayImg || ''),
        updatedAt: new Date().toISOString(),
        updatedBy: session.email
      };
      var btn = document.getElementById('saveEdit');
      btn.disabled = true; btn.textContent = 'Enregistrement…';
      fsPatch('siteOverrides/' + encodeURIComponent(id), fields).then(function () {
        data.overrides[id] = Object.assign({ __id: id }, fields);
        closeEdit(); viewAdmin('Réglages enregistrés pour « ' + p.name + ' ».');
      }).catch(function (err) { btn.disabled = false; btn.textContent = 'Enregistrer'; showEditError(err); });
    });
    function showEditError(err) {
      var m = document.getElementById('editMsg');
      m.className = 'msg err';
      m.textContent = 'Échec : ' + (err.message || err) + ' — vérifiez que votre compte est autorisé (onglet Accès).';
    }
  }
  function closeEdit() { document.getElementById('editModal').classList.remove('open'); }
  document.getElementById('editScrim').addEventListener('click', closeEdit);

  function compressImage(file, cb) {
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 900;
      var scale = Math.min(1, max / Math.max(img.width, img.height));
      var canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      cb(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.src = url;
  }

  function viewContent() {
    var c = data.content;
    var zone = document.getElementById('tabZone');
    zone.innerHTML =
    '<div class="card-box"><h2>Page d\'accueil</h2>' +
    '<p class="sub">Le titre et le texte de la grande bannière. Laissez vide pour garder les textes par défaut.</p>' +
    '<div class="msg" id="contentMsg"></div>' +
    '<div class="field"><label for="cTitle">Titre de la bannière</label>' +
      '<input id="cTitle" type="text" placeholder="Votre maison mérite le meilleur" value="' + esc((c.bannerTitle || '').replace(/<[^>]+>/g, '')) + '">' +
      '<p class="hint">Astuce : entourez les mots à mettre en doré avec des astérisques, par exemple : Votre maison mérite *le meilleur*</p></div>' +
    '<div class="field"><label for="cSub">Texte sous le titre</label>' +
      '<textarea id="cSub" rows="3" placeholder="Robinetterie, sanitaire, meubles et accessoires des plus grandes marques…">' + esc(c.bannerSubtitle || '') + '</textarea></div>' +
    '<div class="grid2">' +
      '<div class="field"><label for="cCats">Catégories ajoutées (une par ligne)</label>' +
        '<textarea id="cCats" rows="4" placeholder="Exemple :&#10;Électricité et éclairage">' +
        esc((c.extraCategories || []).map(function (x) { return x.name; }).join('\n')) + '</textarea>' +
        '<p class="hint">En plus des catégories du programme du magasin.</p></div>' +
      '<div class="field"><label for="cBrands">Marques ajoutées (une par ligne)</label>' +
        '<textarea id="cBrands" rows="4" placeholder="Exemple :&#10;Hansgrohe">' +
        esc((c.extraBrands || []).join('\n')) + '</textarea>' +
        '<p class="hint">En plus des marques présentes dans le catalogue.</p></div>' +
    '</div>' +
    '<div class="field"><label>Noms des catégories sur le site</label>' +
      '<p class="hint">Changez le nom affiché sur le site pour chaque catégorie du programme. Laissez vide pour garder le nom du programme. Le programme du magasin n\'est pas modifié.</p>' +
      data.categories.map(function (c) {
        var cur = ((data.content || {}).categoryNames || {})[c.id] || '';
        return '<div class="field"><label for="catName-' + esc(c.id) + '">' + esc(c._origName || c.name) + '</label>' +
          '<input id="catName-' + esc(c.id) + '" type="text" placeholder="' + esc(c._origName || c.name) + '" value="' + esc(cur) + '"></div>';
      }).join('') +
    '</div>' +
    '<button class="btn btn-primary" id="saveContent">Enregistrer la page d\'accueil</button></div>';
    document.getElementById('saveContent').addEventListener('click', function () {
      var titleRaw = document.getElementById('cTitle').value.trim();
      var title = esc(titleRaw).replace(/\*([^*]+)\*/g, '<span class="gold">$1</span>');
      var cats = document.getElementById('cCats').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean)
        .map(function (name) {
          return { id: 'x-' + name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name: name };
        });
      var brands = document.getElementById('cBrands').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      var categoryNames = {};
      data.categories.forEach(function (c) {
        var el = document.getElementById('catName-' + c.id);
        var v = el ? el.value.trim() : '';
        if (v && v !== (c._origName || c.name)) categoryNames[c.id] = v;
      });
      var content = {
        bannerTitle: title,
        bannerSubtitle: document.getElementById('cSub').value.trim(),
        extraCategories: cats,
        extraBrands: brands,
        categoryNames: categoryNames,
        updatedAt: new Date().toISOString(),
        updatedBy: session.email
      };
      var btn = document.getElementById('saveContent');
      btn.disabled = true; btn.textContent = 'Enregistrement…';
      fsPatch('siteMeta/content', { json: JSON.stringify(content) }).then(function () {
        data.content = content;
        viewAdmin('Page d\'accueil mise à jour.');
      }).catch(function (err) {
        btn.disabled = false; btn.textContent = 'Enregistrer la page d\'accueil';
        var m = document.getElementById('contentMsg');
        m.className = 'msg err';
        m.textContent = 'Échec : ' + (err.message || err) + ' — vérifiez que votre compte est autorisé (onglet Accès).';
      });
    });
  }

  function viewAccess() {
    var zone = document.getElementById('tabZone');
    zone.innerHTML =
    '<div class="card-box"><h2>Comptes autorisés</h2>' +
    '<p class="sub">Les e-mails qui peuvent se connecter à ce tableau de bord et modifier le site. Le compte principal du propriétaire a toujours accès. Pour créer un compte (directeur du magasin), créez d\'abord l\'utilisateur dans la console Firebase, puis ajoutez son e-mail ici.</p>' +
    '<div class="msg" id="accessMsg"></div>' +
    '<div class="field"><label for="aEmails">E-mails autorisés (un par ligne)</label>' +
      '<textarea id="aEmails" rows="4" placeholder="directeur@exemple.com">Chargement…</textarea></div>' +
    '<button class="btn btn-primary" id="saveAdmins">Enregistrer les accès</button></div>' +

    '<div class="card-box"><h2>Synchronisation avec le programme du magasin</h2>' +
    '<p class="sub">Le programme du magasin publie automatiquement le catalogue (nom, photo, prix, catégorie, marque, disponibilité) dès qu\'il est connecté à Internet. ' +
    (data.demo ? '<b>État actuel : catalogue pas encore publié</b> (site en démonstration).' : '<b>État actuel : catalogue publié</b> (' + data.products.length + ' produits).') + '</p>' +
    '<p class="sub">Si le code d\'appairage du téléphone du magasin a été régénéré, la publication peut se bloquer : réinitialisez alors la clé de publication ci-dessous, le programme la recréera automatiquement à sa prochaine connexion.</p>' +
    '<button class="btn btn-outline" id="resetKey" style="color:var(--red)">Réinitialiser la clé de publication</button></div>';

    fsGet('sitePrivate/admins', true).then(function (doc) {
      var emails = [];
      if (doc && doc.emailsJson) { try { emails = JSON.parse(doc.emailsJson) || []; } catch (e) {} }
      document.getElementById('aEmails').value = emails.join('\n');
    }).catch(function () {
      document.getElementById('aEmails').value = '';
      var m = document.getElementById('accessMsg');
      m.className = 'msg err';
      m.textContent = 'Lecture des accès impossible avec ce compte (réservé au compte principal).';
    });
    document.getElementById('saveAdmins').addEventListener('click', function () {
      var emails = document.getElementById('aEmails').value.split('\n').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean);
      fsPatch('sitePrivate/admins', { emailsJson: JSON.stringify(emails) }).then(function () {
        viewAdmin('Accès mis à jour.');
      }).catch(function (err) {
        var m = document.getElementById('accessMsg');
        m.className = 'msg err';
        m.textContent = 'Échec : ' + (err.message || err);
      });
    });
    document.getElementById('resetKey').addEventListener('click', function () {
      if (!confirm('Réinitialiser la clé de publication ? Le programme du magasin la recréera à sa prochaine connexion.')) return;
      fsDelete('sitePrivate/publish').then(function () {
        viewAdmin('Clé de publication réinitialisée. Le programme du magasin la recréera automatiquement.');
      }).catch(function (err) {
        var m = document.getElementById('accessMsg');
        m.className = 'msg err';
        m.textContent = 'Échec : ' + (err.message || err);
      });
    });
  }

  if (session && session.idToken && session.expiresAt > Date.now() + 60000) {
    loadData().then(viewAdmin).catch(function () { viewLogin(); });
  } else {
    session = null;
    viewLogin();
  }
})();
