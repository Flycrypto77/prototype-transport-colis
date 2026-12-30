/* Écrans : client, agence / entrepôt, transporteur, administration. */
const C = Core, KEY = 'rc-state-v1';
const by = f => (a, b) => (f(a) < f(b) ? 1 : -1);
const ag = (d, i) => C.agency(d, i);

function Tabs({ base, items, cur }) {
  return html`<nav class="tabs"><div class="wrap">${items.map(([k, t]) => html`<a key=${k} href=${`#${base}-${k}`} aria-current=${k === cur ? 'page' : null}>${t}</a>`)}</div></nav>`;
}

/* ================= CLIENT ================= */
const Truck = () => html`<svg viewBox="0 0 600 300" role="img" aria-label="Camion de livraison et colis">
  <path d="M0 262V120l70-34 70 34v142zM140 262V150h110v112z" fill="#a83210"/><path d="M22 262v-88h96v88z" fill="#8d290c"/><path d="M22 192h96M22 210h96M22 228h96" stroke="#a83210" stroke-width="4"/>
  <rect y="262" width="600" height="38" fill="#1d2023"/><path d="M20 282h70M150 282h70M280 282h70M410 282h70M540 282h60" stroke="#fff" stroke-width="4" opacity=".55"/>
  <path d="M170 60h280v178H170z" fill="#fff"/><path d="M170 60h280v14H170z" fill="#e6e2dd"/><path d="M170 206h280v32H170z" fill="#ddd8d2"/>
  <path d="M256 104h108v76H256z" fill="#c98b52"/><path d="M256 104h108v22H256z" fill="#dba46d"/><path d="M299 104h22v76h-22z" fill="#f0d3b0"/><path d="M332 152h22v18h-22z" fill="#fff"/>
  <path d="M458 104h66q12 0 18 11l28 53q4 8 4 17v53H458z" fill="#2d3236"/><path d="M476 120h44q8 0 12 8l20 38h-76z" fill="#b9d5dc"/><path d="M476 166l34-46h16l-34 46z" fill="#dcebee"/><path d="M476 182h20v6h-20z" fill="#80878d"/><path d="M560 196h14v16h-14z" fill="#ffe7a8"/>
  <path d="M160 238h418v12H160z" fill="#14171a"/>
  ${[226, 290, 512].map(x => html`<g key=${x}><circle cx=${x} cy="246" r="29" fill="#14171a"/><circle cx=${x} cy="246" r="14" fill="#b8b4ae"/><circle cx=${x} cy="246" r="5" fill="#14171a"/></g>`)}
  <path d="M38 208h70v56H38z" fill="#c98b52"/><path d="M38 208h70v14H38z" fill="#dba46d"/><path d="M66 208h13v56H66z" fill="#f0d3b0"/><path d="M52 164h48v44H52z" fill="#b87840"/><path d="M52 164h48v11H52z" fill="#dba46d"/><path d="M71 164h10v44H71z" fill="#f0d3b0"/></svg>`;

const EV = { created: 'Colis enregistré', pickup_scan: 'Chargé, en route', hub_scan: 'Trié à l’entrepôt', arrival_scan: 'Arrivé en agence', client_pickup: 'Remis au destinataire' };
function Client({ d }) {
  const [code, setCode] = useState(() => store.get('rc-track', '')), [v, set] = useState(code);
  const show = c => { store.set('rc-track', c); setCode(c); set(c); };
  const s = code ? C.publicView(d, code) : null;
  const samples = [d.shipments.find(x => x.status === 'arrived_at_agency'), d.shipments.find(x => x.status === 'in_transit')].filter(Boolean);
  return html`<section class="hero"><div class="wrap"><div class="say"><h1>Où est votre colis ?</h1>
      <div class="track"><form onSubmit=${e => { e.preventDefault(); show(v.trim()); }}><input id="track" value=${v} onInput=${e => set(e.target.value)} aria-label="Numéro de suivi ou code de retrait" placeholder="COL-2026-000123" autoComplete="off"/><button class="btn main">Suivre</button></form>
      <small>Numéro de suivi, ou code de retrait inscrit sur votre reçu.</small></div></div><${Truck}/></div></section>
  <main class="wrap col" style=${{ gap: 28 }}>${s ? html`<${Tracking} s=${s}/>` : code ? html`<div class="res err" role="status"><b>Aucun colis pour ce code</b><span>Vérifiez les lettres et les chiffres sur votre reçu.</span></div>` : null}
    <div class="demo"><small>Démonstration : ouvrez la page comme le ferait un client</small><div class="chips">${samples.flatMap(x => [
      html`<button key=${x.pickup_token} onClick=${() => show(x.pickup_token)}>Lien personnel, ${C.STATUS[x.status].toLowerCase()} · <span class="code">${x.pickup_token}</span></button>`,
      html`<button key=${x.id} onClick=${() => show(x.tracking_code)}>Numéro seul · <span class="code">${x.tracking_code}</span></button>`])}</div></div></main>`;
}
function Tracking({ s }) {
  const at = { created: 0, in_transit: 1, at_hub: 1, arrived_at_agency: 2, delivered: 3 }[s.status];
  const say = { created: 'Votre colis est enregistré', in_transit: 'Votre colis est en route', at_hub: 'Votre colis est à l’entrepôt', arrived_at_agency: 'Votre colis est arrivé', delivered: 'Votre colis a été remis' }[s.status];
  return html`<section class="col" style=${{ gap: 24 }}><div><h2 style=${{ fontSize: 34 }}>${say}</h2><p class="soft"><span class="code">${s.tracking_code}</span> · ${dec(s.weight_kg)} kg · ${s.from} → ${s.to.name}</p></div>
    <ol class="steps">${['Enregistré', s.status === 'at_hub' ? 'À l’entrepôt' : 'En transit', 'En agence', 'Remis'].map((t, i) => html`<li key=${i} class=${(i <= at ? 'done ' : '') + (i === at ? 'now' : '')}>${t}</li>`)}</ol>
    <div class="grid2"><div class="col"><h3>Historique</h3><ul class="hist">${s.events.map((e, i) => html`<li key=${i}><span class="soft num">${when(e.at)}</span><span><b>${EV[e.action]}</b><br/>${e.where}</span></li>`)}</ul></div>
    <div class="col">${s.pickup_token ? html`<h3>Présentez ce QR code pour le retrait</h3><div class="ticket"><${QR} text=${s.pickup_token}/><b>${s.pickup_token}</b><span>${s.recipient_name}</span></div>${s.due ? html`<div class="res warn"><b>${eur(s.due)} à payer</b><span>Le règlement se fait en agence, avant la remise.</span></div>` : null}`
      : s.status === 'arrived_at_agency' ? html`<div class="res warn"><b>QR code de retrait masqué</b><span>Le numéro de suivi figure sur le carton. Pour retirer le colis, utilisez le code de votre reçu.</span></div>`
        : s.status !== 'delivered' && s.private ? html`<div class="res warn"><b>Bientôt disponible</b><span>Votre QR code de retrait s’affichera ici dès l’arrivée en agence.</span></div>` : null}
      <h3>Agence de retrait</h3><p><b>${s.to.name}</b><br/>${s.to.address}<br/>${s.to.postal_code} ${s.to.city}<br/>${s.to.hours}<br/>${s.to.phone}</p></div></div></section>`;
}

