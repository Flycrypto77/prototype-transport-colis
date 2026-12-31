/* Règles métier, sans interface. Chaque opération reçoit l'état `d`, le modifie si elle réussit
   et renvoie { ok, tone, title, text, … }. À reprendre côté serveur pour la version finale. */
(function (root) {
  const ACTIVE = ['open', 'assigned', 'picked_up'];
  const STATUS = { created: 'Créé', in_transit: 'En transit', at_hub: 'En entrepôt', arrived_at_agency: 'En agence', delivered: 'Remis', lost: 'Perdu', cancelled: 'Annulé' };
  const TRIP = { open: 'Disponible', assigned: 'À charger', picked_up: 'En route', delivered: 'Livré, à payer', paid: 'Payé' };
  const PAY = { pending: 'À payer', paid: 'Payé', refunded: 'Remboursé' };
  const METHOD = { cash: 'Espèces', card: 'Carte' };
  /* iso : code du pays sur la carte. dial : indicatif téléphonique. */
  const COUNTRIES = {
    MA: { name: 'Maroc', eu: false, cur: 'MAD', dial: '212', iso: '504' }, FR: { name: 'France', eu: true, cur: 'EUR', dial: '33', iso: '250' },
    BE: { name: 'Belgique', eu: true, cur: 'EUR', dial: '32', iso: '056' }, ES: { name: 'Espagne', eu: true, cur: 'EUR', dial: '34', iso: '724' },
    DE: { name: 'Allemagne', eu: true, cur: 'EUR', dial: '49', iso: '276' }, NL: { name: 'Pays-Bas', eu: true, cur: 'EUR', dial: '31', iso: '528' },
    LU: { name: 'Luxembourg', eu: true, cur: 'EUR', dial: '352', iso: '442' }, GB: { name: 'Royaume-Uni', eu: false, cur: 'GBP', dial: '44', iso: '826' },
    NO: { name: 'Norvège', eu: false, cur: 'NOK', dial: '47', iso: '578' }
  };
  const LATE_DAYS = 7;

  const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const r3 = n => Math.round(n * 1000) / 1000;
  const now = d => d._t || new Date().toISOString();
  const no = (title, text = '') => ({ ok: false, tone: 'err', title, text });
  const yes = (title, text = '', more = {}) => ({ ok: true, tone: 'ok', title, text, ...more });
  const id = p => p + '-' + Math.random().toString(36).slice(2, 10);
  const pad = (n, k) => String(n).padStart(k, '0');

  const agency = (d, i) => d.agencies.find(a => a.id === i);
  const user = (d, i) => d.users.find(u => u.id === i);
  const trip = (d, i) => d.trips.find(t => t.id === i);
  const order = (d, i) => d.orders.find(o => o.id === i);
  const parcel = (d, i) => d.shipments.find(s => s.id === i);
  const parcelsOf = (d, oid) => d.shipments.filter(s => s.order_id === oid);
  const live = (d, oid) => parcelsOf(d, oid).filter(s => s.status !== 'cancelled');
  const digits = t => String(t || '').replace(/\D/g, '');

  /* ---- Prix au kilo, en euros. Chaque pays a son prix : entre deux pays, le plus cher s'applique.
     Chaque agence encaisse dans sa monnaie, au taux de la page Tarifs. ---- */
  const volWeight = (l, w, h) => r2((l * w * h) / 5000);
  function clientPrice(d, from, to, p) {
    const g = d.tariffs.client, vol = volWeight(p.length_cm, p.width_cm, p.height_cm), rate = Math.max(g.kg[from.country], g.kg[to.country]);
    const kg = g.volume ? Math.max(p.weight_kg, vol) : p.weight_kg, price = r2(kg * rate);
    return { price: Math.max(price, g.min), kg, vol, rate, min: price < g.min };
  }
  function proPrice(d, from, to, kg, m3) {
    const p = d.tariffs.pro, sea = (from.country === 'MA') !== (to.country === 'MA');
    return r2((from.is_warehouse_hub || to.is_warehouse_hub ? p.hub : p.direct) + (sea ? p.sea : 0) + kg * p.kg + m3 * p.m3);
  }
  const curOf = a => COUNTRIES[a.country].cur;
  /* Dirhams et couronnes : arrondis à l'unité supérieure. Livres : aux centimes. */
  function local(price, a, fx) {
    const c = curOf(a);
    return c === 'EUR' ? price : c === 'GBP' ? r2(price * fx.GBP) : Math.ceil(r2(price * fx[c]));
  }
  const localSum = (list, a, fx) => r2(list.reduce((n, s) => n + local(s.client_price_paid, a, fx), 0));
  /* Trajets hors Union européenne : les agences de départ et d'arrivée font les formalités de douane. */
  const customs = (from, to) => from.country !== to.country && !(COUNTRIES[from.country].eu && COUNTRIES[to.country].eu);

  /* ---- Où se trouve un colis ? (at_hub sert aussi aux retours en attente dans une agence) ---- */
  function placeOf(s) {
    if (s.status === 'created') return s.origin_agency_id;
    if (s.status === 'at_hub') return s.current_hub_id;
    if (s.status === 'arrived_at_agency') return s.destination_agency_id;
    return null;
  }
  const label = s => (s.returning && !['delivered', 'lost', 'cancelled'].includes(s.status) ? (s.status === 'at_hub' ? 'Retour à expédier' : s.status === 'in_transit' ? 'Retour en transit' : 'Retour en agence') : s.returning && s.status === 'delivered' ? 'Rendu' : STATUS[s.status]);
  const stockOf = (d, a) => d.shipments.filter(s => placeOf(s) === a);
  const linkOf = (d, sid) => d.trip_shipments.find(x => x.shipment_id === sid && !x.scanned_dropoff_at && ACTIVE.includes(trip(d, x.trip_id).status));
  const lottable = (d, a) => stockOf(d, a).filter(s => s.status !== 'arrived_at_agency' && !linkOf(d, s.id));
  const daysHere = s => Math.floor((Date.now() - new Date(s.arrived_at)) / 864e5);
  const late = (d, a) => stockOf(d, a).filter(s => s.status === 'arrived_at_agency' && daysHere(s) >= LATE_DAYS);

  function log(d, s, userId, agencyId, action, note) {
    d.scan_logs.push({ id: id('sc'), shipment_id: s.id, user_id: userId, agency_id: agencyId, action, note: note || '', created_at: now(d) });
  }
  function notify(d, s, event, person, message) {
    d.notifications.push({ id: id('no'), shipment_id: s.id, event, to_phone: person.phone, to_email: person.email || '', message, created_at: now(d) });
  }

  /* ---- Lecture d'un code. Une douchette réglée en QWERTY sur un poste AZERTY envoie
     « COL)éàéè)… » : on retraduit si le code brut est inconnu. ---- */
  const AZ = { 'à': '0', '&': '1', 'é': '2', '"': '3', "'": '4', '(': '5', '-': '6', 'è': '7', '_': '8', 'ç': '9', ')': '-' };
  function lookup(list, field, raw) {
    const t = String(raw || '').trim(), get = c => list.find(s => s[field] === c.toUpperCase());
    return get(t) || get([...t].map(c => AZ[c.toLowerCase()] || c).join(''));
  }
  const find = (d, raw) => lookup(d.shipments, 'tracking_code', raw);
  const findOrder = (d, raw) => lookup(d.orders, 'pickup_token', raw);

  /* ---- Fichier clients ---- */
  const PERSON = ['name', 'phone', 'address', 'postal_code', 'city'];
  function saveCustomer(d, p) {
    const clean = Object.fromEntries([...PERSON, 'email'].map(k => [k, String(p[k] || '').trim()]));
    let c = d.customers.find(x => digits(x.phone) === digits(clean.phone));
    if (c) { for (const k in clean) if (clean[k]) c[k] = clean[k]; } else d.customers.push(c = { id: id('cu'), ...clean, created_at: now(d) });
    return c;
  }
  function searchCustomers(d, q) {
    const t = String(q || '').trim().toLowerCase(), n = digits(q);
    if (t.length < 2) return [];
    return d.customers.filter(c => c.name.toLowerCase().includes(t) || (n.length >= 3 && digits(c.phone).includes(n))).slice(0, 5);
  }
  const usualRecipients = (d, senderId) => [...new Set(d.orders.filter(o => o.sender_id === senderId).map(o => o.recipient_id).reverse())].map(i => d.customers.find(c => c.id === i)).slice(0, 4);

  /* ---- Guichet : un envoi, un ou plusieurs colis, un seul QR code de retrait ---- */
  function pickupToken(d) {
    const L = 'BCDEFGHJKLNPRSTVXY';
    let t;
    do t = 'PK-' + (1000 + Math.floor(Math.random() * 9000)) + '-' + L[Math.floor(Math.random() * L.length)];
    while (d.orders.some(o => o.pickup_token === t));
    return t;
  }
  function createOrder(d, userId, f) {
    const from = agency(d, f.origin_agency_id), to = agency(d, f.destination_agency_id);
    if (!from || !to) return no('Agence manquante', 'Choisissez l’agence d’arrivée.');
    if (from.id === to.id) return no('Trajet impossible', 'Le départ et l’arrivée sont la même agence.');
    if (!f.parcels.length) return no('Ajoutez au moins un colis');
    const a = saveCustomer(d, f.sender), b = saveCustomer(d, f.recipient), year = now(d).slice(0, 4);
    const o = {
      id: id('or'), order_code: `ENV-${year}-${pad(++d.seq.order, 5)}`, pickup_token: pickupToken(d), origin_agency_id: from.id, destination_agency_id: to.id,
      sender_id: a.id, recipient_id: b.id, contents: String(f.contents || '').trim(), declared_value: f.declared_value || 0, fx: { ...d.tariffs.fx },
      payment_status: 'pending', created_by: userId, created_at: now(d)
    };
    d.orders.push(o);
    f.parcels.forEach((p, i) => {
      const q = clientPrice(d, from, to, p), s = {
        id: id('sh'), order_id: o.id, rank: i + 1, count: f.parcels.length, tracking_code: `COL-${year}-${pad(++d.seq.shipment, 6)}`,
        origin_agency_id: from.id, origin_agency_name: from.name, origin_agency_code: from.code, destination_agency_id: to.id, current_hub_id: null, heading_to: null
      };
      for (const k of PERSON) { s['sender_' + k] = String(f.sender[k] || '').trim(); s['recipient_' + k] = String(f.recipient[k] || '').trim(); }
      Object.assign(s, {
        recipient_email: String(f.recipient.email || '').trim(), weight_kg: p.weight_kg, length_cm: p.length_cm, width_cm: p.width_cm, height_cm: p.height_cm, volumetric_weight_kg: q.vol, client_price_paid: q.price,
        status: 'created', returning: false, incident: null, picked_up_by: '', arrived_at: null, delivered_at: null, created_at: now(d)
      });
      d.shipments.push(s); log(d, s, userId, from.id, 'created');
    });
    if (METHOD[f.pay]) payOrder(d, { id: userId, agency_id: from.id }, o.id, f.pay);
    return yes(`${o.order_code} enregistré`, '', { o });
  }

  /* ---- Caisse ---- */
  function due(d, o, a) { return o.payment_status === 'pending' ? localSum(live(d, o.id), a, o.fx) : 0; }
  function payOrder(d, u, oid, method) {
    const o = order(d, oid), a = agency(d, u.agency_id), amount = due(d, o, a);
    if (o.payment_status !== 'pending') return no('Déjà réglé');
    d.payments.push({ id: id('pa'), order_id: o.id, agency_id: a.id, user_id: u.id, method, currency: curOf(a), amount, created_at: now(d) });
    o.payment_status = 'paid';
    return yes(`${o.order_code} payé`, METHOD[method]);
  }

  /* ---- Imprévus ---- */
  function detach(d, s) {
    const l = linkOf(d, s.id);
    if (!l || l.scanned_pickup_at) return;
    const t = trip(d, l.trip_id);
    d.trip_shipments = d.trip_shipments.filter(x => x !== l);
    const rest = tripParcels(d, t.id).map(p => p.s);
    if (!rest.length) d.trips = d.trips.filter(x => x !== t);
    else { Object.assign(t, totals(rest)); if (t.status === 'open') t.carrier_price_pro = proPrice(d, agency(d, t.origin_agency_id), agency(d, t.destination_agency_id), t.total_weight_kg, t.total_volume_m3); if (t.status === 'assigned' && allLoaded(d, t.id)) { t.status = 'picked_up'; t.picked_up_at = now(d); } }
  }
  function cancelParcel(d, u, sid, reason) {
    const s = parcel(d, sid), o = order(d, s.order_id), a = agency(d, s.origin_agency_id);
    if (s.status !== 'created') return no('Trop tard pour annuler', 'Le colis est déjà parti. Demandez un retour à l’agence d’arrivée.');
    if (u.agency_id !== s.origin_agency_id) return no('Seule l’agence de départ peut annuler');
    const l = linkOf(d, sid);
    if (l && trip(d, l.trip_id).status !== 'open') return no('Lot déjà pris', 'Un transporteur a accepté ce lot. Contactez-le d’abord.');
    detach(d, s); s.status = 'cancelled'; log(d, s, u.id, a.id, 'cancelled', reason);
    let text = 'Rien à rembourser.';
    if (o.payment_status === 'paid') {
      const p = d.payments.find(x => x.order_id === o.id && x.amount > 0), at = agency(d, p.agency_id), amount = local(s.client_price_paid, at, o.fx);
      d.payments.push({ id: id('pa'), order_id: o.id, agency_id: a.id, user_id: u.id, method: p.method, currency: p.currency, amount: -amount, created_at: now(d) });
      if (!live(d, o.id).length) o.payment_status = 'refunded';
      text = `À rembourser au client : ${String(amount).replace('.', ',')} ${{ EUR: '€', MAD: 'DH', GBP: '£', NOK: 'kr' }[p.currency]} (${METHOD[p.method].toLowerCase()}).`;
    }
    return yes(`${s.tracking_code} annulé`, text, { s });
  }
  function editContact(d, u, sid, who, f) {
    const s = parcel(d, sid), o = order(d, s.order_id);
    if (!f.name.trim() || digits(f.phone).length < 8) return no('Nom et téléphone nécessaires');
    if (['delivered', 'cancelled'].includes(s.status)) return no('Ce colis est clos');
    for (const x of live(d, o.id)) if (x.status !== 'delivered') { for (const k of PERSON) x[`${who}_${k}`] = String(f[k] || '').trim(); if (who === 'recipient') x.recipient_email = String(f.email || '').trim(); }
    o[who + '_id'] = saveCustomer(d, f).id; log(d, s, u.id, u.agency_id, 'edited');
    return yes('Coordonnées corrigées', s.status === 'created' ? 'Réimprimez l’étiquette si elle est déjà collée.' : 'L’étiquette collée garde les anciennes coordonnées.');
  }
  function report(d, u, sid, type, note) {
    const s = parcel(d, sid);
    if (['delivered', 'cancelled', 'lost'].includes(s.status)) return no('Ce colis est clos');
    if (type === 'refused' || type === 'unclaimed') return sendBack(d, u, sid, type, note);
    if (type === 'lost') { detach(d, s); s.status = 'lost'; s.current_hub_id = null; s.heading_to = null; }
    s.incident = { type, note: note.trim(), at: now(d) };
    log(d, s, u.id, u.agency_id, type, note.trim());
    return { ...yes(type === 'lost' ? 'Colis déclaré perdu' : 'Dommage signalé', 'Visible par l’administrateur.'), tone: 'warn' };
  }
  function sendBack(d, u, sid, type, note) {
    const s = parcel(d, sid), o = order(d, s.order_id);
    if (s.returning) return no('Ce colis est déjà un retour');
    if (s.status !== 'arrived_at_agency' || s.destination_agency_id !== u.agency_id) return no('Retour impossible ici', 'Le retour se décide à l’agence d’arrivée, quand le colis y est en stock.');
    Object.assign(s, { returning: true, status: 'at_hub', current_hub_id: u.agency_id, destination_agency_id: o.origin_agency_id, arrived_at: null, incident: { type, note: (note || '').trim(), at: now(d) } });
    log(d, s, u.id, u.agency_id, type, note);
    notify(d, s, 'parcel.returning', { phone: s.sender_phone }, `Votre colis ${s.tracking_code} n’a pas été remis. Il revient à l’agence ${agency(d, o.origin_agency_id).name}.`);
    return yes('Retour à l’expéditeur', `Imprimez la nouvelle étiquette, puis ajoutez le colis à un lot vers ${agency(d, o.origin_agency_id).code}.`, { s });
  }
  function foundHere(d, u, sid) {
    const s = parcel(d, sid);
    if (s.status !== 'lost') return no('Ce colis n’est pas perdu');
    const home = s.destination_agency_id === u.agency_id, start = s.origin_agency_id === u.agency_id && !s.returning;
    s.status = home ? 'arrived_at_agency' : start ? 'created' : 'at_hub'; s.current_hub_id = home || start ? null : u.agency_id; if (home) s.arrived_at = now(d);
    s.incident = null; log(d, s, u.id, u.agency_id, 'found');
    return yes('Colis retrouvé', 'Il est de nouveau dans votre stock.');
  }
  function closeIncident(d, sid) { parcel(d, sid).incident = null; return yes('Incident clos'); }

  /* ---- Lots ---- */
  const m3 = s => (s.length_cm * s.width_cm * s.height_cm) / 1e6;
  function totals(list) {
    return { parcel_count: list.length, total_weight_kg: r2(list.reduce((n, s) => n + s.weight_kg, 0)), total_volume_m3: r3(list.reduce((n, s) => n + m3(s), 0)) };
  }
  const tripParcels = (d, tid) => d.trip_shipments.filter(x => x.trip_id === tid).map(x => ({ x, s: parcel(d, x.shipment_id) }));
  function createTrip(d, fromId, toId, ids) {
    const from = agency(d, fromId), to = agency(d, toId), list = lottable(d, fromId).filter(s => ids.includes(s.id));
    if (!list.length) return no('Aucun colis sélectionné');
    if (!to || from.id === to.id) return no('Choisissez un lieu d’arrivée différent du départ');
    const bad = to.is_warehouse_hub ? null : list.find(s => s.destination_agency_id !== to.id);
    if (bad) return no('Destination incompatible', `${bad.tracking_code} va à ${agency(d, bad.destination_agency_id).code}, pas à ${to.code}.`);
    const t = totals(list), tr = {
      id: id('tr'), trip_code: `LOT-${now(d).slice(0, 4)}-${pad(++d.seq.trip, 4)}`, carrier_id: null, origin_agency_id: from.id, destination_agency_id: to.id, ...t,
      carrier_price_pro: proPrice(d, from, to, t.total_weight_kg, t.total_volume_m3), status: 'open', receiver: '', note: '', picked_up_at: null, delivered_at: null, paid_at: null, created_at: now(d)
    };
    d.trips.push(tr);
    list.forEach(s => d.trip_shipments.push({ trip_id: tr.id, shipment_id: s.id, scanned_pickup_at: null, scanned_dropoff_at: null }));
    return yes(`${tr.trip_code} publié`, `${t.parcel_count} colis vers ${to.code}, visible dans la bourse.`, { t: tr });
  }
  function cancelTrip(d, tid) {
    const t = trip(d, tid);
    if (t.status !== 'open') return no('Lot déjà pris', 'Un transporteur a accepté ce lot.');
    d.trips = d.trips.filter(x => x.id !== tid); d.trip_shipments = d.trip_shipments.filter(x => x.trip_id !== tid);
    return yes(`${t.trip_code} annulé`, 'Les colis sont de nouveau libres.');
  }
  function takeTrip(d, tid, carrierId) {
    const t = trip(d, tid);
    if (!t || t.status !== 'open') return no('Lot indisponible', 'Il vient d’être pris par un autre transporteur.');
    t.status = 'assigned'; t.carrier_id = carrierId;
    return yes(`${t.trip_code} est à vous`, 'Retrouvez-le dans votre tournée.');
  }
  function releaseTrip(d, tid, carrierId) {
    const t = trip(d, tid);
    if (t.carrier_id !== carrierId || t.status !== 'assigned') return no('Action impossible');
    if (tripParcels(d, tid).some(p => p.x.scanned_pickup_at)) return no('Chargement commencé', 'Le lot ne peut plus être rendu.');
    t.status = 'open'; t.carrier_id = null;
    return yes(`${t.trip_code} rendu à la bourse`);
  }
  const allLoaded = (d, tid) => tripParcels(d, tid).every(p => p.x.scanned_pickup_at);
  function load(d, s, link, userId) {
    const t = trip(d, link.trip_id), at = placeOf(s);
    link.scanned_pickup_at = now(d); s.status = 'in_transit'; s.current_hub_id = null; s.heading_to = t.destination_agency_id;
    log(d, s, userId, at, 'pickup_scan');
    if (allLoaded(d, t.id)) { t.status = 'picked_up'; t.picked_up_at = now(d); }
    return t;
  }
  function carrierLoad(d, tid, carrierId, code) {
    const t = trip(d, tid), s = find(d, code);
    if (t.carrier_id !== carrierId || t.status !== 'assigned') return no('Chargement fermé pour ce lot');
    if (!s) return no('Code inconnu', String(code).trim());
    const link = d.trip_shipments.find(x => x.trip_id === tid && x.shipment_id === s.id);
    if (!link) return no('Pas dans ce lot', `${s.tracking_code} ne fait pas partie de ${t.trip_code}. Ne le chargez pas.`);
    if (link.scanned_pickup_at) return { ok: false, tone: 'warn', title: 'Déjà chargé', text: s.tracking_code };
    load(d, s, link, carrierId);
    return yes('Colis chargé', s.tracking_code);
  }
  function departPartial(d, tid, carrierId) {
    const t = trip(d, tid), ps = tripParcels(d, tid), on = ps.filter(p => p.x.scanned_pickup_at);
    if (t.carrier_id !== carrierId || t.status !== 'assigned' || !on.length) return no('Scannez au moins un colis');
    const left = ps.length - on.length;
    d.trip_shipments = d.trip_shipments.filter(x => x.trip_id !== tid || x.scanned_pickup_at);
    Object.assign(t, totals(on.map(p => p.s)), { status: 'picked_up', picked_up_at: now(d), note: `Départ avec ${left} colis en moins` });
    return { ...yes('Départ enregistré', `${left} colis non chargés restent en stock au départ.`), tone: 'warn' };
  }
  function carrierDrop(d, tid, carrierId, code) {
    const t = trip(d, tid), s = find(d, code);
    if (t.carrier_id !== carrierId || t.status !== 'picked_up') return no('Dépôt fermé pour ce lot');
    if (!s) return no('Code inconnu', String(code).trim());
    const link = d.trip_shipments.find(x => x.trip_id === tid && x.shipment_id === s.id);
    if (!link) return no('Pas dans ce lot', s.tracking_code);
    if (link.scanned_dropoff_at) return { ok: false, tone: 'warn', title: 'Déjà déposé', text: s.tracking_code };
    link.scanned_dropoff_at = now(d);
    return yes('Colis déposé', s.tracking_code);
  }
  function validateDrop(d, tid, carrierId, receiver, note) {
    const t = trip(d, tid), miss = tripParcels(d, tid).filter(p => !p.x.scanned_dropoff_at).length;
    if (t.carrier_id !== carrierId || t.status !== 'picked_up') return no('Action impossible');
    if (!receiver.trim()) return no('Indiquez qui a réceptionné les colis');
    if (miss && !note.trim()) return no(`${miss} colis non scannés`, 'Expliquez l’écart dans le commentaire pour valider.');
    Object.assign(t, { status: 'delivered', delivered_at: now(d), receiver: receiver.trim(), note: [t.note, miss ? `${miss} colis non scannés au dépôt` : '', note.trim()].filter(Boolean).join('. ') });
    return yes('Dépôt validé', `${t.trip_code} passe en facturation.`);
  }
  function payTrip(d, tid) {
    const t = trip(d, tid);
    if (t.status !== 'delivered') return no('La mission n’est pas livrée');
    t.status = 'paid'; t.paid_at = now(d);
    return yes(`${t.trip_code} payé`);
  }

  /* ---- Scans en agence et en entrepôt ---- */
  const low = s => label(s).toLowerCase();
  function scanDeparture(d, u, code) {
    const s = find(d, code);
    if (!s) return no('Code inconnu', String(code).trim());
    if (placeOf(s) !== u.agency_id) return { ...no('Pas dans votre stock', `${s.tracking_code} : ${low(s)}.`), s };
    if (s.status === 'arrived_at_agency') return { ...no('Colis à remettre au client', 'Il est arrivé à destination : utilisez le scan de retrait.'), s };
    const link = linkOf(d, s.id);
    if (link) {
      const t = trip(d, link.trip_id);
      if (t.status === 'open') return { ...no('Lot sans transporteur', `${s.tracking_code} attend dans ${t.trip_code}.`), s };
      load(d, s, link, u.id);
      return yes('Sorti du stock', `Chargé dans ${t.trip_code}.`, { s });
    }
    const at = placeOf(s);
    s.status = 'in_transit'; s.current_hub_id = null; s.heading_to = s.destination_agency_id;
    log(d, s, u.id, at, 'pickup_scan');
    return yes('Sorti du stock', 'Départ hors lot, en transit.', { s });
  }
  function drop(d, s) {
    const l = d.trip_shipments.find(x => x.shipment_id === s.id && x.scanned_pickup_at && !x.scanned_dropoff_at);
    if (l) l.scanned_dropoff_at = now(d);
  }
  function scanHub(d, u, code) {
    const s = find(d, code), hub = agency(d, u.agency_id);
    if (!s) return no('Code inconnu', String(code).trim());
    if (s.status === 'at_hub' && s.current_hub_id === hub.id) return { ok: false, tone: 'warn', title: 'Déjà en stock ici', text: 'Voici où l’envoyer.', s, dispatch: true };
    if (s.status !== 'in_transit') return { ...no('Colis non attendu', `Son statut est « ${low(s)} ». Il doit d’abord être scanné au départ.`), s };
    const odd = s.heading_to !== hub.id && s.heading_to !== s.destination_agency_id;
    drop(d, s); s.status = 'at_hub'; s.current_hub_id = hub.id; s.heading_to = null;
    log(d, s, u.id, hub.id, 'hub_scan');
    return { ...yes('Entré en entrepôt', odd ? 'Ce colis était attendu dans un autre entrepôt.' : '', { s, dispatch: true }), tone: odd ? 'warn' : 'ok' };
  }
  function scanArrival(d, u, code) {
    const s = find(d, code), a = agency(d, u.agency_id);
    if (!s) return no('Code inconnu', String(code).trim());
    if (s.status === 'arrived_at_agency' && s.destination_agency_id === a.id) return { ok: false, tone: 'warn', title: 'Déjà en stock', text: s.tracking_code, s };
    if (s.destination_agency_id !== a.id) return { ...no('Mauvaise agence', `Ce colis va à ${agency(d, s.destination_agency_id).code}. Ne le rentrez pas en stock.`), s };
    if (s.status !== 'in_transit') return { ...no('Colis non attendu', `Son statut est « ${low(s)} ». Il doit d’abord être scanné au départ.`), s };
    drop(d, s); s.status = 'arrived_at_agency'; s.arrived_at = now(d); s.heading_to = null;
    log(d, s, u.id, a.id, 'arrival_scan');
    notify(d, s, 'parcel.arrived', s.returning ? { phone: s.sender_phone } : { phone: s.recipient_phone, email: s.recipient_email }, arrivalText(d, s));
    const all = live(d, s.order_id), here = all.filter(x => x.status === 'arrived_at_agency').length;
    return yes('Entré en stock', all.length > 1 ? `${here} colis arrivés sur ${all.length} pour ${owner(s)}.` : `Pour ${owner(s)}.`, { s, arrived: true });
  }
  const owner = s => (s.returning ? s.sender_name : s.recipient_name);
  const arrivalText = (d, s) => `Votre colis ${s.tracking_code} est ${s.returning ? 'revenu' : 'arrivé'} à l’agence ${agency(d, s.destination_agency_id).name}. Présentez votre QR code personnel pour le retirer.`;
  /* Lien WhatsApp prérempli : l'agent vérifie puis envoie lui-même. */
  function whatsapp(d, s) {
    const back = s.returning, raw = String(back ? s.sender_phone : s.recipient_phone).trim(), a = agency(d, order(d, s.order_id)[back ? 'origin_agency_id' : 'destination_agency_id']);
    const n = raw.startsWith('+') ? digits(raw) : raw.startsWith('00') ? digits(raw).slice(2) : COUNTRIES[a.country].dial + digits(raw).replace(/^0/, '');
    const text = s.status === 'arrived_at_agency' ? arrivalText(d, s) : `Votre colis ${s.tracking_code} : ${low(s)}. Agence de retrait : ${agency(d, s.destination_agency_id).name}.`;
    return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
  }
  function checkPickup(d, u, code) {
    const o = findOrder(d, code);
    if (!o) return find(d, code) ? no('C’est l’étiquette du colis', 'Demandez au client son QR code personnel, celui de son reçu ou de sa page de suivi.') : no('QR code de retrait inconnu', String(code).trim());
    const all = live(d, o.id), left = all.filter(s => s.status !== 'delivered');
    if (!all.length) return no('Envoi annulé', o.order_code);
    if (!left.length) return no('Déjà remis', `${o.order_code} a déjà été retiré. Ce QR code n’est plus valable.`);
    const here = left.filter(s => s.status === 'arrived_at_agency' && s.destination_agency_id === u.agency_id);
    if (!here.length) {
      const away = left.find(s => s.destination_agency_id !== u.agency_id);
      return away ? no('Mauvaise agence', `Ce colis se retire à ${agency(d, away.destination_agency_id).name}.`) : no('Pas encore arrivé', `${left[0].tracking_code} : ${low(left[0])}.`);
    }
    return yes('QR code valide', '', { o, here, wait: left.length - here.length });
  }
  function confirmPickup(d, u, code, who) {
    const c = checkPickup(d, u, code);
    if (!c.ok) return c;
    if (c.o.payment_status === 'pending') return no('Paiement à encaisser', 'Encaissez avant de remettre le colis.');
    if (!String(who || '').trim()) return no('Indiquez qui retire le colis');
    c.here.forEach(s => { s.status = 'delivered'; s.delivered_at = now(d); s.picked_up_by = who.trim(); log(d, s, u.id, u.agency_id, 'client_pickup', 'Remis à ' + who.trim()); });
    return yes(c.here.length > 1 ? `${c.here.length} colis remis` : 'Colis remis', `Sortis du stock, remis à ${who.trim()}.`);
  }

  /* ---- Vues filtrées par rôle : seuls ces champs sortent. ---- */
  const place = a => ({ id: a.id, name: a.name, code: a.code, country: a.country, is_warehouse_hub: a.is_warehouse_hub, address: a.address, postal_code: a.postal_code, city: a.city, phone: a.phone, hours: a.hours });
  function carrierTrips(d, carrierId) {
    return d.trips.filter(t => t.status === 'open' || t.carrier_id === carrierId).map(t => ({
      id: t.id, trip_code: t.trip_code, status: t.status, from: place(agency(d, t.origin_agency_id)), to: place(agency(d, t.destination_agency_id)),
      parcel_count: t.parcel_count, total_weight_kg: t.total_weight_kg, total_volume_m3: t.total_volume_m3, carrier_price_pro: t.carrier_price_pro,
      created_at: t.created_at, picked_up_at: t.picked_up_at, delivered_at: t.delivered_at, paid_at: t.paid_at, receiver: t.receiver, note: t.note,
      parcels: t.status === 'open' ? [] : tripParcels(d, t.id).map(({ x, s }) => ({ tracking_code: s.tracking_code, weight_kg: s.weight_kg, dims: `${s.length_cm} × ${s.width_cm} × ${s.height_cm} cm`, up: x.scanned_pickup_at, down: x.scanned_dropoff_at }))
    }));
  }
  /* Le numéro de suivi est imprimé sur le colis : il donne le statut, jamais le QR de retrait. */
  function publicView(d, code) {
    const o = findOrder(d, code), one = o ? null : find(d, code), list = o ? live(d, o.id) : one ? [one] : [];
    if (!list.length) return null;
    const here = o && list.find(s => s.status === 'arrived_at_agency'), ref = here || list.find(s => s.status !== 'delivered') || list[0], to = agency(d, ref.destination_agency_id);
    return {
      private: !!o, from: ref.origin_agency_name, to: place(to), recipient_name: o ? owner(ref) : null, pickup_token: here ? o.pickup_token : null,
      due: o && o.payment_status === 'pending' ? { amount: due(d, o, to), cur: curOf(to) } : null,
      parcels: list.map(s => ({
        id: s.id, tracking_code: s.tracking_code, status: s.status, label: label(s), returning: s.returning, weight_kg: s.weight_kg,
        events: d.scan_logs.filter(l => l.shipment_id === s.id && EVENTS.includes(l.action)).map(l => ({ action: l.action, at: l.created_at, where: (agency(d, l.agency_id) || {}).name || '' })).reverse()
      }))
    };
  }
  const EVENTS = ['created', 'pickup_scan', 'hub_scan', 'arrival_scan', 'client_pickup', 'cancelled', 'lost', 'found', 'refused', 'unclaimed'];

  /* ---- Suivi des flux et marges : le coût d'un lot est réparti au prorata du poids ---- */
  function flows(d) {
    const m = {};
    for (const s of d.shipments) if (s.status === 'in_transit') {
      const l = d.scan_logs.filter(x => x.shipment_id === s.id && x.action === 'pickup_scan').pop(), k = l.agency_id + '>' + s.heading_to;
      (m[k] ||= { from: l.agency_id, to: s.heading_to, n: 0 }).n++;
    }
    return Object.values(m);
  }
  function costs(d) {
    const c = {};
    for (const t of d.trips) {
      if (t.status === 'open') continue;
      const ps = tripParcels(d, t.id), kg = ps.reduce((n, p) => n + p.s.weight_kg, 0) || 1;
      ps.forEach(p => { c[p.s.id] = (c[p.s.id] || 0) + t.carrier_price_pro * p.s.weight_kg / kg; });
    }
    return c;
  }

  /* ---- Jeu de démonstration, produit par les vraies opérations.
     Les numéros de téléphone sont fictifs ou trop courts pour joindre quelqu'un. ---- */
  function seed() {
    const A = (i, name, code, hub, address, postal_code, city, country, phone, hours) => ({ id: i, name, code, is_warehouse_hub: hub, address, postal_code, city, country, phone, hours });
    const d = {
      v: 3, seq: { shipment: 117, trip: 0, order: 80 },
      agencies: [
        A('a1', 'Paris Est', 'AG-01', false, '14 rue de la Démonstration', '75011', 'Paris', 'FR', '01 99 00 10 01', 'Lun–Sam 9h–19h'),
        A('a2', 'Casablanca Centre', 'AG-02', false, '28 boulevard de l’Exemple', '20000', 'Casablanca', 'MA', '+212 500 00 02', 'Lun–Sam 9h–19h'),
        A('a3', 'Bruxelles Midi', 'AG-03', false, '7 rue du Modèle', '1060', 'Bruxelles', 'BE', '+32 2 000 03', 'Lun–Sam 9h–18h'),
        A('a4', 'Barcelone Nord', 'AG-04', false, '31 calle Ejemplo', '08018', 'Barcelone', 'ES', '+34 900 00 04', 'Lun–Sam 9h–19h'),
        A('a5', 'Agadir Souss', 'AG-05', false, '3 avenue du Prototype', '80000', 'Agadir', 'MA', '+212 500 00 05', 'Lun–Sam 9h–19h'),
        A('a6', 'Francfort Main', 'AG-06', false, '12 Beispielstrasse', '60311', 'Francfort', 'DE', '+49 69 000 06', 'Lun–Sam 9h–18h'),
        A('a7', 'Amsterdam West', 'AG-07', false, '5 Voorbeeldstraat', '1055', 'Amsterdam', 'NL', '+31 20 000 07', 'Lun–Sam 9h–18h'),
        A('a8', 'Luxembourg Gare', 'AG-08', false, '9 rue du Spécimen', '1616', 'Luxembourg', 'LU', '+352 00 00 08', 'Lun–Ven 9h–18h'),
        A('a9', 'Londres Sud', 'AG-09', false, '21 Sample Street', 'SE1', 'Londres', 'GB', '+44 20 7946 0009', 'Lun–Sam 9h–18h'),
        A('a10', 'Oslo Centre', 'AG-10', false, '3 Eksempelgata', '0150', 'Oslo', 'NO', '+47 00 00 10', 'Lun–Ven 9h–17h'),
        A('h1', 'Entrepôt Tanger', 'HUB-01', true, 'Zone logistique, quai 3', '90000', 'Tanger', 'MA', '+212 500 00 01', 'Lun–Sam 6h–22h')
      ],
      users: [
        { id: 'u0', role: 'admin', name: 'Admin démo', email: 'admin@exemple.fr', phone: '', agency_id: null, company_name: null },
        ...[['u1', 'Paris', 'a1'], ['u2', 'Casablanca', 'a2'], ['u3', 'entrepôt', 'h1'], ['u4', 'Bruxelles', 'a3'], ['u5', 'Barcelone', 'a4'], ['u6', 'Agadir', 'a5'], ['u7', 'Francfort', 'a6'], ['u8', 'Amsterdam', 'a7'], ['u9', 'Luxembourg', 'a8'], ['u10', 'Londres', 'a9'], ['u11', 'Oslo', 'a10']].map(([i, n, a]) => ({ id: i, role: 'agent', name: 'Agent ' + n, email: '', phone: '', agency_id: a, company_name: null })),
        { id: 'c1', role: 'carrier', name: 'Transporteur démo', email: 'pro@exemple.fr', phone: '06 39 98 40 04', agency_id: null, company_name: 'Transports Exemple' }
      ],
      tariffs: {
        fx: { MAD: 10.95, GBP: 0.84, NOK: 10.7 },
        client: { kg: { MA: 2, ES: 2, FR: 2, BE: 2, DE: 2, NL: 3, LU: 3, GB: 4, NO: 4 }, min: 0, volume: false },
        todo: ['NL', 'LU', 'GB', 'NO'],
        pro: { hub: 3, direct: 6, sea: 4, kg: 0.35, m3: 5 }
      },
      customers: [], orders: [], payments: [], shipments: [], trips: [], trip_shipments: [], scan_logs: [], notifications: []
    };
    const T0 = Date.now(), at = h => { d._t = new Date(T0 - h * 36e5).toISOString(); };
    const phone = { FR: n => `06 39 98 ${n} ${n}`, MA: n => `+212 600 00 ${n}`, BE: n => `+32 470 00 ${n}`, ES: n => `+34 600 00 ${n}` };
    const agent = i => d.users.find(u => u.agency_id === i), who = {};
    let n = 10;
    const P = (name, a) => who[name] ||= (n++, { name, phone: phone[a.country](n), address: `${n} rue de l’Exemple`, postal_code: a.postal_code, city: a.city });
    const mk = (h, from, to, a, b, parcels, contents, value, pay = 'cash') => {
      at(h); const F = agency(d, from), G = agency(d, to);
      const r = createOrder(d, agent(from).id, { origin_agency_id: from, destination_agency_id: to, sender: P(a, F), recipient: P(b, G), contents, declared_value: value, pay, parcels: parcels.map(([weight_kg, length_cm, width_cm, height_cm]) => ({ weight_kg, length_cm, width_cm, height_cm })) });
      return parcelsOf(d, r.o.id);
    };
    const run = (h, list, from, to, state) => {
      at(h); const t = createTrip(d, from, to, list.map(s => s.id)).t;
      if (state === 'open') return t;
      at(h - 1); takeTrip(d, t.id, 'c1');
      at(h - 2); list.forEach(s => carrierLoad(d, t.id, 'c1', s.tracking_code)); return t;
    };
    const end = (h, t, list, scan) => {
      const a = agency(d, t.destination_agency_id);
      at(h); list.forEach(s => carrierDrop(d, t.id, 'c1', s.tracking_code)); validateDrop(d, t.id, 'c1', agent(a.id).name, '');
      at(h - 0.5); list.forEach(s => scan(d, agent(a.id), s.tracking_code));
    };
    const old = mk(400, 'a1', 'a2', 'Claire Morel', 'Hassan Alaoui', [[3.2, 35, 25, 20]], 'Vêtements', 60);
    const t0 = run(396, old, 'a1', 'h1'); end(330, t0, old, scanHub); const t1 = run(320, old, 'h1', 'a2'); end(300, t1, old, scanArrival);
    const fam = mk(200, 'a1', 'a2', 'Youssef Amrani', 'Khadija Amrani', [[12.5, 60, 40, 40], [7.4, 45, 35, 30]], 'Vêtements, jouets', 110, 'card'), solo = mk(199, 'a1', 'a2', 'Marc Petit', 'Sofia Bennani', [[1.6, 30, 20, 12]], 'Livres', 30, 'later');
    const B = [...fam, ...solo], t2 = run(196, B, 'a1', 'h1'); end(130, t2, B, scanHub); const t3 = run(120, B, 'h1', 'a2'); end(100, t3, B, scanArrival);
    at(90); payTrip(d, t0.id); payTrip(d, t1.id); payTrip(d, t2.id);
    const done = mk(198, 'a3', 'a5', 'Nadia Roussel', 'Rachid Oufkir', [[8.9, 50, 35, 30]], 'Matériel scolaire', 70), t4 = run(190, done, 'a3', 'h1'); end(128, t4, done, scanHub);
    const t5 = run(118, done, 'h1', 'a5'); end(96, t5, done, scanArrival); at(70); confirmPickup(d, agent('a5'), order(d, done[0].order_id).pickup_token, 'Rachid Oufkir');
    const C = [...mk(100, 'a1', 'a2', 'Librairie du Port', 'Imane Tazi', [[4.8, 40, 30, 15]], 'Livres', 45), ...mk(99, 'a4', 'a5', 'Carmen Ruiz', 'Omar Belkacem', [[6.1, 45, 30, 25], [9.3, 50, 40, 30]], 'Chaussures, vêtements', 150)];
    at(96); C.forEach(s => scanDeparture(d, agent(s.origin_agency_id), s.tracking_code)); at(30); C.forEach(s => scanHub(d, agent('h1'), s.tracking_code));
    run(20, C.slice(0, 1), 'h1', 'a2');
    const E = mk(60, 'a2', 'a1', 'Salma Idrissi', 'Karim Haddad', [[5.5, 40, 40, 25]], 'Artisanat, épices', 40);
    at(50); scanDeparture(d, agent('a2'), E[0].tracking_code); parcel(d, E[0].id).heading_to = 'h1';
    const F = [...mk(9, 'a1', 'a2', 'Youssef Amrani', 'Khadija Amrani', [[15.8, 60, 45, 35], [6.2, 45, 30, 25]], 'Vêtements, vaisselle', 140), ...mk(8, 'a1', 'a5', 'Sarah Klein', 'Yanis Tahiri', [[2.9, 35, 25, 15]], 'Cosmétiques', 55, 'card')];
    run(7, F, 'a1', 'h1', 'open');
    mk(3, 'a1', 'a2', 'Bruno Leroy', 'Meryem Chraibi', [[9.3, 50, 40, 30]], 'Petit électroménager', 90);
    mk(1.2, 'a1', 'a3', 'Élise Fontaine', 'David Meyer', [[1.1, 25, 18, 10]], '', 0, 'later');
    delete d._t;
    return d;
  }

  /* Garde les essais faits avec la version précédente : nouveaux tarifs et nouveaux sites en plus. */
  function migrate(d) {
    if (d?.v === 3) return d;
    if (d?.v !== 2 || d.agencies.some(a => !COUNTRIES[a.country])) return seed();
    const s = seed();
    d.tariffs = s.tariffs; d.v = 3;
    d.orders.forEach(o => { o.fx = { ...s.tariffs.fx, MAD: o.rate }; delete o.rate; });
    for (const a of s.agencies) if (!d.agencies.some(x => x.id === a.id)) {
      let n = +a.code.slice(3), code = a.code;
      while (d.agencies.some(x => x.code === code)) code = 'AG-' + pad(++n, 2);
      d.agencies.push({ ...a, code }); d.users.push(s.users.find(u => u.agency_id === a.id));
    }
    return d;
  }

  root.Core = {
    ACTIVE, STATUS, TRIP, PAY, METHOD, COUNTRIES, LATE_DAYS, r2, digits, agency, user, trip, order, parcel, parcelsOf, live, volWeight, clientPrice, proPrice, curOf, local, localSum, customs, label, owner, placeOf, stockOf, linkOf, lottable, late, daysHere, totals, tripParcels, find, findOrder,
    searchCustomers, usualRecipients, createOrder, due, payOrder, cancelParcel, editContact, report, foundHere, closeIncident, createTrip, cancelTrip, takeTrip, releaseTrip, carrierLoad, departPartial, carrierDrop, validateDrop, payTrip,
    scanDeparture, scanHub, scanArrival, whatsapp, checkPickup, confirmPickup, carrierTrips, publicView, flows, costs, seed, migrate
  };
})(globalThis);
