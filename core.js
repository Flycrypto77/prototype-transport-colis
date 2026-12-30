/* Règles métier, sans interface. Chaque opération reçoit l'état `d`, le modifie si elle réussit
   et renvoie { ok, tone, title, text, … }. À reprendre côté serveur pour la version finale. */
(function (root) {
  const ACTIVE = ['open', 'assigned', 'picked_up'];
  const STATUS = {
    created: 'Créé', in_transit: 'En transit', at_hub: 'En entrepôt',
    arrived_at_agency: 'En agence', delivered: 'Remis'
  };
  const TRIP = { open: 'Disponible', assigned: 'À charger', picked_up: 'En route', delivered: 'Livré, à payer', paid: 'Payé' };
  const PAY = { pending: 'À payer', paid: 'Payé', refunded: 'Remboursé' };

  const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const r3 = n => Math.round(n * 1000) / 1000;
  const now = d => d._t || new Date().toISOString();
  const no = (title, text = '') => ({ ok: false, tone: 'err', title, text });
  const id = p => p + '-' + Math.random().toString(36).slice(2, 10);

  const agency = (d, i) => d.agencies.find(a => a.id === i);
  const user = (d, i) => d.users.find(u => u.id === i);
  const trip = (d, i) => d.trips.find(t => t.id === i);

  /* ---- Prix ---- */
  const volWeight = (l, w, h) => r2((l * w * h) / 5000);
  const zone = (a, b) => (a.postal_code.slice(0, 2) === b.postal_code.slice(0, 2) ? 'local' : 'national');
  function clientPrice(d, from, to, p) {
    const vol = volWeight(p.length_cm, p.width_cm, p.height_cm);
    const kg = Math.max(p.weight_kg, vol), z = zone(from, to), g = d.tariffs.client;
    const row = g.rows.find(r => kg <= r.max);
    const last = g.rows[g.rows.length - 1];
    const price = row ? row[z] : last[z] + Math.ceil(kg - last.max) * g.extra[z];
    return { price: r2(price), kg, vol, zone: z };
  }
  function proPrice(d, from, to, kg, m3) {
    const p = d.tariffs.pro;
    const base = from.is_warehouse_hub || to.is_warehouse_hub ? p.hub : p.direct;
    return r2(base + kg * p.kg + m3 * p.m3);
  }

  /* ---- Où se trouve un colis ? ---- */
  function placeOf(s) {
    if (s.status === 'created') return s.origin_agency_id;
    if (s.status === 'at_hub') return s.current_hub_id;
    if (s.status === 'arrived_at_agency') return s.destination_agency_id;
    return null;
  }
  const stockOf = (d, agencyId) => d.shipments.filter(s => placeOf(s) === agencyId);
  const linkOf = (d, sid) => d.trip_shipments.find(x => x.shipment_id === sid && !x.scanned_dropoff_at && ACTIVE.includes(trip(d, x.trip_id).status));
  const lottable = (d, agencyId) => stockOf(d, agencyId).filter(s => s.status !== 'arrived_at_agency' && !linkOf(d, s.id));
  const expectedAt = (d, agencyId) => d.shipments.filter(s => s.status === 'in_transit' && s.heading_to === agencyId);

  function log(d, s, userId, agencyId, action) {
    d.scan_logs.push({ id: id('sc'), shipment_id: s.id, user_id: userId, agency_id: agencyId, action, created_at: now(d) });
  }

  /* ---- Lecture d'un code. Une douchette réglée en QWERTY sur un poste AZERTY envoie
     « COL)éàéè)… » : on retraduit si le code brut est inconnu. ---- */
  const AZ = { 'à': '0', '&': '1', 'é': '2', '"': '3', "'": '4', '(': '5', '-': '6', 'è': '7', '_': '8', 'ç': '9', ')': '-' };
  function find(d, raw, field) {
    const t = String(raw || '').trim();
    const get = c => d.shipments.find(s => s[field] === c.toUpperCase());
    return get(t) || get([...t].map(c => AZ[c.toLowerCase()] || c).join(''));
  }

  /* ---- Création ---- */
  function pickupToken(d) {
    const L = 'BCDEFGHJKLNPRSTVXY';
    let t;
    do t = 'PK-' + (1000 + Math.floor(Math.random() * 9000)) + '-' + L[Math.floor(Math.random() * L.length)];
    while (d.shipments.some(s => s.pickup_token === t));
    return t;
  }
  function createShipment(d, userId, f) {
    const from = agency(d, f.origin_agency_id), to = agency(d, f.destination_agency_id);
    if (!from || !to) return no('Agence manquante', 'Choisissez l’agence d’arrivée.');
    if (from.id === to.id) return no('Trajet impossible', 'Le départ et l’arrivée sont la même agence.');
    const q = clientPrice(d, from, to, f);
    d.seq.shipment++;
    const s = {
      id: id('sh'),
      tracking_code: `COL-${now(d).slice(0, 4)}-${String(d.seq.shipment).padStart(6, '0')}`,
      pickup_token: pickupToken(d),
      origin_agency_id: from.id, origin_agency_name: from.name, origin_agency_code: from.code,
      destination_agency_id: to.id, current_hub_id: null, heading_to: null
    };
    for (const k of ['sender', 'recipient']) for (const p of ['name', 'phone', 'address', 'postal_code', 'city']) s[`${k}_${p}`] = f[`${k}_${p}`].trim();
    Object.assign(s, {
      recipient_email: (f.recipient_email || '').trim(),
      weight_kg: f.weight_kg, length_cm: f.length_cm, width_cm: f.width_cm, height_cm: f.height_cm,
      volumetric_weight_kg: q.vol, client_price_paid: q.price, payment_status: f.payment_status || 'pending',
      status: 'created', arrived_at: null, delivered_at: null, created_at: now(d)
    });
    d.shipments.push(s);
    log(d, s, userId, from.id, 'created');
    return { ok: true, tone: 'ok', title: 'Colis enregistré', s };
  }

  /* ---- Lots ---- */
  const m3 = s => (s.length_cm * s.width_cm * s.height_cm) / 1e6;
  function totals(list) {
    return { parcel_count: list.length, total_weight_kg: r2(list.reduce((n, s) => n + s.weight_kg, 0)), total_volume_m3: r3(list.reduce((n, s) => n + m3(s), 0)) };
  }
  const tripParcels = (d, tid) => d.trip_shipments.filter(x => x.trip_id === tid).map(x => ({ x, s: d.shipments.find(s => s.id === x.shipment_id) }));
  function createTrip(d, fromId, toId, ids) {
    const from = agency(d, fromId), to = agency(d, toId);
    const list = lottable(d, fromId).filter(s => ids.includes(s.id));
    if (!list.length) return no('Aucun colis sélectionné');
    if (!to || from.id === to.id) return no('Choisissez un lieu d’arrivée différent du départ');
    const bad = to.is_warehouse_hub ? null : list.find(s => s.destination_agency_id !== to.id);
    if (bad) return no('Destination incompatible', `${bad.tracking_code} va à ${agency(d, bad.destination_agency_id).code}, pas à ${to.code}.`);
    const t = totals(list);
    d.seq.trip++;
    const tr = {
      id: id('tr'), trip_code: `LOT-${now(d).slice(0, 4)}-${String(d.seq.trip).padStart(4, '0')}`, carrier_id: null,
      origin_agency_id: from.id, destination_agency_id: to.id, ...t,
      carrier_price_pro: proPrice(d, from, to, t.total_weight_kg, t.total_volume_m3),
      status: 'open', receiver: '', note: '', picked_up_at: null, delivered_at: null, paid_at: null, created_at: now(d)
    };
    d.trips.push(tr);
    list.forEach(s => d.trip_shipments.push({ trip_id: tr.id, shipment_id: s.id, scanned_pickup_at: null, scanned_dropoff_at: null }));
    return { ok: true, tone: 'ok', title: `${tr.trip_code} publié`, text: `${t.parcel_count} colis vers ${to.code}, visible dans la bourse.`, t: tr };
  }
  function cancelTrip(d, tid) {
    const t = trip(d, tid);
    if (t.status !== 'open') return no('Lot déjà pris', 'Un transporteur a accepté ce lot.');
    d.trips = d.trips.filter(x => x.id !== tid);
    d.trip_shipments = d.trip_shipments.filter(x => x.trip_id !== tid);
    return { ok: true, tone: 'ok', title: `${t.trip_code} annulé`, text: 'Les colis sont de nouveau libres.' };
  }
  function takeTrip(d, tid, carrierId) {
    const t = trip(d, tid);
    if (!t || t.status !== 'open') return no('Lot indisponible', 'Il vient d’être pris par un autre transporteur.');
    t.status = 'assigned'; t.carrier_id = carrierId;
    return { ok: true, tone: 'ok', title: `${t.trip_code} est à vous`, text: 'Retrouvez-le dans votre tournée.' };
  }
  function releaseTrip(d, tid, carrierId) {
    const t = trip(d, tid);
    if (t.carrier_id !== carrierId || t.status !== 'assigned') return no('Action impossible');
    if (tripParcels(d, tid).some(p => p.x.scanned_pickup_at)) return no('Chargement commencé', 'Le lot ne peut plus être rendu.');
    t.status = 'open'; t.carrier_id = null;
    return { ok: true, tone: 'ok', title: `${t.trip_code} rendu à la bourse` };
  }
  const allLoaded = (d, tid) => tripParcels(d, tid).every(p => p.x.scanned_pickup_at);
  function load(d, s, link, userId) {
    const t = trip(d, link.trip_id), at = placeOf(s);
    link.scanned_pickup_at = now(d);
    s.status = 'in_transit'; s.current_hub_id = null; s.heading_to = t.destination_agency_id;
    log(d, s, userId, at, 'pickup_scan');
    if (allLoaded(d, t.id)) { t.status = 'picked_up'; t.picked_up_at = now(d); }
    return t;
  }
  function carrierLoad(d, tid, carrierId, code) {
    const t = trip(d, tid), s = find(d, code, 'tracking_code');
    if (t.carrier_id !== carrierId || t.status !== 'assigned') return no('Chargement fermé pour ce lot');
    if (!s) return no('Code inconnu', String(code).trim());
    const link = d.trip_shipments.find(x => x.trip_id === tid && x.shipment_id === s.id);
    if (!link) return no('Pas dans ce lot', `${s.tracking_code} ne fait pas partie de ${t.trip_code}. Ne le chargez pas.`);
    if (link.scanned_pickup_at) return { ok: false, tone: 'warn', title: 'Déjà chargé', text: s.tracking_code };
    load(d, s, link, carrierId);
    return { ok: true, tone: 'ok', title: 'Colis chargé', text: s.tracking_code, done: t.status === 'picked_up' };
  }
  function departPartial(d, tid, carrierId) {
    const t = trip(d, tid), ps = tripParcels(d, tid), on = ps.filter(p => p.x.scanned_pickup_at);
    if (t.carrier_id !== carrierId || t.status !== 'assigned' || !on.length) return no('Scannez au moins un colis');
    const left = ps.length - on.length;
    d.trip_shipments = d.trip_shipments.filter(x => x.trip_id !== tid || x.scanned_pickup_at);
    Object.assign(t, totals(on.map(p => p.s)), { status: 'picked_up', picked_up_at: now(d), note: `Départ avec ${left} colis en moins` });
    return { ok: true, tone: 'warn', title: 'Départ enregistré', text: `${left} colis non chargés restent en stock au départ.` };
  }
  function carrierDrop(d, tid, carrierId, code) {
    const t = trip(d, tid), s = find(d, code, 'tracking_code');
    if (t.carrier_id !== carrierId || t.status !== 'picked_up') return no('Dépôt fermé pour ce lot');
    if (!s) return no('Code inconnu', String(code).trim());
    const link = d.trip_shipments.find(x => x.trip_id === tid && x.shipment_id === s.id);
    if (!link) return no('Pas dans ce lot', s.tracking_code);
    if (link.scanned_dropoff_at) return { ok: false, tone: 'warn', title: 'Déjà déposé', text: s.tracking_code };
    link.scanned_dropoff_at = now(d);
    return { ok: true, tone: 'ok', title: 'Colis déposé', text: s.tracking_code };
  }
  function validateDrop(d, tid, carrierId, receiver, note) {
    const t = trip(d, tid), ps = tripParcels(d, tid), miss = ps.filter(p => !p.x.scanned_dropoff_at).length;
    if (t.carrier_id !== carrierId || t.status !== 'picked_up') return no('Action impossible');
    if (!receiver.trim()) return no('Indiquez qui a réceptionné les colis');
    if (miss && !note.trim()) return no(`${miss} colis non scannés`, 'Expliquez l’écart dans le commentaire pour valider.');
    Object.assign(t, { status: 'delivered', delivered_at: now(d), receiver: receiver.trim(), note: [t.note, miss ? `${miss} colis non scannés au dépôt` : '', note.trim()].filter(Boolean).join('. ') });
    return { ok: true, tone: 'ok', title: 'Dépôt validé', text: `${t.trip_code} passe en facturation.` };
  }
  function payTrip(d, tid) {
    const t = trip(d, tid);
    if (t.status !== 'delivered') return no('La mission n’est pas livrée');
    t.status = 'paid'; t.paid_at = now(d);
    return { ok: true, tone: 'ok', title: `${t.trip_code} payé` };
  }

  /* ---- Scans en agence et en entrepôt ---- */
  function scanDeparture(d, u, code) {
    const s = find(d, code, 'tracking_code');
    if (!s) return no('Code inconnu', String(code).trim());
    if (placeOf(s) !== u.agency_id) return { ...no('Pas dans votre stock', `${s.tracking_code} : ${STATUS[s.status].toLowerCase()}.`), s };
    if (s.status === 'arrived_at_agency') return { ...no('Colis à remettre au client', 'Il est arrivé à destination : utilisez le scan de retrait.'), s };
    const link = linkOf(d, s.id);
    if (link) {
      const t = trip(d, link.trip_id);
      if (t.status === 'open') return { ...no('Lot sans transporteur', `${s.tracking_code} attend dans ${t.trip_code}.`), s };
      load(d, s, link, u.id);
      return { ok: true, tone: 'ok', title: 'Sorti du stock', text: `Chargé dans ${t.trip_code}.`, s };
    }
    const at = placeOf(s);
    s.status = 'in_transit'; s.current_hub_id = null; s.heading_to = s.destination_agency_id;
    log(d, s, u.id, at, 'pickup_scan');
    return { ok: true, tone: 'ok', title: 'Sorti du stock', text: 'Départ hors lot, en transit.', s };
  }
  function drop(d, s) {
    const l = d.trip_shipments.find(x => x.shipment_id === s.id && x.scanned_pickup_at && !x.scanned_dropoff_at);
    if (l) l.scanned_dropoff_at = now(d);
  }
  function scanHub(d, u, code) {
    const s = find(d, code, 'tracking_code'), hub = agency(d, u.agency_id);
    if (!s) return no('Code inconnu', String(code).trim());
    if (s.status === 'at_hub' && s.current_hub_id === hub.id) return { ok: false, tone: 'warn', title: 'Déjà en stock ici', text: 'Voici où l’envoyer.', s, dispatch: true };
    if (s.status !== 'in_transit') return { ...no('Colis non attendu', `Son statut est « ${STATUS[s.status].toLowerCase()} ». Il doit d’abord être scanné au départ.`), s };
    const odd = s.heading_to !== hub.id && s.heading_to !== s.destination_agency_id;
    drop(d, s);
    s.status = 'at_hub'; s.current_hub_id = hub.id; s.heading_to = null;
    log(d, s, u.id, hub.id, 'hub_scan');
    return { ok: true, tone: odd ? 'warn' : 'ok', title: 'Entré en entrepôt', text: odd ? 'Ce colis était attendu dans un autre entrepôt.' : '', s, dispatch: true };
  }
  function scanArrival(d, u, code) {
    const s = find(d, code, 'tracking_code'), a = agency(d, u.agency_id);
    if (!s) return no('Code inconnu', String(code).trim());
    if (s.status === 'arrived_at_agency' && s.destination_agency_id === a.id) return { ok: false, tone: 'warn', title: 'Déjà en stock', text: s.tracking_code, s };
    if (s.destination_agency_id !== a.id) return { ...no('Mauvaise agence', `Ce colis va à ${agency(d, s.destination_agency_id).code}. Ne le rentrez pas en stock.`), s };
    if (s.status !== 'in_transit') return { ...no('Colis non attendu', `Son statut est « ${STATUS[s.status].toLowerCase()} ». Il doit d’abord être scanné au départ.`), s };
    drop(d, s);
    s.status = 'arrived_at_agency'; s.arrived_at = now(d); s.heading_to = null;
    log(d, s, u.id, a.id, 'arrival_scan');
    d.notifications.push({
      id: id('no'), shipment_id: s.id, event: 'parcel.arrived', to_phone: s.recipient_phone, to_email: s.recipient_email,
      message: `Votre colis ${s.tracking_code} est arrivé à l’agence ${a.name}. Présentez votre QR code personnel pour le retirer.`, created_at: now(d)
    });
    return { ok: true, tone: 'ok', title: 'Entré en stock', text: `${s.recipient_name} est prévenu (envoi simulé).`, s };
  }
  function checkPickup(d, u, code) {
    const s = find(d, code, 'pickup_token');
    if (!s) return find(d, code, 'tracking_code')
      ? no('C’est l’étiquette du colis', 'Demandez au client son QR code personnel, celui de son reçu ou de sa page de suivi.')
      : no('QR code de retrait inconnu', String(code).trim());
    if (s.status === 'delivered') return no('Colis déjà remis', `${s.tracking_code} a déjà été retiré. Ce QR code n’est plus valable.`);
    if (s.destination_agency_id !== u.agency_id) return no('Mauvaise agence', `Ce colis se retire à ${agency(d, s.destination_agency_id).name}.`);
    if (s.status !== 'arrived_at_agency') return no('Pas encore arrivé', `${s.tracking_code} : ${STATUS[s.status].toLowerCase()}.`);
    return { ok: true, tone: 'ok', title: 'QR code valide', s };
  }
  function confirmPickup(d, u, code) {
    const c = checkPickup(d, u, code);
    if (!c.ok) return c;
    if (c.s.payment_status === 'pending') return no('Paiement à encaisser', 'Encaissez avant de remettre le colis.');
    c.s.status = 'delivered'; c.s.delivered_at = now(d);
    log(d, c.s, u.id, u.agency_id, 'client_pickup');
    return { ok: true, tone: 'ok', title: 'Colis remis', text: `${c.s.tracking_code} est sorti du stock.`, s: c.s };
  }
  function setPayment(d, sid, v) {
    const s = d.shipments.find(x => x.id === sid);
    s.payment_status = v;
    return { ok: true, tone: 'ok', title: `${s.tracking_code} : ${PAY[v].toLowerCase()}` };
  }

  /* ---- Vues filtrées par rôle : seuls ces champs sortent. ---- */
  const place = a => ({ name: a.name, code: a.code, is_warehouse_hub: a.is_warehouse_hub, address: a.address, postal_code: a.postal_code, city: a.city, phone: a.phone, hours: a.hours });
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
    const byToken = find(d, code, 'pickup_token'), s = byToken || find(d, code, 'tracking_code');
    if (!s) return null;
    const to = agency(d, s.destination_agency_id);
    return {
      tracking_code: s.tracking_code, status: s.status, private: !!byToken, weight_kg: s.weight_kg, from: s.origin_agency_name, to: place(to),
      recipient_name: byToken ? s.recipient_name : null, due: byToken && s.payment_status === 'pending' ? s.client_price_paid : null,
      pickup_token: byToken && s.status === 'arrived_at_agency' ? s.pickup_token : null,
      events: d.scan_logs.filter(l => l.shipment_id === s.id).map(l => ({ action: l.action, at: l.created_at, where: (agency(d, l.agency_id) || {}).name || '' })).reverse()
    };
  }

  /* ---- Marges : le coût d'un lot est réparti au prorata du poids ---- */
  function costs(d) {
    const c = {};
    for (const t of d.trips) {
      if (t.status === 'open') continue;
      const ps = tripParcels(d, t.id), kg = ps.reduce((n, p) => n + p.s.weight_kg, 0) || 1;
      ps.forEach(p => { c[p.s.id] = (c[p.s.id] || 0) + t.carrier_price_pro * p.s.weight_kg / kg; });
    }
    return c;
  }

  /* ---- Jeu de démonstration, produit par les vraies opérations ---- */
  function seed() {
    const d = {
      v: 1, seq: { shipment: 117, trip: 0 },
      agencies: [
        { id: 'a1', name: 'Paris Est', code: 'AG-01', is_warehouse_hub: false, address: '14 rue de la Démonstration', postal_code: '75011', city: 'Paris', phone: '01 99 00 10 01', hours: 'Lun–Sam 9h–19h' },
        { id: 'a2', name: 'Lyon Part', code: 'AG-02', is_warehouse_hub: false, address: '28 avenue de l’Exemple', postal_code: '69003', city: 'Lyon', phone: '04 65 71 20 02', hours: 'Lun–Sam 9h–18h30' },
        { id: 'h1', name: 'Entrepôt central', code: 'HUB-01', is_warehouse_hub: true, address: 'Zone logistique, quai 3', postal_code: '21200', city: 'Beaune', phone: '03 53 01 30 03', hours: 'Lun–Ven 5h–22h' }
      ],
      users: [
        { id: 'u0', role: 'admin', name: 'Admin démo', email: 'admin@exemple.fr', phone: '', agency_id: null, company_name: null },
        { id: 'u1', role: 'agent', name: 'Agent Paris', email: 'ag01@exemple.fr', phone: '', agency_id: 'a1', company_name: null },
        { id: 'u2', role: 'agent', name: 'Agent Lyon', email: 'ag02@exemple.fr', phone: '', agency_id: 'a2', company_name: null },
        { id: 'u3', role: 'agent', name: 'Agent entrepôt', email: 'hub01@exemple.fr', phone: '', agency_id: 'h1', company_name: null },
        { id: 'c1', role: 'carrier', name: 'Transporteur démo', email: 'pro@exemple.fr', phone: '06 39 98 40 04', agency_id: null, company_name: 'Transports Exemple' }
      ],
      tariffs: {
        client: {
          rows: [{ max: 2, local: 6.9, national: 8.9 }, { max: 5, local: 9.5, national: 13.5 }, { max: 10, local: 13.9, national: 19.9 }, { max: 20, local: 19.9, national: 29.9 }, { max: 30, local: 26.9, national: 39.9 }],
          extra: { local: 0.8, national: 1.2 }
        },
        pro: { hub: 12, direct: 24, kg: 0.35, m3: 18 }
      },
      shipments: [], trips: [], trip_shipments: [], scan_logs: [], notifications: []
    };
    const T0 = Date.now(), at = h => { d._t = new Date(T0 - h * 36e5).toISOString(); };
    const P = {
      1: ['a1', '01 99 00 11', '75011', 'Paris'], 2: ['a2', '04 65 71 22', '69003', 'Lyon']
    };
    let n = 10;
    const mk = (h, from, to, a, b, kg, L, W, H, pay) => {
      at(h);
      const F = P[from], G = P[to]; n++;
      return createShipment(d, from === 1 ? 'u1' : 'u2', {
        origin_agency_id: F[0], destination_agency_id: G[0], payment_status: pay,
        sender_name: a, sender_phone: `${F[1]} ${n}`, sender_address: `${n} rue du Départ`, sender_postal_code: F[2], sender_city: F[3],
        recipient_name: b, recipient_phone: `06 39 98 ${n} ${n + 7}`, recipient_email: `client${n}@exemple.fr`, recipient_address: `${n + 20} rue de l’Arrivée`, recipient_postal_code: G[2], recipient_city: G[3],
        weight_kg: kg, length_cm: L, width_cm: W, height_cm: H
      }).s;
    };
    const u = i => user(d, i);
    const run = (h, list, from, to, state) => {
      at(h); const t = createTrip(d, from, to, list.map(s => s.id)).t;
      if (state === 'open') return t;
      at(h - 1); takeTrip(d, t.id, 'c1'); if (state === 'assigned') return t;
      at(h - 2); list.forEach(s => carrierLoad(d, t.id, 'c1', s.tracking_code)); return t;
    };
    const end = (h, t, who, list, scan) => {
      at(h); list.forEach(s => carrierDrop(d, t.id, 'c1', s.tracking_code)); validateDrop(d, t.id, 'c1', who, '');
      at(h - 0.5); list.forEach(s => scan(s));
    };
    const s1 = mk(98, 1, 2, 'Claire Morel', 'Hugo Bernard', 3.2, 35, 25, 20, 'paid');
    const s2 = mk(97, 1, 2, 'Atelier Lune', 'Inès Caron', 7.4, 45, 35, 30, 'paid');
    const s3 = mk(96, 1, 2, 'Marc Petit', 'Sofia Lemaire', 1.6, 30, 20, 12, 'pending');
    const A = [s1, s2, s3], t1 = run(94, A, 'a1', 'h1');
    end(82, t1, 'Quai 3', A, s => scanHub(d, u('u3'), s.tracking_code));
    const t2 = run(76, A, 'h1', 'a2');
    end(66, t2, 'Agent Lyon', A, s => scanArrival(d, u('u2'), s.tracking_code));
    at(60); payTrip(d, t1.id);
    at(42); confirmPickup(d, u('u2'), s1.pickup_token);
    const s4 = mk(50, 1, 2, 'Nadia Roussel', 'Paul Girard', 12.5, 60, 40, 40, 'paid');
    const s5 = mk(49, 1, 2, 'Librairie du Port', 'Emma Faure', 4.8, 40, 30, 15, 'paid');
    const s6 = mk(48, 1, 2, 'Jean Colin', 'Lucie Blanc', 2.1, 30, 25, 15, 'paid');
    const s7 = mk(47, 2, 1, 'Ferme des Monts', 'Karim Haddad', 8.9, 50, 35, 30, 'paid');
    const B = [s4, s5, s6], t3 = run(45, B, 'a1', 'h1');
    end(34, t3, 'Quai 3', B, s => scanHub(d, u('u3'), s.tracking_code));
    at(33); scanDeparture(d, u('u2'), s7.tracking_code); at(28); scanHub(d, u('u3'), s7.tracking_code);
    run(9, [s4, s5], 'h1', 'a2');
    const s8 = mk(20, 2, 1, 'Studio Galet', 'Anne Dubois', 5.5, 40, 40, 25, 'paid');
    at(8); scanDeparture(d, u('u2'), s8.tracking_code); s8.heading_to = 'h1';
    const C = [mk(6, 1, 2, 'Olivier Roy', 'Camille Noël', 6.2, 45, 30, 25, 'paid'), mk(5.5, 1, 2, 'Maison Verte', 'Théo Lambert', 15.8, 60, 45, 35, 'paid'), mk(5, 1, 2, 'Sarah Klein', 'Yanis Perrin', 2.9, 35, 25, 15, 'pending')];
    run(4, C, 'a1', 'h1', 'open');
    mk(2, 1, 2, 'Bruno Leroy', 'Julie Marchand', 9.3, 50, 40, 30, 'paid');
    mk(1.2, 1, 2, 'Élise Fontaine', 'David Meyer', 1.1, 25, 18, 10, 'pending');
    delete d._t;
    return d;
  }

  root.Core = {
    ACTIVE, STATUS, TRIP, PAY, r2, agency, user, trip, volWeight, clientPrice, proPrice, placeOf, stockOf, linkOf, lottable, expectedAt, totals, tripParcels, find,
    createShipment, createTrip, cancelTrip, takeTrip, releaseTrip, carrierLoad, departPartial, carrierDrop, validateDrop, payTrip,
    scanDeparture, scanHub, scanArrival, checkPickup, confirmPickup, setPayment, carrierTrips, publicView, costs, seed
  };
})(globalThis);