/* ================= AGENCE / ENTREPÔT ================= */
const BLANK = { destination_agency_id: '', sender_name: '', sender_phone: '', sender_address: '', sender_postal_code: '', sender_city: '', recipient_name: '', recipient_phone: '', recipient_email: '', recipient_address: '', recipient_postal_code: '', recipient_city: '', weight_kg: '', length_cm: '', width_cm: '', height_cm: '', payment_status: 'paid' };
const numb = v => parseFloat(String(v).replace(',', '.')) || 0;
function NewParcel({ d, act, u, openLabel }) {
  const [f, setF] = useState(() => ({ ...BLANK, ...store.get('rc-draft', {}) })), [err, setErr] = useState({}), [last, setLast] = useState(null);
  const up = (k, v) => { const n = { ...f, [k]: v }; setF(n); store.set('rc-draft', n); if (err[k]) setErr({ ...err, [k]: null }); };
  const me = ag(d, u.agency_id), to = ag(d, f.destination_agency_id);
  const p = { weight_kg: numb(f.weight_kg), length_cm: numb(f.length_cm), width_cm: numb(f.width_cm), height_cm: numb(f.height_cm) };
  const full = Object.values(p).every(x => x > 0), vol = C.volWeight(p.length_cm, p.width_cm, p.height_cm), q = to && full ? C.clientPrice(d, me, to, p) : null;
  const F = (k, label, cls, extra = {}) => html`<${Field} key=${k} id=${'np-' + k} label=${label} cls=${cls} err=${err[k]} value=${f[k]} onInput=${e => up(k, e.target.value)} autoComplete="off" ...${extra}/>`;
  const submit = e => {
    e.preventDefault(); const b = {};
    for (const k of Object.keys(BLANK)) if (k !== 'recipient_email' && !String(f[k]).trim()) b[k] = 'À remplir';
    for (const k of ['sender_postal_code', 'recipient_postal_code']) if (!b[k] && !/^\d{5}$/.test(f[k].trim())) b[k] = '5 chiffres';
    for (const k of ['sender_phone', 'recipient_phone']) if (!b[k] && f[k].replace(/\D/g, '').length < 10) b[k] = 'Numéro incomplet';
    if (f.recipient_email && !/^\S+@\S+\.\S+$/.test(f.recipient_email)) b.recipient_email = 'Adresse invalide';
    for (const k in p) if (!b[k] && p[k] <= 0) b[k] = 'Plus grand que 0';
    setErr(b); const k = Object.keys(b)[0];
    if (k) return document.getElementById('np-' + k)?.focus();
    const r = act(x => C.createShipment(x, u.id, { ...f, ...p, origin_agency_id: me.id }));
    if (r.ok) { setF(BLANK); store.set('rc-draft', BLANK); setLast(r.s.id); openLabel(r.s.id); }
  };
  const person = (k, mail) => [F(k + '_name', 'Nom', 's3'), F(k + '_phone', 'Téléphone', 's3', { type: 'tel' }), mail ? F(k + '_email', 'E-mail (facultatif)', '', { type: 'email' }) : null, F(k + '_address', 'Adresse', ''), F(k + '_postal_code', 'Code postal', 's2', { inputMode: 'numeric' }), F(k + '_city', 'Ville', 's4')];
  return html`<form class="col" style=${{ gap: 28 }} onSubmit=${submit} noValidate><div class="row between"><h1>Nouveau colis</h1>
      <button type="button" class="link" onClick=${() => { const n = { ...BLANK, ...{ destination_agency_id: d.agencies.find(a => !a.is_warehouse_hub && a.id !== me.id)?.id || '', sender_name: 'Alice Martin', sender_phone: '06 39 98 51 51', sender_address: '5 rue du Départ', sender_postal_code: me.postal_code, sender_city: me.city, recipient_name: 'Louis Renard', recipient_phone: '06 39 98 62 62', recipient_email: 'louis@exemple.fr', recipient_address: '9 rue de l’Arrivée', recipient_postal_code: '69003', recipient_city: 'Lyon', weight_kg: '4,5', length_cm: '40', width_cm: '30', height_cm: '25' } }; setF(n); setErr({}); store.set('rc-draft', n); }}>Remplir avec un exemple</button></div>
    ${last && C.agency(d, me.id) ? html`<div class="res ok row between"><b>${d.shipments.find(s => s.id === last)?.tracking_code} enregistré</b><button type="button" class="btn small" onClick=${() => openLabel(last)}>Revoir l’étiquette</button></div>` : null}
    <div class="grid2"><fieldset><legend>Départ : ${me.name} (${me.code})</legend><div class="fields">${person('sender')}</div></fieldset>
      <fieldset><legend>Arrivée</legend><div class="fields"><${Field} as="select" id="np-destination_agency_id" label="Agence d’arrivée" err=${err.destination_agency_id} value=${f.destination_agency_id} onChange=${e => up('destination_agency_id', e.target.value)}><option value="">Choisir une agence</option>${d.agencies.filter(a => !a.is_warehouse_hub && a.id !== me.id).map(a => html`<option key=${a.id} value=${a.id}>${a.code} · ${a.name}</option>`)}</${Field}>${person('recipient', true)}</div></fieldset></div>
    <div class="grid2"><fieldset><legend>Colis</legend><div class="fields">${F('weight_kg', 'Poids (kg)', '', { inputMode: 'decimal' })}${F('length_cm', 'Longueur (cm)', 's2', { inputMode: 'decimal' })}${F('width_cm', 'Largeur (cm)', 's2', { inputMode: 'decimal' })}${F('height_cm', 'Hauteur (cm)', 's2', { inputMode: 'decimal' })}</div><p class="soft" style=${{ marginTop: 10 }}>Poids volumétrique : ${vol ? dec(vol) + ' kg' : 'saisissez les dimensions'}</p></fieldset>
      <div class="panel"><h3>Prix client</h3><span class="price">${q ? eur(q.price) : '—'}</span><p class="soft">${q ? `Tarif ${q.zone === 'local' ? 'local' : 'national'}, ${dec(q.kg)} kg facturés (${q.kg > p.weight_kg ? 'poids volumétrique' : 'poids réel'}).` : 'Choisissez l’arrivée, le poids et les dimensions.'}</p>
        <${Field} as="select" id="np-payment_status" label="Paiement" value=${f.payment_status} onChange=${e => up('payment_status', e.target.value)}><option value="paid">Encaissé maintenant</option><option value="pending">À payer au retrait</option></${Field}>
        <button class="btn main big">Enregistrer et éditer l’étiquette</button></div></div></form>`;
}

const MODES = { depart: ['Départ', 'Sortie de stock'], hub: ['Dispatch', 'Entrée en entrepôt'], arrivee: ['Arrivée', 'Entrée en stock'], retrait: ['Retrait client', 'Remise au destinataire'] };
function Scan({ d, act, u }) {
  const me = ag(d, u.agency_id), modes = me.is_warehouse_hub ? ['hub', 'depart'] : ['arrivee', 'retrait', 'depart'];
  const [m, setM] = useState(modes[0]), [r, setR] = useState(null), [n, setN] = useState(0), [tok, setTok] = useState(null);
  const pick = k => { setM(k); setR(null); setTok(null); setN(0); };
  const fn = { depart: C.scanDeparture, hub: C.scanHub, arrivee: C.scanArrival }[m];
  const scan = code => {
    if (m === 'retrait') { const x = C.checkPickup(d, u, code); setTok(x.ok ? x.s.pickup_token : null); setR(x.ok ? null : x); return x; }
    const x = act(y => fn(y, u, code)); setR(x); if (x.ok) setN(n + 1); return x;
  };
  const w = tok && d.shipments.find(s => s.pickup_token === tok);
  const transit = d.shipments.filter(s => s.status === 'in_transit');
  const wait = me.is_warehouse_hub ? C.expectedAt(d, me.id) : transit.filter(s => s.destination_agency_id === me.id);
  const demo = m === 'retrait' ? C.stockOf(d, me.id).filter(s => s.status === 'arrived_at_agency').map(s => [s.pickup_token, s.recipient_name])
    : m === 'depart' ? C.stockOf(d, me.id).filter(s => s.status !== 'arrived_at_agency' && !(C.linkOf(d, s.id) && C.trip(d, C.linkOf(d, s.id).trip_id).status === 'open')).map(s => [s.tracking_code, 'vers ' + ag(d, s.destination_agency_id).code])
      : wait.map(s => [s.tracking_code, 'de ' + s.origin_agency_code]);
  const s = r?.s && d.shipments.find(x => x.id === r.s.id);
  return html`<div class="col" style=${{ gap: 20 }}><h1>Scanner</h1><div class="modes">${modes.map(k => html`<button key=${k} aria-pressed=${m === k} onClick=${() => pick(k)}>${MODES[k][0]}<br/><small style=${{ color: 'inherit' }}>${MODES[k][1]}</small></button>`)}</div>
    <${ScanBox} key=${m} id=${'scan-' + m} placeholder=${m === 'retrait' ? 'QR du client : PK-…' : 'Colis : COL-…'} onScan=${scan} demo=${demo}/>
    ${r?.dispatch && s ? html`<div class="route"><div>Origine<b>${s.origin_agency_code}</b>${s.origin_agency_name}</div><div>Destination finale<b>${ag(d, s.destination_agency_id).code}</b>${ag(d, s.destination_agency_id).name}, ${ag(d, s.destination_agency_id).city}</div></div>` : null}
    <${Result} r=${r}/>
    ${w ? html`<div class="panel"><div class="row between"><h2 style=${{ fontSize: 38 }}>${w.recipient_name}</h2><span class=${'tag ' + (w.payment_status === 'pending' ? 'err' : 'ok')} style=${{ fontSize: 24, padding: '6px 14px' }}>${w.payment_status === 'pending' ? 'À PAYER' : C.PAY[w.payment_status].toUpperCase()}</span></div>
      <p style=${{ fontSize: 19 }}>1 colis · ${dec(w.weight_kg)} kg · ${w.length_cm} × ${w.width_cm} × ${w.height_cm} cm<br/>Origine <b>${w.origin_agency_code}</b> · <span class="code">${w.tracking_code}</span></p>
      <div class="row">${w.payment_status === 'pending' ? html`<button class="btn big" onClick=${() => act(x => C.setPayment(x, w.id, 'paid'))}>Encaisser ${eur(w.client_price_paid)}</button>` : null}
      <button class="btn main big" disabled=${w.payment_status === 'pending'} onClick=${() => { const x = act(y => C.confirmPickup(y, u, tok)); setR(x); if (x.ok) { setTok(null); setN(n + 1); } }}>Confirmer la remise</button><button class="btn big" onClick=${() => setTok(null)}>Annuler</button></div></div>` : null}
    <p class="soft">${n} scan${n > 1 ? 's' : ''} validé${n > 1 ? 's' : ''} dans ce mode${m === 'hub' || m === 'arrivee' ? ` · ${wait.length} colis encore attendu${wait.length > 1 ? 's' : ''}` : ''}</p>
    ${m === 'hub' || m === 'arrivee' ? html`<${Expected} d=${d} wait=${wait}/>` : null}</div>`;
}

const Codes = ({ d, id, label, v, set, all }) => html`<${Field} as="select" id=${id} label=${label} value=${v} onChange=${e => set(e.target.value)}><option value="">${all}</option>${d.agencies.map(a => html`<option key=${a.id} value=${a.id}>${a.code} · ${a.name}</option>`)}</${Field}>`;
const match = (s, q) => !q || [s.tracking_code, s.recipient_name, s.sender_name].some(x => x.toLowerCase().includes(q.trim().toLowerCase()));
const colsFor = (d, open, extra = []) => [
  ['Colis', s => html`<button class="link code" onClick=${() => open(s.id)}>${s.tracking_code}</button>`], ['Origine', s => html`<b>${s.origin_agency_code}</b>`], ['Destination', s => html`<b>${ag(d, s.destination_agency_id).code}</b>`],
  ['Destinataire', s => s.recipient_name], ['Poids', s => html`<span class="num">${dec(s.weight_kg)} kg</span>`], ['Statut', s => html`<${Tag} k=${s.status} map=${C.STATUS}/>`], ...extra];

function Expected({ d, wait }) {
  const [o, setO] = useState(''), [t, setT] = useState('');
  const rows = wait.filter(s => (!o || s.origin_agency_id === o) && (!t || s.destination_agency_id === t)).sort((a, b) => (a.destination_agency_id + a.origin_agency_code).localeCompare(b.destination_agency_id + b.origin_agency_code));
  return html`<div class="col"><h2>À décharger</h2><div class="filters"><${Codes} d=${d} id="ex-o" label="Agence d’origine" v=${o} set=${setO} all="Toutes"/><${Codes} d=${d} id="ex-t" label="Agence de destination" v=${t} set=${setT} all="Toutes"/></div>
    <${Table} rows=${rows} empty="Aucun colis en route avec ces filtres." cols=${[['Colis', s => html`<span class="code">${s.tracking_code}</span>`], ['Origine', s => html`<b>${s.origin_agency_code}</b>`], ['Destination', s => html`<b>${ag(d, s.destination_agency_id).code}</b>`], ['Poids', s => html`<span class="num">${dec(s.weight_kg)} kg</span>`]]}/></div>`;
}
function Stock({ d, act, u, open }) {
  const me = ag(d, u.agency_id), [o, setO] = useState(''), [t, setT] = useState(''), [q, setQ] = useState(''), [sel, setSel] = useState({}), [via, setVia] = useState('');
  const stock = C.stockOf(d, me.id), rows = stock.filter(s => (!o || s.origin_agency_id === o) && (!t || s.destination_agency_id === t) && match(s, q));
  const free = new Set(C.lottable(d, me.id).map(s => s.id)), ids = Object.keys(sel).filter(i => sel[i] && free.has(i)), chosen = stock.filter(s => ids.includes(s.id));
  const groups = {}; rows.filter(s => s.status !== 'arrived_at_agency').forEach(s => { const g = groups[s.destination_agency_id] ||= {}; g[s.origin_agency_code] = (g[s.origin_agency_code] || 0) + 1; });
  const tt = C.totals(chosen), dest = ag(d, via), price = chosen.length && dest ? C.proPrice(d, me, dest, tt.total_weight_kg, tt.total_volume_m3) : null;
  const cols = colsFor(d, open, [['Lot', s => { const l = C.linkOf(d, s.id); return l ? html`<span class="code">${C.trip(d, l.trip_id).trip_code}</span>` : '—'; }]]);
  cols.unshift(['Choix', s => free.has(s.id) ? html`<input type="checkbox" id=${'sel-' + s.id} aria-label=${'Ajouter ' + s.tracking_code + ' au lot'} checked=${!!sel[s.id]} onChange=${e => setSel({ ...sel, [s.id]: e.target.checked })}/>` : null]);
  return html`<div class="col" style=${{ gap: 24 }}><h1>${stock.length} colis en stock à ${me.code}</h1>
    ${Object.keys(groups).length ? html`<div class="col"><h2>À faire partir, par destination</h2><div class="grid2">${Object.entries(groups).map(([to, g]) => { const can = rows.filter(s => s.destination_agency_id === to && free.has(s.id)); return html`<div class="panel" key=${to}><div class="row between"><b class="price">${ag(d, to).code}</b><span>${ag(d, to).name}</span></div><p>${Object.entries(g).map(([c, n]) => `${n} colis de ${c}`).join(', ')}</p><button class="btn small" disabled=${!can.length} onClick=${() => { setSel(Object.fromEntries(can.map(s => [s.id, true]))); setVia(to); }}>${can.length ? `Sélectionner ${can.length} colis pour un lot` : 'Tous déjà dans un lot'}</button></div>`; })}</div></div>` : null}
    ${chosen.length ? html`<div class="scan"><h2>Nouveau lot de ${chosen.length} colis</h2><p>${dec(tt.total_weight_kg)} kg · ${dec(tt.total_volume_m3, 3)} m³</p><div class="row"><div style=${{ flex: '1 1 240px' }}><${Field} as="select" id="lot-to" label="Lieu d’arrivée du lot" value=${via} onChange=${e => setVia(e.target.value)}><option value="">Choisir</option>${d.agencies.filter(a => a.id !== me.id).map(a => html`<option key=${a.id} value=${a.id}>${a.code} · ${a.name}${a.is_warehouse_hub ? ' (entrepôt)' : ''}</option>`)}</${Field}></div>
      ${price ? html`<p>Prix pro HT<br/><b class="price">${eur(price)}</b></p>` : null}</div><div class="row"><button class="btn main" disabled=${!via} onClick=${() => { if (act(x => C.createTrip(x, me.id, via, ids), true).ok) { setSel({}); setVia(''); } }}>Publier dans la bourse</button><button class="btn" onClick=${() => setSel({})}>Annuler</button></div></div>` : null}
    <div class="col"><div class="filters"><${Field} id="st-q" label="Recherche" placeholder="Numéro ou nom" value=${q} onInput=${e => setQ(e.target.value)}/><${Codes} d=${d} id="st-o" label="Agence d’origine" v=${o} set=${setO} all="Toutes"/><${Codes} d=${d} id="st-t" label="Agence de destination" v=${t} set=${setT} all="Toutes"/></div>
    <${Table} cols=${cols} rows=${rows} empty="Aucun colis en stock avec ces filtres."/></div></div>`;
}
function Shipments({ d, open, all, u }) {
  const [o, setO] = useState(''), [t, setT] = useState(''), [q, setQ] = useState(''), [st, setSt] = useState('');
  const mine = all ? d.shipments : d.shipments.filter(s => s.origin_agency_id === u.agency_id || s.destination_agency_id === u.agency_id || d.scan_logs.some(l => l.shipment_id === s.id && l.agency_id === u.agency_id) || s.heading_to === u.agency_id);
  const rows = mine.filter(s => (!o || s.origin_agency_id === o) && (!t || s.destination_agency_id === t) && (!st || s.status === st) && match(s, q)).sort(by(s => s.created_at));
  const cost = all ? C.costs(d) : null;
  const extra = all ? [['Prix client', s => html`<span class="num">${eur(s.client_price_paid)}</span>`], ['Coût pro', s => html`<span class="num">${eur(cost[s.id] || 0)}</span>`], ['Marge', s => html`<b class="num">${eur((s.payment_status === 'refunded' ? 0 : s.client_price_paid) - (cost[s.id] || 0))}</b>`]] : [['Paiement', s => html`<${Tag} k=${s.payment_status} map=${C.PAY}/>`]];
  return html`<div class="col" style=${{ gap: 20 }}><h1>${all ? 'Tous les colis' : 'Envois de l’agence'}</h1><div class="filters"><${Field} id="en-q" label="Recherche" placeholder="Numéro ou nom" value=${q} onInput=${e => setQ(e.target.value)}/>
    <${Field} as="select" id="en-s" label="Statut" value=${st} onChange=${e => setSt(e.target.value)}><option value="">Tous</option>${Object.entries(C.STATUS).map(([k, v]) => html`<option key=${k} value=${k}>${v}</option>`)}</${Field}><${Codes} d=${d} id="en-o" label="Agence d’origine" v=${o} set=${setO} all="Toutes"/><${Codes} d=${d} id="en-t" label="Agence de destination" v=${t} set=${setT} all="Toutes"/></div>
    <${Table} cols=${colsFor(d, open, extra)} rows=${rows} empty="Aucun colis ne correspond à ces filtres."/></div>`;
}
function Trips({ d, act, from, admin }) {
  const rows = d.trips.filter(t => !from || t.origin_agency_id === from || t.destination_agency_id === from).sort(by(t => t.created_at));
  return html`<div class="col" style=${{ gap: 20 }}><h1>${admin ? 'Missions pro' : 'Lots au départ et à l’arrivée'}</h1><${Table} empty="Aucun lot. Créez-en un depuis le stock." rows=${rows} cols=${[
    ['Lot', t => html`<span class="code">${t.trip_code}</span>`], ['Trajet', t => html`<b>${ag(d, t.origin_agency_id).code} → ${ag(d, t.destination_agency_id).code}</b>`], ['Colis', t => t.parcel_count], ['Poids', t => html`<span class="num">${dec(t.total_weight_kg)} kg</span>`],
    ['Transporteur', t => C.user(d, t.carrier_id)?.company_name || '—'], ['Prix pro HT', t => admin && t.status === 'open' ? html`<${PriceEdit} key=${t.carrier_price_pro} t=${t} act=${act}/>` : html`<b class="num">${eur(t.carrier_price_pro)}</b>`], ['Statut', t => html`<div><${Tag} k=${t.status} map=${C.TRIP}/>${t.note ? html`<br/><small>${t.note}</small>` : null}</div>`],
    ['', t => t.status === 'open' ? html`<button class="btn small" onClick=${() => act(x => C.cancelTrip(x, t.id), true)}>Annuler le lot</button>` : admin && t.status === 'delivered' ? html`<button class="btn small" onClick=${() => act(x => C.payTrip(x, t.id), true)}>Marquer payé</button>` : null]]}/></div>`;
}
function PriceEdit({ t, act }) {
  const [v, set] = useState(String(t.carrier_price_pro).replace('.', ','));
  const save = () => { const n = numb(v); if (n > 0 && n !== t.carrier_price_pro) act(x => { C.trip(x, t.id).carrier_price_pro = C.r2(n); return { ok: true, tone: 'ok', title: `Prix de ${t.trip_code} modifié` }; }, true); else set(String(t.carrier_price_pro).replace('.', ',')); };
  return html`<input id=${'price-' + t.id} style=${{ width: 100 }} inputMode="decimal" aria-label=${'Prix pro de ' + t.trip_code} value=${v} onInput=${e => set(e.target.value)} onBlur=${save} onKeyDown=${e => e.key === 'Enter' && e.target.blur()}/>`;
}
function ParcelModal({ d, act, sid, close, label, admin }) {
  const s = d.shipments.find(x => x.id === sid), to = ag(d, s.destination_agency_id);
  return html`<${Modal} title=${s.tracking_code} close=${close}><div class="row"><${Tag} k=${s.status} map=${C.STATUS}/><${Tag} k=${s.payment_status} map=${C.PAY}/><b>${eur(s.client_price_paid)}</b><span>${dec(s.weight_kg)} kg · ${s.length_cm} × ${s.width_cm} × ${s.height_cm} cm · volumétrique ${dec(s.volumetric_weight_kg)} kg</span></div>
    <div class="grid2"><p><b>De ${s.sender_name}</b><br/>${s.sender_address}<br/>${s.sender_postal_code} ${s.sender_city}<br/>${s.sender_phone}<br/>${s.origin_agency_code} · ${s.origin_agency_name}</p><p><b>Vers ${s.recipient_name}</b><br/>${s.recipient_address}<br/>${s.recipient_postal_code} ${s.recipient_city}<br/>${s.recipient_phone}<br/>${to.code} · ${to.name}</p></div>
    <ul class="hist">${d.scan_logs.filter(l => l.shipment_id === sid).reverse().map(l => html`<li key=${l.id}><span class="soft num">${when(l.created_at)}</span><span>${EV[l.action]}, ${ag(d, l.agency_id)?.code || ''} <small>par ${C.user(d, l.user_id)?.name}</small></span></li>`)}</ul>
    <div class="row"><button class="btn main" onClick=${label}>Étiquette et reçu</button>${s.payment_status === 'pending' ? html`<button class="btn" onClick=${() => act(x => C.setPayment(x, sid, 'paid'))}>Encaisser ${eur(s.client_price_paid)}</button>` : null}${admin && s.payment_status === 'paid' ? html`<button class="btn" onClick=${() => act(x => C.setPayment(x, sid, 'refunded'))}>Marquer remboursé</button>` : null}</div></${Modal}>`;
}

/* ================= TRANSPORTEUR : ne lit que C.carrierTrips() ================= */
const gps = a => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`${a.address}, ${a.postal_code} ${a.city}`);
const Place = ({ t, a }) => html`<p><b>${t} : ${a.name} (${a.code})</b><br/>${a.address}, ${a.postal_code} ${a.city}<br/><span class="soft">${a.phone} · ${a.hours}</span></p>`;
function Market({ trips, act, u }) {
  const [sort, setSort] = useState('new'), [from, setFrom] = useState('');
  const all = trips.filter(t => t.status === 'open'), open = all.filter(t => !from || t.from.code === from).sort(by(t => sort === 'price' ? t.carrier_price_pro : sort === 'kg' ? -t.total_weight_kg : t.created_at));
  return html`<div class="col" style=${{ gap: 16 }}><h1>${all.length ? `${all.length} lot${all.length > 1 ? 's' : ''} disponible${all.length > 1 ? 's' : ''}` : 'Aucun lot disponible'}</h1>
    ${all.length ? html`<div class="filters" style=${{ maxWidth: 520 }}><${Field} as="select" id="mk-f" label="Départ" value=${from} onChange=${e => setFrom(e.target.value)}><option value="">Tous les départs</option>${[...new Set(all.map(t => t.from.code))].map(c => html`<option key=${c}>${c}</option>`)}</${Field}><${Field} as="select" id="mk-s" label="Trier par" value=${sort} onChange=${e => setSort(e.target.value)}><option value="new">Plus récents</option><option value="price">Prix le plus élevé</option><option value="kg">Poids le plus léger</option></${Field}></div>`
      : html`<p class="empty">Les nouveaux lots publiés par les agences apparaîtront ici. En démonstration, créez-en un depuis Agence, puis Stock.</p>`}
    <div>${open.map(t => html`<article class="lot" key=${t.id}><div><div class="way">${t.from.city} → ${t.to.city}</div><span>${t.from.name} (${t.from.code}) vers ${t.to.name} (${t.to.code})</span><br/><small class="code">${t.trip_code}</small></div><div><b>${t.parcel_count} colis</b><br/>${dec(t.total_weight_kg)} kg · ${dec(t.total_volume_m3, 3)} m³</div><div><small>Prix pro HT</small><br/><b class="price" style=${{ fontSize: 32 }}>${eur(t.carrier_price_pro)}</b></div><button class="btn main" onClick=${() => { if (act(x => C.takeTrip(x, t.id, u.id), true).ok) location.hash = 'transporteur-tournee'; }}>Prendre le lot</button></article>`)}</div></div>`;
}
function Tour({ trips, act, u }) {
  const mine = trips.filter(t => t.status === 'assigned' || t.status === 'picked_up').sort(by(t => t.created_at));
  return html`<div class="col" style=${{ gap: 24 }}><h1>Ma tournée active</h1>${mine.length ? mine.map(t => html`<${Mission} key=${t.id} t=${t} act=${act} u=${u}/>`) : html`<p class="empty">Aucune mission en cours. <a href="#transporteur-bourse">Voir les lots disponibles</a></p>`}</div>`;
}
function Mission({ t, act, u }) {
  const [r, setR] = useState(null), [who, setWho] = useState(''), [note, setNote] = useState('');
  const loading = t.status === 'assigned', k = loading ? 'up' : 'down', n = t.parcels.filter(p => p[k]).length, N = t.parcels.length;
  const scan = c => { const x = act(y => (loading ? C.carrierLoad : C.carrierDrop)(y, t.id, u.id, c)); setR(x); return x; };
  return html`<article class="panel" style=${{ gap: 20 }}><div class="row between"><div><h2>${t.from.code} → ${t.to.code}</h2><span class="code">${t.trip_code}</span></div><div class="row"><${Tag} k=${t.status} map=${C.TRIP}/><b class="price" style=${{ fontSize: 30 }}>${eur(t.carrier_price_pro)} HT</b></div></div>
    <div class="grid2"><div class="col"><${Place} t="Départ" a=${t.from}/><${Place} t="Arrivée" a=${t.to}/><a class="btn" target="_blank" rel="noopener" href=${gps(loading ? t.from : t.to)}>Itinéraire GPS vers ${loading ? t.from.code : t.to.code}</a></div>
      <div class="col" style=${{ gap: 8 }}><div class="count"><b>${n} / ${N}</b> colis ${loading ? 'chargés' : 'déposés'}</div><div class="bar"><i style=${{ width: (100 * n / N) + '%' }}></i></div><ul class="list">${t.parcels.map(p => html`<li key=${p.tracking_code}><span class="code">${p.tracking_code}</span><small>${dec(p.weight_kg)} kg · ${p.dims}</small><span class=${'tag ' + (p[k] ? 'ok' : '')}>${p[k] ? (loading ? 'Chargé' : 'Déposé') : 'À scanner'}</span></li>`)}</ul></div></div>
    ${n < N ? html`<${ScanBox} key=${k} id=${'t-' + t.id + k} placeholder="Colis : COL-…" onScan=${scan} demo=${t.parcels.filter(p => !p[k]).map(p => [p.tracking_code, ''])}/>` : null}<${Result} r=${r}/>
    ${loading ? html`<div class="row">${n ? html`<button class="btn" onClick=${() => setR(act(x => C.departPartial(x, t.id, u.id)))}>Partir avec ${n} colis sur ${N}</button>` : html`<button class="btn" onClick=${() => act(x => C.releaseTrip(x, t.id, u.id), true)}>Rendre le lot</button>`}</div>`
      : html`<form class="fields" onSubmit=${e => { e.preventDefault(); const x = act(y => C.validateDrop(y, t.id, u.id, who, note), true); if (!x.ok) setR(x); }}><${Field} id=${'who-' + t.id} cls="s3" label="Réceptionné par" value=${who} onInput=${e => setWho(e.target.value)} autoComplete="off"/><${Field} id=${'note-' + t.id} cls="s3" label=${n < N ? 'Commentaire sur l’écart' : 'Commentaire (facultatif)'} value=${note} onInput=${e => setNote(e.target.value)} autoComplete="off"/><button class="btn main big">Valider le dépôt</button></form>`}</article>`;
}
function History({ trips }) {
  const h = trips.filter(t => t.status === 'delivered' || t.status === 'paid').sort(by(t => t.delivered_at)), sum = k => h.filter(t => t.status === k).reduce((n, t) => n + t.carrier_price_pro, 0);
  return html`<div class="col" style=${{ gap: 20 }}><h1>Missions et paiements</h1><div class="kpis"><div><b>${eur(sum('delivered'))}</b>à recevoir HT</div><div><b>${eur(sum('paid'))}</b>déjà payés HT</div><div><b>${h.length}</b>missions livrées</div></div>
    <${Table} empty="Vos missions livrées apparaîtront ici." rows=${h} cols=${[['Mission', t => html`<span class="code">${t.trip_code}</span>`], ['Trajet', t => html`<b>${t.from.code} → ${t.to.code}</b>`], ['Colis', t => t.parcel_count], ['Livré le', t => when(t.delivered_at)], ['Reçu par', t => t.receiver], ['Prix pro HT', t => html`<b class="num">${eur(t.carrier_price_pro)}</b>`], ['Paiement', t => html`<${Tag} k=${t.status} map=${{ delivered: 'À payer', paid: 'Payé' }}/>`]]}/></div>`;
}

/* ================= ADMIN ================= */
function Overview({ d, reset }) {
  const [sure, setSure] = useState(false), c = C.costs(d), inc = d.shipments.filter(s => s.payment_status !== 'refunded').reduce((n, s) => n + s.client_price_paid, 0), out = Object.values(c).reduce((a, b) => a + b, 0), due = d.shipments.filter(s => s.payment_status === 'pending').reduce((n, s) => n + s.client_price_paid, 0);
  const max = Math.max(1, ...Object.keys(C.STATUS).map(k => d.shipments.filter(s => s.status === k).length));
  return html`<div class="col" style=${{ gap: 28 }}><h1>${eur(inc - out)} de marge sur ${d.shipments.length} colis</h1><div class="kpis"><div><b>${eur(inc)}</b>prix clients</div><div><b>${eur(out)}</b>coût transport pro HT</div><div><b>${eur(due)}</b>reste à encaisser</div><div><b>${d.trips.filter(t => t.status === 'open').length}</b>en attente d’un transporteur (lots)</div></div>
    <p class="soft">Le coût ne compte que les lots acceptés, répartis selon le poids. La TVA n’est pas calculée.</p>
    <div class="grid2"><div class="col"><h2>Où en sont les colis</h2>${Object.entries(C.STATUS).map(([k, t]) => { const n = d.shipments.filter(s => s.status === k).length; return html`<div key=${k}><div class="row between"><span>${t}</span><b>${n}</b></div><div class="bar"><i style=${{ width: 100 * n / max + '%' }}></i></div></div>`; })}</div>
    <div class="col"><h2>Stock par site</h2><ul class="list">${d.agencies.map(a => html`<li key=${a.id}><span><b>${a.code}</b> ${a.name}</span><b>${C.stockOf(d, a.id).length} colis</b></li>`)}</ul></div></div>
    <div class="demo"><p>Les données de démonstration restent dans ce navigateur.</p><div class="row">${sure ? html`<button class="btn main" onClick=${() => { reset(); setSure(false); }}>Oui, tout effacer</button><button class="btn" onClick=${() => setSure(false)}>Garder mes données</button>` : html`<button class="btn" onClick=${() => setSure(true)}>Recharger la démonstration</button>`}</div></div></div>`;
}
const AB = { name: '', code: '', is_warehouse_hub: false, address: '', postal_code: '', city: '', phone: '', hours: '' };
function Agencies({ d, act }) {
  const [f, setF] = useState(null), [e, setE] = useState('');
  const save = ev => {
    ev.preventDefault(); const code = f.code.trim().toUpperCase();
    if (!/^[A-Z0-9]+-[0-9]{2,}$/.test(code)) return setE('Code attendu : lettres, tiret, chiffres. Exemple : AG-03');
    if (d.agencies.some(a => a.code === code && a.id !== f.id)) return setE('Ce code existe déjà.');
    if (!f.name.trim() || !f.address.trim() || !f.city.trim() || !/^\d{5}$/.test(f.postal_code)) return setE('Nom, adresse, ville et code postal à 5 chiffres sont nécessaires.');
    act(x => { if (f.id) Object.assign(ag(x, f.id), f, { code }); else { const id = 'a' + Date.now(); x.agencies.push({ ...f, id, code }); x.users.push({ id: 'u' + id, role: 'agent', name: 'Agent ' + f.name.trim(), email: '', phone: '', agency_id: id, company_name: null }); } return { ok: true, tone: 'ok', title: `${code} enregistré`, text: f.id ? '' : 'Un agent a été créé pour ce site.' }; }, true); setF(null); setE('');
  };
  const F = (k, l, c) => html`<${Field} id=${'ag-' + k} label=${l} cls=${c} value=${f[k]} onInput=${x => setF({ ...f, [k]: x.target.value })}/>`;
  return html`<div class="col" style=${{ gap: 20 }}><div class="row between"><h1>Agences et entrepôts</h1><button class="btn main" onClick=${() => setF(AB)}>Ajouter un site</button></div>
    <${Table} rows=${d.agencies} cols=${[['Code', a => html`<b>${a.code}</b>`], ['Nom', a => a.name], ['Type', a => a.is_warehouse_hub ? 'Entrepôt' : 'Agence'], ['Adresse', a => `${a.address}, ${a.postal_code} ${a.city}`], ['Horaires', a => a.hours], ['', a => html`<button class="btn small" onClick=${() => setF({ ...a })}>Modifier</button>`]]}/>
    ${f ? html`<${Modal} title=${f.id ? f.code : 'Nouveau site'} close=${() => { setF(null); setE(''); }}><form class="fields" onSubmit=${save}>${F('name', 'Nom complet', 's4')}${F('code', 'Code', 's2')}${F('address', 'Adresse', '')}${F('postal_code', 'Code postal', 's2')}${F('city', 'Ville', 's4')}${F('phone', 'Téléphone', 's3')}${F('hours', 'Horaires', 's3')}
      <label class="row"><input id="ag-hub" type="checkbox" checked=${f.is_warehouse_hub} onChange=${x => setF({ ...f, is_warehouse_hub: x.target.checked })}/>Entrepôt de regroupement et dispatch</label>${e ? html`<p class="bad" role="alert">${e}</p>` : null}<button class="btn main">Enregistrer</button></form></${Modal}>` : null}</div>`;
}
function Tariffs({ d, act }) {
  const [t, setT] = useState(() => JSON.parse(JSON.stringify(d.tariffs), (k, v) => typeof v === 'number' ? String(v).replace('.', ',') : v)), [bad, setBad] = useState(false);
  const I = (path, l, id) => html`<input id=${id} aria-label=${l} inputMode="decimal" value=${path.reduce((o, k) => o[k], t)} onInput=${e => { const n = structuredClone(t); path.slice(0, -1).reduce((o, k) => o[k], n)[path.at(-1)] = e.target.value; setT(n); setBad(false); }}/>`;
  const save = e => {
    e.preventDefault(); const n = JSON.parse(JSON.stringify(t), (k, v) => typeof v === 'string' ? numb(v) : v);
    if (n.client.rows.some(r => !(r.max > 0 && r.local > 0 && r.national > 0)) || n.client.rows.some((r, i, a) => i && r.max <= a[i - 1].max)) return setBad(true);
    act(x => { x.tariffs = n; return { ok: true, tone: 'ok', title: 'Tarifs enregistrés', text: 'Ils s’appliquent aux prochains colis et lots.' }; }, true);
  };
  return html`<form class="col" style=${{ gap: 24 }} onSubmit=${save}><h1>Tarifs</h1><div class="grid2"><div class="col"><h2>Particuliers</h2><table><thead><tr><th>Jusqu’à (kg)</th><th>Local (€)</th><th>National (€)</th></tr></thead><tbody>${t.client.rows.map((r, i) => html`<tr key=${i}>${['max', 'local', 'national'].map(k => html`<td key=${k}>${I(['client', 'rows', i, k], `Ligne ${i + 1}, ${k}`, `tc-${i}-${k}`)}</td>`)}</tr>`)}<tr><td>Par kg en plus</td><td>${I(['client', 'extra', 'local'], 'Supplément local', 'tc-xl')}</td><td>${I(['client', 'extra', 'national'], 'Supplément national', 'tc-xn')}</td></tr></tbody></table><small>Le tarif local s’applique quand départ et arrivée sont dans le même département. Le poids retenu est le plus grand entre réel et volumétrique.</small></div>
    <div class="col"><h2>Transporteurs (HT)</h2><table><tbody>${[['hub', 'Forfait par lot via un entrepôt'], ['direct', 'Forfait par lot entre agences'], ['kg', 'Par kg'], ['m3', 'Par m³']].map(([k, l]) => html`<tr key=${k}><td>${l}</td><td style=${{ width: 130 }}>${I(['pro', k], l, 'tp-' + k)}</td></tr>`)}</tbody></table><small>Le prix de chaque lot encore disponible se modifie aussi dans Missions.</small></div></div>
    ${bad ? html`<p class="bad" role="alert">Les prix doivent être supérieurs à 0 et les poids doivent augmenter ligne après ligne.</p>` : null}<div><button class="btn main">Enregistrer les tarifs</button></div></form>`;
}
function Journal({ d }) {
  return html`<div class="col" style=${{ gap: 28 }}><h1>Journal</h1><div class="col"><h2>Messages aux clients (simulés, rien n’est envoyé)</h2><${Table} empty="Aucun message." rows=${[...d.notifications].reverse()} cols=${[['Date', n => html`<span class="num">${when(n.created_at)}</span>`], ['Vers', n => html`${n.to_phone}<br/><small>${n.to_email}</small>`], ['Message', n => n.message]]}/></div>
    <div class="col"><h2>Derniers scans</h2><${Table} empty="Aucun scan." rows=${[...d.scan_logs].reverse().slice(0, 40)} cols=${[['Date', l => html`<span class="num">${when(l.created_at)}</span>`], ['Colis', l => html`<span class="code">${d.shipments.find(s => s.id === l.shipment_id)?.tracking_code}</span>`], ['Action', l => EV[l.action]], ['Site', l => ag(d, l.agency_id)?.code], ['Par', l => C.user(d, l.user_id)?.name]]}/></div></div>`;
}

/* ================= APPLICATION ================= */
const VIEWS = {
  agence: [['nouveau', 'Nouveau colis'], ['scan', 'Scanner'], ['stock', 'Stock'], ['envois', 'Envois'], ['lots', 'Lots']],
  transporteur: [['bourse', 'Lots disponibles'], ['tournee', 'Ma tournée'], ['historique', 'Historique']],
  admin: [['synthese', 'Synthèse'], ['colis', 'Colis'], ['missions', 'Missions'], ['agences', 'Agences'], ['tarifs', 'Tarifs'], ['journal', 'Journal']]
};
const readHash = () => { const [a, b] = location.hash.slice(1).split('-'); const v = VIEWS[a]; return v ? [a, v.some(x => x[0] === b) ? b : v[0][0]] : ['client', '']; };
function App() {
  const [d, setD] = useState(() => { const s = store.get(KEY, null); return s?.v === 1 ? s : C.seed(); }), cur = useRef(d);
  const [[space, tab], setR] = useState(readHash), [who, setWho] = useState(() => store.get('rc-who', {})), [toast, setToast] = useState(null), [modal, setModal] = useState(null);
  useEffect(() => { const h = () => { setR(readHash()); setModal(null); setToast(null); scrollTo(0, 0); }; addEventListener('hashchange', h); return () => removeEventListener('hashchange', h); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4500); return () => clearTimeout(t); }, [toast]);
  const put = n => { cur.current = n; setD(n); store.set(KEY, n); };
  /* Applique une opération sur une copie : en cas de refus, rien ne change. */
  const act = (fn, loud) => { const n = structuredClone(cur.current), r = fn(n); if (r.ok) put(n); if (loud) setToast(r); return r; };
  const role = { agence: 'agent', transporteur: 'carrier' }[space], list = role ? d.users.filter(u => u.role === role) : [], u = list.find(x => x.id === who[space]) || list[0];
  const open = id => setModal({ k: 'parcel', id }), label = id => setModal({ k: 'label', id });
  let body;
  if (space === 'agence') body = { nouveau: () => html`<${NewParcel} key=${u.id} d=${d} act=${act} u=${u} openLabel=${label}/>`, scan: () => html`<${Scan} key=${u.id} d=${d} act=${act} u=${u}/>`, stock: () => html`<${Stock} key=${u.id} d=${d} act=${act} u=${u} open=${open}/>`, envois: () => html`<${Shipments} key=${u.id} d=${d} u=${u} open=${open}/>`, lots: () => html`<${Trips} d=${d} act=${act} from=${u.agency_id}/>` }[tab]();
  else if (space === 'transporteur') { const trips = C.carrierTrips(d, u.id); body = html`<${{ bourse: Market, tournee: Tour, historique: History }[tab]} trips=${trips} act=${act} u=${u}/>`; }
  else if (space === 'admin') body = { synthese: () => html`<${Overview} d=${d} reset=${() => { put(C.seed()); setToast({ tone: 'ok', title: 'Démonstration rechargée' }); }}/>`, colis: () => html`<${Shipments} d=${d} all open=${open}/>`, missions: () => html`<${Trips} d=${d} act=${act} admin/>`, agences: () => html`<${Agencies} d=${d} act=${act}/>`, tarifs: () => html`<${Tariffs} d=${d} act=${act}/>`, journal: () => html`<${Journal} d=${d}/>` }[tab]();
  return html`<header class="top"><div class="wrap"><a class="logo" href="#client"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 1l13 7v14l-13 7-13-7V8z" fill="#fff"/><path d="M15 15l13-7v14l-13 7z" fill="#c23b13"/><path d="M8 4.8l13 7V17l-3 1.6v-5L5 6.500z" fill="#1d2023"/></svg>${APP_NAME}</a>
      <nav class="spaces" aria-label="Espaces">${[['client', 'Suivi client'], ['agence', 'Agence'], ['transporteur', 'Transporteur'], ['admin', 'Admin']].map(([k, t]) => html`<a key=${k} href=${'#' + k} aria-current=${k === space ? 'page' : null}>${t}</a>`)}</nav></div></header>
    ${role ? html`<div class="who"><div class="wrap"><b>${role === 'agent' ? `${ag(d, u.agency_id).name} · ${ag(d, u.agency_id).code}` : u.company_name}</b><label htmlFor="who">Connecté en tant que<select id="who" value=${u.id} onChange=${e => { const n = { ...who, [space]: e.target.value }; setWho(n); store.set('rc-who', n); }}>${list.map(x => html`<option key=${x.id} value=${x.id}>${x.name}${x.agency_id ? ` (${ag(d, x.agency_id).code})` : ''}</option>`)}</select></label></div></div>` : null}
    ${VIEWS[space] ? html`<${Tabs} base=${space} items=${VIEWS[space]} cur=${tab}/><main class="wrap">${body}</main>` : html`<${Client} d=${d}/>`}
    ${modal?.k === 'parcel' ? html`<${ParcelModal} d=${d} act=${act} sid=${modal.id} admin=${space === 'admin'} close=${() => setModal(null)} label=${() => label(modal.id)}/>` : null}
    ${modal?.k === 'label' ? html`<${LabelModal} d=${d} s=${d.shipments.find(s => s.id === modal.id)} close=${() => setModal(null)}/>` : null}
    <${Result} r=${toast} cls="toast"/>`;
}
ReactDOM.createRoot(document.getElementById('app')).render(html`<${App}/>`);
