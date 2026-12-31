/* Écrans : site des particuliers, puis espace professionnel (agence / entrepôt, transporteur, administration). */
const C = Core, KEY = 'rc-state-v2';
const by = f => (a, b) => (f(a) < f(b) ? 1 : -1);
const ag = (d, i) => C.agency(d, i);
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

function Tabs({ base, items, cur }) {
  return html`<nav class="tabs"><div class="wrap">${items.map(([k, t]) => html`<a key=${k} href=${`#${base}-${k}`} aria-current=${k === cur ? 'page' : null}>${t}</a>`)}</div></nav>`;
}

/* ================= CLIENT ================= */
/* Scène d'accueil : l'arche s'ouvre sur le détroit. Ses couleurs viennent du style (voir styles.css). */
const ARCH = 'M315 500V330A190 190 0 1 1 625 330V500Z';
const Wheel = ({ x }) => html`<g><circle cx=${x} cy="492" r="25" fill="#101014"/><circle cx=${x} cy="492" r="13" fill="#c9c7cc"/><circle cx=${x} cy="492" r="5" fill="#101014"/></g>`;
const Palm = ({ x, y, k }) => html`<g transform=${`translate(${x} ${y}) scale(${k})`} fill="var(--leaf)"><path d="M-7 0C-5-90-1-180 9-262h9C10-180 9-90 9 0z"/>${[-168, -138, -100, -62, -24, 8, 34, 150].map(r => html`<path key=${r} transform=${`translate(13 -262) rotate(${r})`} d="M0 0C32-26 78-28 118 6 84-4 62-2 46 4 30 6 14 6 0 0z"/>`)}</g>`;
const Scene = () => html`<svg viewBox="60 0 700 540" role="img" aria-label="Un camion et des colis devant une arche marocaine ouverte sur la mer, avec un ferry">
  <defs><clipPath id="arch"><path d=${ARCH}/></clipPath><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sky1)"/><stop offset="1" stopColor="var(--sky2)"/></linearGradient></defs>
  <${Palm} x="140" y="500" k="1.02"/><${Palm} x="716" y="500" k=".8"/>
  <path d=${ARCH} fill="none" stroke="var(--brand-deep)" strokeWidth="92"/><path d=${ARCH} fill="none" stroke="var(--stone2)" strokeWidth="52"/><path d="M315 500V330A190 190 0 1 1 625 330V500" fill="none" stroke="var(--stone1)" strokeWidth="52" strokeDasharray="26 26"/>
  <g clipPath="url(#arch)"><path d="M270 20h400v240H270z" fill="url(#sky)"/><circle cx="545" cy="150" r="44" fill="var(--sun)"/>
    <path d="M270 226c40-34 66-46 96-40 26 6 40 30 70 32 26 2 34 14 60 18v26H270z" fill="var(--hill)" opacity=".55"/><path d="M470 252c44-8 60-40 98-46 34-4 60 16 100 24v34H470z" fill="var(--hill)" opacity=".8"/>
    <path d="M270 250h400v260H270z" fill="var(--sea)"/><path d="M505 268h80M520 282h52M532 296h28" stroke="var(--sun)" strokeWidth="4" strokeLinecap="round" opacity=".85"/><path d="M330 300h46M300 320h36M590 316h40" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".35"/>
    <path d="M352 262h120l-12 22h-98z" fill="#fff"/><path d="M356 270h112l-3 6H359z" fill="var(--brand)"/><path d="M366 246h84v16h-84zM376 234h52v12h-52z" fill="#fff"/><path d="M406 218h14v16h-14z" fill="var(--stone1)"/><path d="M374 252h68" stroke="var(--brand)" strokeWidth="3" strokeDasharray="5 5"/></g>
  <path d="M-3000 500h6000v400h-6000z" fill="var(--road)"/><path d="M-3000 526h6000" stroke="#fff" strokeWidth="3" strokeDasharray="44 40" opacity=".4"/>
  <path d="M236 506h452v8H236z" fill="#000" opacity=".35"/>
  <path d="M246 330q0-8 8-8h298q8 0 8 8v140H246z" fill="#fff"/><path d="M246 442h314v28H246z" fill="#e4e2e8"/><path d="M246 330q0-8 8-8h298q8 0 8 8v6H246z" fill="#f2f1f5"/><path d="M258 456h290" stroke="#c9c7cc" strokeWidth="3" strokeDasharray="16 12"/>
  <g transform="translate(403 388)" fill="var(--brand)"><path d="M-30-30h60v60h-60z"/><path d="M0-42.400 42.400 0 0 42.400-42.400 0z"/><path d="M-15-15h30v30h-30zM0-21.200 21.200 0 0 21.200-21.200 0z" fill="#fff"/><circle r="7"/></g>
  <path d="M566 470V356q0-14 12-16 26-2 44 18l8 16h12q14 0 20 13l24 50q4 9 4 20v13z" fill="var(--cab)"/><path d="M606 386h32q8 0 12 8l19 41h-63z" fill="#cfe3ea"/><path d="M606 435l24-49h14l-24 49z" fill="#e9f3f6"/><path d="M582 446h16" stroke="#101014" strokeWidth="4" strokeLinecap="round" opacity=".5"/><path d="M676 448h14v14h-14z" fill="#fff7d6"/><path d="M240 470h452v12H240z" fill="#101014"/>
  ${[284, 340, 396, 636].map(x => html`<${Wheel} key=${x} x=${x}/>`)}
  <path d="M92 430h78v72H92z" fill="#c98b52"/><path d="M92 430h78v16H92z" fill="#dca66f"/><path d="M123 430h15v72h-15z" fill="#f3dabb"/><path d="M172 456h56v46h-56z" fill="#b5763f"/><path d="M172 456h56v11h-56z" fill="#cf9560"/><path d="M194 456h11v46h-11z" fill="#eccaa3"/><path d="M106 378h52v52h-52z" fill="#b5763f"/><path d="M106 378h52v12h-52z" fill="#dca66f"/><path d="M127 378h11v52h-11z" fill="#f3dabb"/></svg>`;
const EV = { created: 'Enregistré au guichet', pickup_scan: 'Chargé, en route', hub_scan: 'Trié à l’entrepôt', arrival_scan: 'Arrivé en agence', client_pickup: 'Remis au client', edited: 'Coordonnées corrigées', cancelled: 'Annulé', damaged: 'Dommage signalé', lost: 'Déclaré perdu', found: 'Retrouvé', refused: 'Refusé, retour à l’expéditeur', unclaimed: 'Non retiré, retour à l’expéditeur' };
function Client({ d }) {
  const [code, setCode] = useState(() => store.get('rc-track', '')), [v, set] = useState(code);
  const show = c => { store.set('rc-track', c); setCode(c); set(c); };
  const s = code ? C.publicView(d, code) : null;
  const multi = d.orders.find(o => { const l = C.live(d, o.id); return l.length > 1 && l.some(x => x.status === 'arrived_at_agency'); }), way = d.shipments.find(x => x.status === 'in_transit');
  const demo = [multi && ['Lien personnel, arrivé', multi.pickup_token], way && ['Lien personnel, en route', C.order(d, way.order_id).pickup_token], multi && ['Numéro d’étiquette seul', C.live(d, multi.id)[0].tracking_code]].filter(Boolean);
  return html`<section class="hero motif"><div class="wrap"><div class="say"><h1>Vos colis entre l’Europe et le Maroc</h1><p class="lead">Déposez en agence, suivez la route, retirez avec un QR code.</p>
      <div class="track"><form onSubmit=${e => { e.preventDefault(); show(v.trim()); }}><input id="track" value=${v} onInput=${e => set(e.target.value)} aria-label="Numéro de suivi ou code de retrait" placeholder="Où est mon colis ? COL-…" autoComplete="off"/><button class="btn main">Suivre</button></form>
      <small>Numéro de l’étiquette, ou code PK de votre reçu.</small></div></div><${Scene}/></div></section>
  <main class="wrap col" style=${{ gap: 56 }}>${s ? html`<${Tracking} s=${s}/>` : code ? html`<div class="res err" role="status"><b>Aucun colis pour ce code</b><span>Vérifiez les lettres et les chiffres sur votre reçu.</span></div>` : null}
    <div class="demo"><small>Démonstration : ouvrez la page comme le ferait un client</small><div class="chips">${demo.map(([t, c]) => html`<button key=${c} onClick=${() => show(c)}>${t} · <span class="code">${c}</span></button>`)}</div></div>
    <section class="col" style=${{ gap: 22 }}><h2 style=${{ fontSize: 34 }}>Envoyer un colis, simplement</h2><div class="how">${HOW.map(([t, x, pic, left]) => html`<div key=${t}><svg viewBox=${`${left} 0 120 80`} aria-hidden="true">${pic}</svg><h3>${t}</h3><p>${x}</p></div>`)}</div></section>
    <${Estimate} d=${d}/><${Network} d=${d}/></main>`;
}
const HOW = [
  ['Venez en agence', 'Votre colis est pesé devant vous. Vous payez sur place, en espèces ou par carte.', html`<path d="M22 66h76l-7-16H29z" fill="#2d3236"/><rect x="50" y="54" width="20" height="8" rx="1" fill="#ffe7a8"/><path d="M20 46h80v5H20z" fill="#80878d"/><path d="M36 14h48v32H36z" fill="#c98b52"/><path d="M36 14h48v8H36z" fill="#dba46d"/><path d="M55 14h10v32H55z" fill="#f0d3b0"/>`, 20],
  ['Suivez la route', 'Votre reçu porte un code personnel. Il montre où se trouve chaque colis.', html`<path d="M10 66h100v5H10z" fill="#2d3236"/><path d="M14 18h60v42H14z" fill="var(--brand)"/><path d="M30 28h28v20H30z" fill="#dba46d"/><path d="M41 28h6v20h-6z" fill="#f0d3b0"/><path d="M77 30h18l12 16v14H77z" fill="#80878d"/><path d="M82 35h11l7 11H82z" fill="#dcebee"/><circle cx="32" cy="61" r="8" fill="#14171a"/><circle cx="32" cy="61" r="3" fill="#dcd8d2"/><circle cx="91" cy="61" r="8" fill="#14171a"/><circle cx="91" cy="61" r="3" fill="#dcd8d2"/>`, 10],
  ['Retirez avec le QR code', 'Le destinataire présente le QR code à l’agence d’arrivée et repart avec ses colis.', html`<rect x="40" y="4" width="40" height="72" rx="6" fill="#2d3236"/><rect x="44" y="11" width="32" height="55" fill="#fff"/><path d="M48 22h9v9h-9zM63 22h9v9h-9zM48 37h9v9h-9zM60 34h4v4h-4zM66 40h6v6h-6zM60 43h3v3h-3zM68 34h4v3h-4z" fill="#14171a"/><path d="M48 52h24v7H48z" fill="var(--brand)"/><circle cx="60" cy="71" r="2" fill="#dcd8d2"/>`, 40]
];
function Estimate({ d }) {
  const [f, setF] = useState({ from: 'FR', to: 'MA', kg: '10' }), kg = numb(f.kg), at = { country: f.from }, cur = C.curOf(at), up = (k, v) => setF({ ...f, [k]: v });
  const q = kg > 0 ? C.clientPrice(d, at, { country: f.to }, { weight_kg: kg, length_cm: 0, width_cm: 0, height_cm: 0 }) : null, open = Object.entries(C.COUNTRIES).filter(([k]) => d.agencies.some(a => a.country === k && !a.is_warehouse_hub));
  const S = (k, l) => html`<${Field} as="select" id=${'es-' + k} label=${l} value=${f[k]} onChange=${e => up(k, e.target.value)}>${open.map(([c, x]) => html`<option key=${c} value=${c}>${x.name}</option>`)}</${Field}>`;
  return html`<section id="prix" class="est"><div class="col"><h2 style=${{ fontSize: 34 }}>Combien ça coûte ?</h2><p>Le prix se calcule au kilo, selon le pays.</p><div class="filters">${S('from', 'Départ')}${S('to', 'Arrivée')}<${Field} id="es-kg" label="Poids (kg)" inputMode="decimal" value=${f.kg} onInput=${e => up('kg', e.target.value)} autoComplete="off"/></div></div>
    <div class="big"><b>${q ? money(C.local(q.price, at, d.tariffs.fx), cur) : '—'}</b><span>${q ? `${dec(kg)} kg${q.min ? ', prix minimum' : `, à ${eur(q.rate)} le kilo`}` : 'Indiquez un poids.'}</span><small>Prix indicatif. Le prix final est celui de la balance, au guichet.</small></div></section>`;
}
function Network({ d }) {
  const [sel, setSel] = useState(''), lands = new Set(d.agencies.map(a => a.country));
  return html`<section id="agences" class="col" style=${{ gap: 18 }}><div><h2 style=${{ fontSize: 34 }}>Nos agences au Maroc et en Europe</h2><p class="soft">${plural(d.agencies.filter(a => !a.is_warehouse_hub).length, 'agence', 'agences')} dans ${plural(lands.size, 'pays', 'pays')}. Sites fictifs, pour la démonstration.</p></div>
    <div class="net"><${NetMap} d=${d} sel=${sel} pick=${setSel}/><ul class="sites">${d.agencies.map(a => html`<li key=${a.id}><button aria-expanded=${sel === a.id} onClick=${() => setSel(sel === a.id ? '' : a.id)}><b>${a.city}, ${C.COUNTRIES[a.country].name}</b><span>${a.is_warehouse_hub ? 'Entrepôt de tri' : 'Agence ' + a.name} · ${a.code}</span>${sel === a.id ? html`<span>${a.address}, ${a.postal_code} ${a.city}<br/>${a.hours}<br/>${a.phone}</span>` : null}</button></li>`)}</ul></div></section>`;
}
const SAY = { created: 'enregistré', in_transit: 'en route', at_hub: 'à l’entrepôt', arrived_at_agency: 'arrivé', delivered: 'remis', lost: 'introuvable, l’agence s’en occupe', cancelled: 'annulé' };
function Tracking({ s }) {
  const n = s.parcels.length, back = s.parcels.some(p => p.returning && p.status !== 'delivered'), rank = { created: 0, in_transit: 1, at_hub: 1, arrived_at_agency: 2, delivered: 3 };
  const cnt = k => s.parcels.filter(p => p.status === k).length;
  const title = back ? 'Votre colis revient à l’expéditeur' : n === 1 ? `Votre colis est ${SAY[s.parcels[0].status]}` : cnt('arrived_at_agency') ? `${cnt('arrived_at_agency')} colis sur ${n} à retirer` : cnt('delivered') === n ? 'Vos colis ont été remis' : `Vos ${n} colis sont suivis`;
  return html`<section class="col" style=${{ gap: 24 }}><div><h2 style=${{ fontSize: 34 }}>${title}</h2><p class="soft">${s.from} → ${s.to.name}</p></div>
    <div class="grid2"><div class="col" style=${{ gap: 28 }}>${s.parcels.map(p => html`<div class="col" key=${p.id}><div class="row between"><b class="code">${p.tracking_code}</b><span class="soft">${dec(p.weight_kg)} kg · ${p.label}</span></div>
      ${rank[p.status] >= 0 && !p.returning ? html`<ol class="steps">${['Enregistré', p.status === 'at_hub' ? 'À l’entrepôt' : 'En transit', 'En agence', 'Remis'].map((t, i) => html`<li key=${i} class=${(i <= rank[p.status] ? 'done ' : '') + (i === rank[p.status] ? 'now' : '')}>${t}</li>`)}</ol>` : null}
      <details open=${n === 1}><summary>Historique</summary><ul class="hist">${p.events.map((e, i) => html`<li key=${i}><span class="soft num">${when(e.at)}</span><span><b>${EV[e.action]}</b><br/>${e.where}</span></li>`)}</ul></details></div>`)}</div>
    <div class="col">${s.pickup_token ? html`<h3>Présentez ce QR code pour le retrait</h3><div class="ticket"><${QR} text=${s.pickup_token}/><b>${s.pickup_token}</b><span>${s.recipient_name}</span></div>`
      : s.private ? (s.parcels.every(p => p.status === 'delivered') ? null : html`<div class="res warn"><b>Pas encore à retirer</b><span>Votre QR code de retrait s’affichera ici dès l’arrivée en agence.</span></div>`)
        : s.parcels[0].status === 'arrived_at_agency' ? html`<div class="res warn"><b>QR code de retrait masqué</b><span>Ce numéro figure sur le carton. Pour retirer le colis, utilisez le code de votre reçu.</span></div>` : null}
      ${s.due ? html`<div class="res warn"><b>${money(s.due.amount, s.due.cur)} à payer</b><span>Le règlement se fait au guichet, avant la remise.</span></div>` : null}
      <h3>Agence de retrait</h3><p><b>${s.to.name}</b><br/>${s.to.address}<br/>${s.to.postal_code} ${s.to.city}, ${C.COUNTRIES[s.to.country].name}<br/>${s.to.hours}<br/>${s.to.phone}</p></div></div></section>`;
}

/* ================= AGENCE : GUICHET ================= */
const numb = v => parseFloat(String(v).replace(',', '.')) || 0;
const FORMATS = { S: ['Petit carton', 30, 20, 20], M: ['Carton moyen', 45, 35, 30], L: ['Grand carton', 60, 40, 40], V: ['Valise', 70, 45, 30], X: ['Grand sac', 80, 50, 40] };
const NOBODY = { name: '', phone: '', city: '', address: '', postal_code: '', email: '' };
const NEWP = () => ({ key: Math.random().toString(36).slice(2), weight_kg: '', length_cm: '', width_cm: '', height_cm: '' });
const EMPTY = () => ({ sender: NOBODY, recipient: NOBODY, to: '', contents: '', value: '', pay: 'cash', given: '', parcels: [NEWP()] });

function Person({ d, k, title, p, set, err, usual = [], children }) {
  const q = p.id ? '' : C.digits(p.phone).length >= 3 ? p.phone : p.name, hits = C.searchCustomers(d, q);
  const up = (f, v) => set({ ...p, id: null, [f]: v }), pick = c => set({ ...NOBODY, ...c });
  const F = (f, l, cls, x = {}) => html`<${Field} id=${`g-${k}-${f}`} label=${l} cls=${cls} err=${err[`${k}-${f}`]} value=${p[f]} onInput=${e => up(f, e.target.value)} autoComplete="off" ...${x}/>`;
  const list = hits.length ? hits : !p.name && !p.phone ? usual : [];
  return html`<fieldset><legend>${title}</legend><div class="fields">${children}${F('phone', 'Téléphone', 's3', { type: 'tel' })}${F('name', 'Nom', 's3')}</div>
    ${list.length ? html`<div class="known"><small style=${{ width: '100%' }}>${hits.length ? 'Déjà client, touchez pour remplir' : 'Destinataires habituels de ce client'}</small>${list.map(c => html`<button type="button" key=${c.id} onClick=${() => pick(c)}><b>${c.name}</b><br/>${c.phone} · ${c.city}</button>`)}</div>` : null}
    <div class="fields" style=${{ marginTop: 12 }}>${F('city', 'Ville', 's3')}${F('postal_code', 'Code postal (facultatif)', 's3')}${F('address', 'Adresse (facultatif)', '')}</div></fieldset>`;
}
function Desk({ d, act, u, print }) {
  const me = ag(d, u.agency_id), cur = C.curOf(me), dk = 'rc-desk-' + u.id;
  const [f, setF] = useState(() => ({ ...EMPTY(), ...store.get(dk, {}) })), [err, setErr] = useState({}), [last, setLast] = useState(null);
  const put = n => { setF(n); store.set(dk, n); }, up = (k, v) => { put({ ...f, [k]: v }); setErr({}); };
  const to = ag(d, f.to), nums = f.parcels.map(p => ({ weight_kg: numb(p.weight_kg), length_cm: numb(p.length_cm), width_cm: numb(p.width_cm), height_cm: numb(p.height_cm) }));
  const ready = p => Object.values(p).every(x => x > 0), quotes = nums.map(p => to && ready(p) ? C.clientPrice(d, me, to, p) : null);
  const prices = quotes.map(q => q ? C.local(q.price, me, d.tariffs.fx) : 0), total = C.r2(prices.reduce((a, b) => a + b, 0)), cu = to && C.customs(me, to), value = numb(f.value), given = numb(f.given);
  const valueEur = cur === 'EUR' ? value : C.r2(value / d.tariffs.fx[cur]), one = quotes.find(Boolean);
  const upP = (i, x) => up('parcels', f.parcels.map((p, j) => j === i ? { ...p, ...x } : p));
  const submit = e => {
    e.preventDefault(); const b = {};
    for (const k of ['sender', 'recipient']) { if (C.digits(f[k].phone).length < 8) b[k + '-phone'] = 'Numéro incomplet'; if (!f[k].name.trim()) b[k + '-name'] = 'À remplir'; if (k === 'recipient' && !f.to) b.to = 'À choisir'; if (!f[k].city.trim()) b[k + '-city'] = 'À remplir'; }
    nums.forEach((p, i) => { for (const k in p) if (p[k] <= 0) b[`p${i}-${k}`] = 'À remplir'; });
    if (f.pay === 'cash' && f.given && given < total) b.given = 'Montant insuffisant';
    setErr(b); const k = Object.keys(b)[0];
    if (k) return document.getElementById('g-' + k)?.focus();
    const r = act(x => C.createOrder(x, u.id, { origin_agency_id: me.id, destination_agency_id: f.to, sender: f.sender, recipient: f.recipient, contents: cu ? f.contents : '', declared_value: cu ? valueEur : 0, pay: f.pay, parcels: nums }));
    if (r.ok) { put(EMPTY()); setLast(r.o.id); print({ o: r.o.id }); scrollTo(0, 0); } else setErr({ form: r.title + '. ' + r.text });
  };
  const sample = () => { const c = n => d.customers.find(x => x.name === n) || NOBODY, far = me.country === 'MA' ? 'a1' : 'a2', other = me.id === far ? 'a3' : far; put({ ...EMPTY(), to: other, sender: c(me.country === 'MA' ? 'Salma Idrissi' : 'Youssef Amrani'), recipient: c(me.country === 'MA' ? 'Karim Haddad' : 'Khadija Amrani'), contents: '', value: '', given: '', parcels: [{ ...NEWP(), weight_kg: '11,4', length_cm: '60', width_cm: '40', height_cm: '40' }, { ...NEWP(), weight_kg: '4,2', length_cm: '30', width_cm: '20', height_cm: '20' }] }); setErr({}); };
  const lo = last && C.order(d, last);
  return html`<form class="col" style=${{ gap: 24 }} onSubmit=${submit} noValidate><div class="row between"><h1>Guichet ${me.name}</h1><button type="button" class="link" onClick=${sample}>Remplir avec un exemple</button></div>
    ${lo ? html`<div class="res ok row between"><b>${lo.order_code} enregistré</b><button type="button" class="btn small" onClick=${() => print({ o: last })}>Étiquettes et reçu</button></div>` : null}
    <div class="desk"><div class="col" style=${{ gap: 32 }}>
      <${Person} d=${d} k="sender" title="Client au guichet" p=${f.sender} set=${p => up('sender', p)} err=${err}/>
      <${Person} d=${d} k="recipient" title="Destinataire" p=${f.recipient} set=${p => up('recipient', p)} err=${err} usual=${f.sender.id ? C.usualRecipients(d, f.sender.id) : []}>
        <${Field} as="select" id="g-to" label="Agence d’arrivée" err=${err.to} value=${f.to} onChange=${e => up('to', e.target.value)}><option value="">Choisir une agence</option>${d.agencies.filter(a => !a.is_warehouse_hub && a.id !== me.id).map(a => html`<option key=${a.id} value=${a.id}>${C.COUNTRIES[a.country].name} · ${a.name} (${a.code})</option>`)}</${Field}></${Person}>
      <fieldset><legend>Pesée</legend>${f.parcels.map((p, i) => { const q = quotes[i], fm = Object.keys(FORMATS).find(k => FORMATS[k].slice(1).join() === [p.length_cm, p.width_cm, p.height_cm].join()) || '';
        const N = (k, l) => html`<${Field} id=${`g-p${i}-${k}`} label=${l} cls="s2" err=${err[`p${i}-${k}`]} inputMode="decimal" value=${p[k]} onInput=${e => upP(i, { [k]: e.target.value })} autoComplete="off"/>`;
        return html`<div class="box" key=${p.key}><div class="row between"><h3>Colis ${i + 1}</h3>${f.parcels.length > 1 ? html`<button type="button" class="link" onClick=${() => up('parcels', f.parcels.filter((_, j) => j !== i))}>Retirer</button>` : null}</div>
          <div class="fields"><${Field} id=${`g-p${i}-weight_kg`} label="Poids sur la balance (kg)" cls="s3 weigh" err=${err[`p${i}-weight_kg`]} inputMode="decimal" value=${p.weight_kg} onInput=${e => upP(i, { weight_kg: e.target.value })} autoComplete="off"/>
            <${Field} as="select" id=${`g-p${i}-format`} label="Format" cls="s3" value=${fm} onChange=${e => { const x = FORMATS[e.target.value]; if (x) upP(i, { length_cm: String(x[1]), width_cm: String(x[2]), height_cm: String(x[3]) }); }}><option value="">À mesurer</option>${Object.entries(FORMATS).map(([k, x]) => html`<option key=${k} value=${k}>${x[0]} (${x.slice(1).join(' × ')})</option>`)}</${Field}>
            ${N('length_cm', 'Longueur (cm)')}${N('width_cm', 'Largeur (cm)')}${N('height_cm', 'Hauteur (cm)')}</div>
          ${q ? html`<p class="sum"><span class="soft">${q.min ? 'Minimum par colis' : `${dec(q.kg)} kg${q.kg > nums[i].weight_kg ? ' (volume)' : ''} × ${eur(q.rate)}`}</span><b class="num">${money(prices[i], cur)}</b></p>` : null}</div>`; })}
        <button type="button" class="btn" style=${{ marginTop: 12 }} onClick=${() => up('parcels', [...f.parcels, NEWP()])}>Ajouter un colis</button></fieldset>
      ${cu ? html`<fieldset><legend>Contenu (facultatif)</legend><div class="fields"><${Field} id="g-contents" label="Description" cls="s4" value=${f.contents} onInput=${e => up('contents', e.target.value)} placeholder="Vêtements, livres…" autoComplete="off"/><${Field} id="g-value" label=${`Valeur (${SIGN[cur]})`} cls="s2" inputMode="decimal" value=${f.value} onInput=${e => up('value', e.target.value)} autoComplete="off"/></div>
        <p class="soft" style=${{ marginTop: 10 }}>Pour aider les agences de départ et d’arrivée dans leurs formalités de douane.</p></fieldset>` : null}</div>
    <aside class="panel"><h2>À payer</h2><span class="price">${total ? money(total, cur) : '—'}</span><p class="soft">${total ? `${plural(f.parcels.length, 'colis', 'colis')}, ${dec(nums.reduce((n, p) => n + p.weight_kg, 0))} kg, à ${eur(one.rate)} le kilo${cur === 'EUR' ? '' : `. 1 € = ${dec(d.tariffs.fx[cur])} ${SIGN[cur]}`}` : 'Choisissez l’arrivée et pesez les colis.'}</p>
      <div class="opts" role="radiogroup" aria-label="Paiement">${[['cash', 'Espèces'], ['card', 'Carte'], ['later', 'Au retrait']].map(([k, t]) => html`<label key=${k}><input type="radio" name="pay" id=${'g-pay-' + k} checked=${f.pay === k} onChange=${() => up('pay', k)}/><span>${t}</span></label>`)}</div>
      ${f.pay === 'cash' ? html`<${Field} id="g-given" label=${`Reçu du client (${SIGN[cur]}, facultatif)`} err=${err.given} inputMode="decimal" value=${f.given} onInput=${e => up('given', e.target.value)} autoComplete="off"/>${given > total && total ? html`<p class="sum"><span>À rendre</span><b style=${{ fontSize: 22 }}>${money(C.r2(given - total), cur)}</b></p>` : null}` : f.pay === 'later' ? html`<p class="soft">Le destinataire paiera avant la remise.</p>` : null}
      ${err.form ? html`<p class="bad" role="alert">${err.form}</p>` : null}${Object.keys(err).filter(k => k !== 'form' && err[k]).length ? html`<p class="bad" role="alert">Il manque des informations, signalées en rouge.</p>` : null}
      <button class="btn main big">${f.pay === 'later' ? 'Valider' : 'Encaisser et valider'}</button></aside></div></form>`;
}
function Till({ d, u, act }) {
  const today = new Date(), iso = t => { const x = new Date(t); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const [on, setOn] = useState(iso(today)), me = ag(d, u.agency_id), cur = C.curOf(me);
  const rows = d.payments.filter(p => p.agency_id === me.id && iso(p.created_at) === on).sort(by(p => p.created_at)), sum = m => C.r2(rows.filter(p => !m || p.method === m).reduce((n, p) => n + p.amount, 0));
  const wait = d.orders.filter(o => o.payment_status === 'pending' && o.destination_agency_id === me.id && C.live(d, o.id).some(s => s.status === 'arrived_at_agency'));
  return html`<div class="col" style=${{ gap: 20 }}><div class="row between"><h1>Caisse ${me.name}</h1><${Field} id="till-day" type="date" label="Jour" max=${iso(today)} value=${on} onInput=${e => e.target.value && setOn(e.target.value)}/></div>
    <div class="kpis"><div><b>${money(sum('cash'), cur)}</b>en espèces, dans le tiroir</div><div><b>${money(sum('card'), cur)}</b>par carte</div><div><b>${money(sum(), cur)}</b>total du jour</div></div>
    <${Table} rows=${rows} empty="Aucun encaissement ce jour-là." cols=${[['Heure', p => html`<span class="num">${new Date(p.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>`], ['Envoi', p => html`<span class="code">${C.order(d, p.order_id).order_code}</span>`], ['Client', p => d.customers.find(c => c.id === C.order(d, p.order_id).sender_id)?.name], ['Paiement', p => C.METHOD[p.method]], ['Agent', p => C.user(d, p.user_id)?.name], ['Montant', p => html`<b class=${'num' + (p.amount < 0 ? ' bad' : '')}>${money(p.amount, cur)}</b>`]]}/>
    ${wait.length ? html`<h2>À encaisser au retrait</h2><${Table} rows=${wait} cols=${[['Envoi', o => html`<span class="code">${o.order_code}</span>`], ['Destinataire', o => d.customers.find(c => c.id === o.recipient_id)?.name], ['Montant', o => html`<b class="num">${money(C.due(d, o, me), cur)}</b>`]]}/>` : null}</div>`;
}

/* ================= AGENCE / ENTREPÔT : SCAN ET STOCK ================= */
const MODES = { depart: ['Départ', 'Sortie de stock'], hub: ['Dispatch', 'Entrée en entrepôt'], arrivee: ['Arrivée', 'Entrée en stock'], retrait: ['Retrait client', 'Remise au client'] };
const Wa = ({ d, s, cls = 'btn small' }) => html`<a class=${cls} target="_blank" rel="noopener" href=${C.whatsapp(d, s)}>Prévenir par WhatsApp</a>`;
function Scan({ d, act, u }) {
  const me = ag(d, u.agency_id), modes = me.is_warehouse_hub ? ['hub', 'depart'] : ['arrivee', 'retrait', 'depart'], cur = C.curOf(me);
  const [m, setM] = useState(modes[0]), [r, setR] = useState(null), [n, setN] = useState(0), [tok, setTok] = useState(null), [who, setWho] = useState('');
  const pick = k => { setM(k); setR(null); setTok(null); setN(0); };
  const fn = { depart: C.scanDeparture, hub: C.scanHub, arrivee: C.scanArrival }[m];
  const scan = code => {
    if (m === 'retrait') { const x = C.checkPickup(d, u, code); setTok(x.ok ? x.o.pickup_token : null); if (x.ok) setWho(C.owner(x.here[0])); setR(x.ok ? null : x); return x; }
    const x = act(y => fn(y, u, code)); if (x.dispatch) x.big = `${x.s.origin_agency_code} → ${ag(d, x.s.destination_agency_id).code}`; setR(x); if (x.ok) setN(k => k + 1); return x;
  };
  /* Sur téléphone, la fiche de retrait s'ouvre sous le lecteur : on y amène l'écran. */
  useEffect(() => { if (tok && matchMedia('(pointer:coarse)').matches) document.getElementById('handover')?.scrollIntoView({ block: 'start' }); }, [tok]);
  const w = tok && C.checkPickup(d, u, tok), transit = d.shipments.filter(s => s.status === 'in_transit');
  const wait = me.is_warehouse_hub ? transit.filter(s => s.heading_to === me.id) : transit.filter(s => s.destination_agency_id === me.id);
  const stock = C.stockOf(d, me.id), tokens = [...new Set(stock.filter(s => s.status === 'arrived_at_agency').map(s => s.order_id))].map(i => C.order(d, i));
  const demo = m === 'retrait' ? tokens.map(o => [o.pickup_token, C.owner(C.live(d, o.id).find(s => s.status === 'arrived_at_agency'))])
    : m === 'depart' ? stock.filter(s => s.status !== 'arrived_at_agency' && !(C.linkOf(d, s.id) && C.trip(d, C.linkOf(d, s.id).trip_id).status === 'open')).map(s => [s.tracking_code, 'vers ' + ag(d, s.destination_agency_id).code])
      : wait.map(s => [s.tracking_code, 'de ' + s.origin_agency_code]);
  const s = r?.s && C.parcel(d, r.s.id), owe = w?.ok ? C.due(d, w.o, me) : 0;
  return html`<div class="col" style=${{ gap: 20 }}><h1>Scanner</h1><div class="modes">${modes.map(k => html`<button key=${k} aria-pressed=${m === k} onClick=${() => pick(k)}>${MODES[k][0]}<br/><small style=${{ color: 'inherit' }}>${MODES[k][1]}</small></button>`)}</div>
    <${ScanBox} key=${m} id=${'scan-' + m} placeholder=${m === 'retrait' ? 'QR du client : PK-…' : 'Colis : COL-…'} onScan=${scan} demo=${demo}/>
    ${r?.dispatch && s ? html`<div class="route"><div>Origine<b>${s.origin_agency_code}</b>${s.origin_agency_name}</div><div>${s.returning ? 'Retour vers' : 'Destination finale'}<b>${ag(d, s.destination_agency_id).code}</b>${ag(d, s.destination_agency_id).name}, ${C.COUNTRIES[ag(d, s.destination_agency_id).country].name}</div></div>` : null}
    <${Result} r=${r}/>${r?.arrived && s ? html`<div class="row"><${Wa} d=${d} s=${s} cls="btn"/></div>` : null}
    ${w?.ok ? html`<form id="handover" class="panel" onSubmit=${e => { e.preventDefault(); const x = act(y => C.confirmPickup(y, u, tok, who)); setR(x); if (x.ok) { setTok(null); setN(n + 1); } }}><div class="row between"><h2 style=${{ fontSize: 38 }}>${C.owner(w.here[0])}</h2><span class=${'tag ' + (owe ? 'err' : 'ok')} style=${{ fontSize: 24, padding: '6px 14px' }}>${w.o.payment_status === 'pending' ? 'À PAYER' : C.PAY[w.o.payment_status].toUpperCase()}</span></div>
      <p style=${{ fontSize: 19 }}><b>${plural(w.here.length, 'colis à remettre', 'colis à remettre')}</b>${w.wait ? `, ${w.wait} pas encore ici` : ''} · origine <b>${w.here[0].origin_agency_code}</b></p>
      <ul class="list">${w.here.map(x => html`<li key=${x.id}><span class="code">${x.tracking_code}</span><span>${dec(x.weight_kg)} kg · ${x.length_cm} × ${x.width_cm} × ${x.height_cm} cm</span>${x.incident?.type === 'damaged' ? html`<span class="tag warn">Abîmé</span>` : null}</li>`)}</ul>
      ${owe ? html`<div class="row"><b>Encaisser ${money(owe, cur)}</b><button type="button" class="btn" onClick=${() => act(x => C.payOrder(x, u, w.o.id, 'cash'), true)}>En espèces</button><button type="button" class="btn" onClick=${() => act(x => C.payOrder(x, u, w.o.id, 'card'), true)}>Par carte</button></div>` : null}
      <div style=${{ maxWidth: 420 }}><${Field} id="pick-who" label="Remis à" hint="Vérifiez la pièce d’identité." value=${who} onInput=${e => setWho(e.target.value)} autoComplete="off"/></div>
      <div class="row"><button class="btn main big" disabled=${owe > 0}>Confirmer la remise</button><button type="button" class="btn big" onClick=${() => setTok(null)}>Annuler</button></div></form>` : null}
    <p class="soft">${n} scan${n > 1 ? 's' : ''} validé${n > 1 ? 's' : ''} dans ce mode${m === 'hub' || m === 'arrivee' ? ` · ${wait.length} colis encore attendu${wait.length > 1 ? 's' : ''}` : ''}</p>
    ${m === 'hub' || m === 'arrivee' ? html`<${Expected} d=${d} wait=${wait}/>` : null}</div>`;
}

const Codes = ({ d, id, label, v, set, all }) => html`<${Field} as="select" id=${id} label=${label} value=${v} onChange=${e => set(e.target.value)}><option value="">${all}</option>${d.agencies.map(a => html`<option key=${a.id} value=${a.id}>${a.code} · ${a.name}</option>`)}</${Field}>`;
const match = (d, s, q) => !q || [s.tracking_code, C.order(d, s.order_id).order_code, s.recipient_name, s.sender_name].some(x => x.toLowerCase().includes(q.trim().toLowerCase())) || (C.digits(q).length >= 4 && [s.recipient_phone, s.sender_phone].some(x => C.digits(x).includes(C.digits(q))));
const colsFor = (d, open, extra = []) => [
  ['Colis', s => html`<button class="link code" onClick=${() => open(s.id)}>${s.tracking_code}</button>${s.count > 1 ? html` <small>${s.rank}/${s.count}</small>` : null}`], ['Origine', s => html`<b>${s.origin_agency_code}</b>`], ['Destination', s => html`<b>${ag(d, s.destination_agency_id).code}</b>`],
  ['Pour', s => C.owner(s)], ['Poids', s => html`<span class="num">${dec(s.weight_kg)} kg</span>`], ['Statut', s => html`<${StatusTag} s=${s}/>`], ...extra];
function Expected({ d, wait }) {
  const [o, setO] = useState(''), [t, setT] = useState('');
  const rows = wait.filter(s => (!o || s.origin_agency_id === o) && (!t || s.destination_agency_id === t)).sort((a, b) => (a.destination_agency_id + a.origin_agency_code).localeCompare(b.destination_agency_id + b.origin_agency_code));
  return html`<div class="col"><h2>À décharger</h2><div class="filters"><${Codes} d=${d} id="ex-o" label="Agence d’origine" v=${o} set=${setO} all="Toutes"/><${Codes} d=${d} id="ex-t" label="Agence de destination" v=${t} set=${setT} all="Toutes"/></div>
    <${Table} rows=${rows} empty="Aucun colis en route avec ces filtres." cols=${[['Colis', s => html`<span class="code">${s.tracking_code}</span>`], ['Origine', s => html`<b>${s.origin_agency_code}</b>`], ['Destination', s => html`<b>${ag(d, s.destination_agency_id).code}</b>`], ['Poids', s => html`<span class="num">${dec(s.weight_kg)} kg</span>`]]}/></div>`;
}
function Stock({ d, act, u, open }) {
  const me = ag(d, u.agency_id), [o, setO] = useState(''), [t, setT] = useState(''), [q, setQ] = useState(''), [sel, setSel] = useState({}), [via, setVia] = useState('');
  const stock = C.stockOf(d, me.id), rows = stock.filter(s => (!o || s.origin_agency_id === o) && (!t || s.destination_agency_id === t) && match(d, s, q)), late = C.late(d, me.id);
  const free = new Set(C.lottable(d, me.id).map(s => s.id)), ids = Object.keys(sel).filter(i => sel[i] && free.has(i)), chosen = stock.filter(s => ids.includes(s.id)), hub = d.agencies.find(a => a.is_warehouse_hub && a.id !== me.id);
  const groups = {}; rows.filter(s => s.status !== 'arrived_at_agency').forEach(s => { const g = groups[s.destination_agency_id] ||= {}; g[s.origin_agency_code] = (g[s.origin_agency_code] || 0) + 1; });
  const tt = C.totals(chosen), dest = ag(d, via), price = chosen.length && dest ? C.proPrice(d, me, dest, tt.total_weight_kg, tt.total_volume_m3) : null, viaHub = s => hub && [me.country, ag(d, s.destination_agency_id).country].includes(hub.country), all = rows.filter(s => free.has(s.id) && viaHub(s)).map(s => s.id);
  const cols = colsFor(d, open, [['Lot', s => { const l = C.linkOf(d, s.id); return l ? html`<span class="code">${C.trip(d, l.trip_id).trip_code}</span>` : '—'; }]]);
  cols.unshift(['Choix', s => free.has(s.id) ? html`<input type="checkbox" id=${'sel-' + s.id} aria-label=${'Ajouter ' + s.tracking_code + ' au lot'} checked=${!!sel[s.id]} onChange=${e => setSel({ ...sel, [s.id]: e.target.checked })}/>` : null]);
  return html`<div class="col" style=${{ gap: 24 }}><h1>${stock.length} colis en stock à ${me.code}</h1>
    ${late.length ? html`<div class="panel"><h2>${plural(late.length, 'colis non retiré', 'colis non retirés')} depuis plus de ${C.LATE_DAYS} jours</h2><ul class="list">${late.map(s => html`<li key=${s.id} style=${{ alignItems: 'center' }}><span><button class="link code" onClick=${() => open(s.id)}>${s.tracking_code}</button> ${C.owner(s)}, ${C.daysHere(s)} jours</span><span class="row"><${Wa} d=${d} s=${s}/>${s.returning ? null : html`<button class="btn small" onClick=${() => act(x => C.report(x, u, s.id, 'unclaimed', ''), true)}>Renvoyer à l’expéditeur</button>`}</span></li>`)}</ul></div>` : null}
    ${Object.keys(groups).length ? html`<div class="col"><div class="row between"><h2>À faire partir, par destination</h2>${hub && all.length ? html`<button class="btn small" onClick=${() => { setSel(Object.fromEntries(all.map(i => [i, true]))); setVia(hub.id); }}>Tout envoyer vers ${hub.code} (${all.length})</button>` : null}</div><div class="grid2">${Object.entries(groups).map(([to, g]) => { const can = rows.filter(s => s.destination_agency_id === to && free.has(s.id)); return html`<div class="panel" key=${to}><div class="row between"><b class="price">${ag(d, to).code}</b><span>${ag(d, to).name}</span></div><p>${Object.entries(g).map(([c, n]) => `${n} colis de ${c}`).join(', ')}</p><button class="btn small" disabled=${!can.length} onClick=${() => { setSel(Object.fromEntries(can.map(s => [s.id, true]))); setVia(to); }}>${can.length ? `Sélectionner ${can.length} colis pour un lot` : 'Tous déjà dans un lot'}</button></div>`; })}</div></div>` : null}
    ${chosen.length ? html`<div class="scan"><h2>Nouveau lot de ${chosen.length} colis</h2><p>${dec(tt.total_weight_kg)} kg · ${dec(tt.total_volume_m3, 3)} m³</p><div class="row"><div style=${{ flex: '1 1 240px' }}><${Field} as="select" id="lot-to" label="Lieu d’arrivée du lot" value=${via} onChange=${e => setVia(e.target.value)}><option value="">Choisir</option>${d.agencies.filter(a => a.id !== me.id).map(a => html`<option key=${a.id} value=${a.id}>${a.code} · ${a.name}${a.is_warehouse_hub ? ' (tri)' : ''}</option>`)}</${Field}></div>
      ${price ? html`<p>Prix pro HT<br/><b class="price">${eur(price)}</b></p>` : null}</div><div class="row"><button class="btn main" disabled=${!via} onClick=${() => { if (act(x => C.createTrip(x, me.id, via, ids), true).ok) { setSel({}); setVia(''); } }}>Publier dans la bourse</button><button class="btn" onClick=${() => setSel({})}>Annuler</button></div></div>` : null}
    <div class="col"><div class="filters"><${Field} id="st-q" label="Recherche" placeholder="Nom, téléphone, numéro" value=${q} onInput=${e => setQ(e.target.value)}/><${Codes} d=${d} id="st-o" label="Agence d’origine" v=${o} set=${setO} all="Toutes"/><${Codes} d=${d} id="st-t" label="Agence de destination" v=${t} set=${setT} all="Toutes"/></div>
    <${Table} cols=${cols} rows=${rows} empty="Aucun colis en stock avec ces filtres."/></div></div>`;
}
function Shipments({ d, open, all, u }) {
  const [o, setO] = useState(''), [t, setT] = useState(''), [q, setQ] = useState(''), [st, setSt] = useState('');
  const mine = all ? d.shipments : d.shipments.filter(s => s.origin_agency_id === u.agency_id || s.destination_agency_id === u.agency_id || d.scan_logs.some(l => l.shipment_id === s.id && l.agency_id === u.agency_id) || s.heading_to === u.agency_id);
  const rows = mine.filter(s => (!o || s.origin_agency_id === o) && (!t || s.destination_agency_id === t) && (!st || (st === 'issue' ? s.incident || s.returning : s.status === st)) && match(d, s, q)).sort(by(s => s.created_at));
  const cost = all ? C.costs(d) : null, gain = s => (s.status === 'cancelled' ? 0 : s.client_price_paid) - (cost[s.id] || 0);
  const extra = all ? [['Prix client', s => html`<span class="num">${eur(s.client_price_paid)}</span>`], ['Coût pro', s => html`<span class="num">${eur(cost[s.id] || 0)}</span>`], ['Marge', s => html`<b class="num">${eur(gain(s))}</b>`]] : [['Paiement', s => html`<${Tag} k=${C.order(d, s.order_id).payment_status} map=${C.PAY}/>`]];
  return html`<div class="col" style=${{ gap: 20 }}><h1>${all ? 'Tous les colis' : 'Envois de l’agence'}</h1><div class="filters"><${Field} id="en-q" label="Recherche" placeholder="Nom, téléphone, numéro" value=${q} onInput=${e => setQ(e.target.value)}/>
    <${Field} as="select" id="en-s" label="Statut" value=${st} onChange=${e => setSt(e.target.value)}><option value="">Tous</option><option value="issue">Imprévus et retours</option>${Object.entries(C.STATUS).map(([k, v]) => html`<option key=${k} value=${k}>${v}</option>`)}</${Field}><${Codes} d=${d} id="en-o" label="Agence d’origine" v=${o} set=${setO} all="Toutes"/><${Codes} d=${d} id="en-t" label="Agence de destination" v=${t} set=${setT} all="Toutes"/></div>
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
const PROBLEMS = [['damaged', 'Abîmé', 'Le colis continue, le dommage est noté.'], ['lost', 'Perdu', 'Le colis sort du stock jusqu’à ce qu’il soit retrouvé.'], ['refused', 'Refusé par le client', 'Le colis repart vers l’expéditeur.'], ['unclaimed', 'Jamais retiré', 'Le colis repart vers l’expéditeur.']];
function ParcelModal({ d, act, sid, close, print, u }) {
  const s = C.parcel(d, sid), o = C.order(d, s.order_id), to = ag(d, s.destination_agency_id), from = ag(d, s.origin_agency_id), sib = C.live(d, o.id);
  const [view, setView] = useState(''), [r, setR] = useState(null), [f, setF] = useState({}), [kind, setKind] = useState('damaged'), [note, setNote] = useState('');
  const go = fn => { const x = act(fn); setR(x); if (x.ok) setView(''); }, start = who => { setF({ who, name: s[who + '_name'], phone: s[who + '_phone'], address: s[who + '_address'], postal_code: s[who + '_postal_code'], city: s[who + '_city'], email: '' }); setR(null); setView('edit'); };
  const closed = ['delivered', 'cancelled'].includes(s.status), here = u && s.status === 'arrived_at_agency' && s.destination_agency_id === u.agency_id && !s.returning;
  const who = (k, t) => html`<p><b>${t} ${s[k + '_name']}</b><br/>${s[k + '_address'] ? html`${s[k + '_address']}<br/>` : null}${s[k + '_postal_code']} ${s[k + '_city']}<br/>${s[k + '_phone']}${u && !closed ? html`<br/><button class="link" onClick=${() => start(k)}>Corriger</button>` : null}</p>`;
  return html`<${Modal} title=${s.tracking_code} close=${close}><div class="row"><${StatusTag} s=${s}/><${Tag} k=${o.payment_status} map=${C.PAY}/><b>${eur(s.client_price_paid)}</b><span>${dec(s.weight_kg)} kg · ${s.length_cm} × ${s.width_cm} × ${s.height_cm} cm · volumétrique ${dec(s.volumetric_weight_kg)} kg</span></div>
    <${Result} r=${r}/>${s.incident ? html`<div class="res warn row between"><b>${PROBLEMS.find(p => p[0] === s.incident.type)[1]}${s.incident.note ? ' : ' + s.incident.note : ''}</b>${s.incident.type === 'damaged' ? html`<button class="btn small" onClick=${() => go(x => C.closeIncident(x, sid))}>Clore l’incident</button>` : null}</div>` : null}
    ${view === 'edit' ? html`<form class="scan" onSubmit=${e => { e.preventDefault(); go(x => C.editContact(x, u, sid, f.who, f)); }}><h3>Corriger ${f.who === 'sender' ? 'l’expéditeur' : 'le destinataire'}${sib.length > 1 ? ' (pour tout l’envoi)' : ''}</h3><div class="fields">${[['name', 'Nom', 's3'], ['phone', 'Téléphone', 's3'], ['address', 'Adresse', ''], ['postal_code', 'Code postal', 's3'], ['city', 'Ville', 's3']].map(([k, l, c]) => html`<${Field} key=${k} id=${'ed-' + k} label=${l} cls=${c} value=${f[k]} onInput=${e => setF({ ...f, [k]: e.target.value })} autoComplete="off"/>`)}</div><div class="row"><button class="btn main">Enregistrer</button><button type="button" class="btn" onClick=${() => setView('')}>Annuler</button></div></form>`
    : view === 'problem' ? html`<form class="scan" onSubmit=${e => { e.preventDefault(); go(x => C.report(x, u, sid, kind, note)); }}><h3>Quel est le problème ?</h3><div class="opts">${PROBLEMS.filter(p => here || p[0] === 'damaged' || p[0] === 'lost').map(([k, t]) => html`<label key=${k}><input type="radio" name="pb" id=${'pb-' + k} checked=${kind === k} onChange=${() => setKind(k)}/><span>${t}</span></label>`)}</div><p>${PROBLEMS.find(p => p[0] === kind)[2]}</p><${Field} id="pb-note" label="Précisions (facultatif)" value=${note} onInput=${e => setNote(e.target.value)} autoComplete="off"/><div class="row"><button class="btn main">Confirmer</button><button type="button" class="btn" onClick=${() => setView('')}>Annuler</button></div></form>`
    : view === 'cancel' ? html`<div class="scan"><h3>Annuler ce colis ?</h3><p>${o.payment_status === 'paid' ? 'Son prix sera noté comme remboursé dans la caisse.' : 'Rien n’a été encaissé.'}${sib.length > 1 ? ' Les autres colis de l’envoi ne changent pas.' : ''}</p><div class="row"><button class="btn main" onClick=${() => go(x => C.cancelParcel(x, u, sid, ''))}>Oui, annuler le colis</button><button class="btn" onClick=${() => setView('')}>Non, le garder</button></div></div>`
    : html`<div class="row"><button class="btn main" onClick=${() => print({ o: o.id, only: s.returning ? sid : null })}>${s.returning ? 'Étiquette de retour' : 'Étiquettes et reçu'}</button>${!closed && s.status !== 'lost' ? html`<${Wa} d=${d} s=${s} cls="btn"/>` : null}
      ${u && s.status === 'lost' ? html`<button class="btn" onClick=${() => go(x => C.foundHere(x, u, sid))}>Retrouvé ici</button>` : null}${u && !closed && s.status !== 'lost' ? html`<button class="btn" onClick=${() => { setR(null); setKind('damaged'); setView('problem'); }}>Signaler un problème</button>` : null}${u && s.status === 'created' && s.origin_agency_id === u.agency_id ? html`<button class="btn" onClick=${() => { setR(null); setView('cancel'); }}>Annuler le colis</button>` : null}</div>`}
    <div class="grid2">${who('sender', 'De')}${who('recipient', 'Vers')}</div><p class="soft">${o.order_code}${sib.length > 1 ? `, ${sib.length} colis` : ''} · ${s.returning ? `Retour de ${ag(d, o.destination_agency_id).code} ${ag(d, o.destination_agency_id).name}` : `${from.code} ${from.name}`} → ${to.code} ${to.name}${o.contents ? html`<br/>Contenu : ${o.contents}${o.declared_value ? `, valeur ${eur(o.declared_value)}` : ''}` : null}</p>
    <ul class="hist">${d.scan_logs.filter(l => l.shipment_id === sid).reverse().map(l => html`<li key=${l.id}><span class="soft num">${when(l.created_at)}</span><span>${EV[l.action]}, ${ag(d, l.agency_id)?.code || ''} <small>par ${C.user(d, l.user_id)?.name}${l.note ? `. ${l.note}` : ''}</small></span></li>`)}</ul></${Modal}>`;
}

/* ================= TRANSPORTEUR : ne lit que C.carrierTrips() ================= */
const gps = a => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`${a.address}, ${a.postal_code} ${a.city}, ${C.COUNTRIES[a.country].name}`);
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
  const [sure, setSure] = useState(false), c = C.costs(d), ok = d.shipments.filter(s => s.status !== 'cancelled'), sum = l => l.reduce((n, s) => n + s.client_price_paid, 0), inc = sum(ok), out = Object.values(c).reduce((a, b) => a + b, 0), due = sum(ok.filter(s => C.order(d, s.order_id).payment_status === 'pending'));
  const st = Object.entries(C.STATUS).map(([k, t]) => [t, d.shipments.filter(s => s.status === k).length]), max = Math.max(1, ...st.map(x => x[1])), way = d.shipments.filter(s => s.status === 'in_transit').length, pb = d.shipments.filter(s => (s.incident || s.returning) && !['delivered', 'cancelled'].includes(s.status));
  return html`<div class="col" style=${{ gap: 28 }}><h1>${eur(inc - out)} de marge sur ${ok.length} colis</h1><div class="kpis"><div><b>${eur(inc)}</b>prix clients</div><div><b>${eur(out)}</b>coût transport pro HT</div><div><b>${eur(due)}</b>reste à encaisser</div><div><b>${pb.length}</b>${pb.length > 1 ? 'imprévus ou retours' : 'imprévu ou retour'}</div></div>
    <p class="soft">Montants en euros, autres monnaies converties au taux de la page Tarifs. Le coût ne compte que les lots acceptés, répartis selon le poids. La TVA n’est pas calculée.</p>
    <div class="net"><div class="col"><h2>${way} colis sur la route</h2><${NetMap} d=${d} live/><small>À côté de chaque site, son stock. Sur chaque trait, les colis en transit.</small></div><div class="col"><h2>Où en sont les colis</h2>${st.map(([t, n]) => html`<div key=${t}><div class="row between"><span>${t}</span><b>${n}</b></div><div class="bar"><i style=${{ width: 100 * n / max + '%' }}></i></div></div>`)}</div></div>
    <div class="demo"><p>Les données de démonstration restent dans ce navigateur.</p><div class="row">${sure ? html`<button class="btn main" onClick=${() => { reset(); setSure(false); }}>Oui, tout effacer</button><button class="btn" onClick=${() => setSure(false)}>Garder mes données</button>` : html`<button class="btn" onClick=${() => setSure(true)}>Recharger la démonstration</button>`}</div></div></div>`;
}
const AB = { name: '', code: '', is_warehouse_hub: false, address: '', postal_code: '', city: '', country: 'MA', phone: '', hours: '' };
function Agencies({ d, act }) {
  const [f, setF] = useState(null), [e, setE] = useState('');
  const save = ev => {
    ev.preventDefault(); const code = f.code.trim().toUpperCase(), old = f.id && ag(d, f.id);
    if (!/^[A-Z0-9]+-[0-9]{2,}$/.test(code)) return setE('Code attendu : lettres, tiret, chiffres. Exemple : AG-06');
    if (d.agencies.some(a => a.code === code && a.id !== f.id)) return setE('Ce code existe déjà.');
    if (!f.name.trim() || !f.address.trim() || !f.city.trim()) return setE('Le nom, l’adresse et la ville sont nécessaires.');
    if (old && old.country !== f.country && d.shipments.some(s => s.origin_agency_id === f.id || s.destination_agency_id === f.id)) return setE('Ce site a déjà des colis : son pays ne peut plus changer. Créez un nouveau site.');
    act(x => { const n = { ...f, code, city: f.city.trim() }; if (f.id) Object.assign(ag(x, f.id), n); else { const id = 'a' + Date.now(); x.agencies.push({ ...n, id }); x.users.push({ id: 'u' + id, role: 'agent', name: 'Agent ' + f.name.trim(), email: '', phone: '', agency_id: id, company_name: null }); } return { ok: true, tone: 'ok', title: `${code} enregistré`, text: f.id ? '' : 'Un agent a été créé pour ce site.' }; }, true); setF(null); setE('');
  };
  const F = (k, l, c, x = {}) => html`<${Field} id=${'ag-' + k} label=${l} cls=${c} value=${f[k]} onInput=${y => setF({ ...f, [k]: y.target.value })} ...${x}/>`;
  return html`<div class="col" style=${{ gap: 20 }}><div class="row between"><h1>Agences et entrepôts</h1><button class="btn main" onClick=${() => setF(AB)}>Ajouter un site</button></div>
    <${Table} rows=${d.agencies} cols=${[['Code', a => html`<b>${a.code}</b>`], ['Nom', a => a.name], ['Type', a => a.is_warehouse_hub ? 'Entrepôt' : 'Agence'], ['Pays', a => C.COUNTRIES[a.country].name], ['Adresse', a => `${a.address}, ${a.postal_code} ${a.city}`], ['Horaires', a => a.hours], ['', a => html`<button class="btn small" onClick=${() => setF({ ...a })}>Modifier</button>`]]}/>
    ${f ? html`<${Modal} title=${f.id ? f.code : 'Nouveau site'} close=${() => { setF(null); setE(''); }}><form class="fields" onSubmit=${save}>${F('name', 'Nom complet', 's4')}${F('code', 'Code', 's2')}
      <${Field} as="select" id="ag-country" label="Pays" cls="s3" value=${f.country} onChange=${x => setF({ ...f, country: x.target.value })}>${Object.entries(C.COUNTRIES).map(([k, c]) => html`<option key=${k} value=${k}>${c.name}</option>`)}</${Field}>${F('city', 'Ville', 's3', { list: 'ag-cities', hint: CARTE.cities[f.city.trim()] ? 'Placée sur la carte' : 'Choisissez dans la liste pour la placer sur la carte' })}<datalist id="ag-cities">${Object.keys(CARTE.cities).filter(c => CARTE.cities[c][0] === f.country).map(c => html`<option key=${c} value=${c}/>`)}</datalist>
      ${F('address', 'Adresse', 's4')}${F('postal_code', 'Code postal', 's2')}${F('phone', 'Téléphone', 's3')}${F('hours', 'Horaires', 's3')}
      <label class="row"><input id="ag-hub" type="checkbox" checked=${f.is_warehouse_hub} onChange=${x => setF({ ...f, is_warehouse_hub: x.target.checked })}/>Entrepôt de regroupement et dispatch</label>${e ? html`<p class="bad" role="alert">${e}</p>` : null}<button class="btn main">Enregistrer</button></form></${Modal}>` : null}</div>`;
}
function Tariffs({ d, act }) {
  const [t, setT] = useState(() => JSON.parse(JSON.stringify(d.tariffs), (k, v) => typeof v === 'number' ? String(v).replace('.', ',') : v)), [bad, setBad] = useState(false);
  const set = (path, v) => { const n = structuredClone(t); path.slice(0, -1).reduce((o, k) => o[k], n)[path.at(-1)] = v; setT(n); setBad(false); };
  const I = (path, l, id) => html`<input id=${id} aria-label=${l} inputMode="decimal" value=${path.reduce((o, k) => o[k], t)} onInput=${e => set(path, e.target.value)}/>`;
  const save = e => {
    e.preventDefault(); const n = JSON.parse(JSON.stringify({ ...t, todo: null }), (k, v) => typeof v === 'string' ? numb(v) : v);
    if ([...Object.values(n.client.kg), ...Object.values(n.fx)].some(v => !(v > 0))) return setBad(true);
    n.todo = t.todo.filter(c => n.client.kg[c] === d.tariffs.client.kg[c]); setT({ ...t, todo: n.todo });
    act(x => { x.tariffs = n; return { ok: true, tone: 'ok', title: 'Tarifs enregistrés', text: 'Ils s’appliquent aux prochains envois et lots.' }; }, true);
  };
  const w = { width: 130 };
  return html`<form class="col" style=${{ gap: 28 }} onSubmit=${save}><h1>Tarifs</h1><div class="grid2"><div class="col"><h2>Clients, prix au kilo</h2><table><thead><tr><th>Pays</th><th></th><th style=${w}>€ le kilo</th></tr></thead><tbody>${Object.entries(C.COUNTRIES).map(([k, c]) => html`<tr key=${k}><td>${c.name}</td><td>${t.todo.includes(k) ? html`<span class="tag warn">À confirmer</span> <button type="button" class="link" onClick=${() => setT({ ...t, todo: t.todo.filter(x => x !== k) })}>C’est bon</button>` : null}</td><td>${I(['client', 'kg', k], 'Prix au kilo, ' + c.name, 'tc-' + k)}</td></tr>`)}</tbody></table><small>Entre deux pays, le prix le plus élevé des deux s’applique.</small>
      <${Field} id="tc-min" label="Prix minimum par colis (€)" inputMode="decimal" value=${t.client.min} onInput=${e => set(['client', 'min'], e.target.value)} hint="0 : pas de minimum."/>
      <label class="row"><input id="tc-vol" type="checkbox" checked=${t.client.volume} onChange=${e => set(['client', 'volume'], e.target.checked)}/>Facturer le volume quand il dépasse le poids</label></div>
    <div class="col"><h2>Transporteurs, par lot (€ HT)</h2><table><tbody>${[['hub', 'Forfait via un entrepôt'], ['direct', 'Forfait entre agences'], ['sea', 'Traversée Europe–Maroc'], ['kg', 'Par kg'], ['m3', 'Par m³']].map(([k, l]) => html`<tr key=${k}><td>${l}</td><td style=${w}>${I(['pro', k], l, 'tp-' + k)}</td></tr>`)}</tbody></table><small>Prix fictifs, à remplacer par les vôtres.</small>
      <h2 style=${{ marginTop: 12 }}>1 € vaut</h2><table><tbody>${[['MAD', 'Dirhams, Maroc'], ['GBP', 'Livres, Royaume-Uni'], ['NOK', 'Couronnes, Norvège']].map(([k, l]) => html`<tr key=${k}><td>${l}</td><td style=${w}>${I(['fx', k], l, 'tx-' + k)}</td></tr>`)}</tbody></table><small>Taux indicatifs de fin décembre 2026, à mettre à jour vous-même.</small></div></div>
    ${bad ? html`<p class="bad" role="alert">Les prix au kilo et les taux doivent être supérieurs à 0.</p>` : null}<div><button class="btn main">Enregistrer les tarifs</button></div></form>`;
}
function Journal({ d }) {
  return html`<div class="col" style=${{ gap: 28 }}><h1>Journal</h1><div class="col"><h2>Messages aux clients (simulés, rien n’est envoyé)</h2><${Table} empty="Aucun message." rows=${[...d.notifications].reverse()} cols=${[['Date', n => html`<span class="num">${when(n.created_at)}</span>`], ['Vers', n => html`${n.to_phone}<br/><small>${n.to_email}</small>`], ['Message', n => n.message]]}/></div>
    <div class="col"><h2>Derniers scans</h2><${Table} empty="Aucun scan." rows=${[...d.scan_logs].reverse().slice(0, 40)} cols=${[['Date', l => html`<span class="num">${when(l.created_at)}</span>`], ['Colis', l => html`<span class="code">${d.shipments.find(s => s.id === l.shipment_id)?.tracking_code}</span>`], ['Action', l => EV[l.action]], ['Site', l => ag(d, l.agency_id)?.code], ['Par', l => C.user(d, l.user_id)?.name]]}/></div></div>`;
}

/* ================= MENU ET ENTRÉE DES PROFESSIONNELS ================= */
const Logo = ({ href, pro, foot }) => html`<a class="logo" href=${href}><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 1l13 7v14l-13 7-13-7V8z" fill="currentColor"/><path d="M15 15l13-7v14l-13 7z" fill="var(--mark)"/><path d="M8 4.8l13 7V17l-3 1.6v-5L5 6.500z" fill=${foot ? 'var(--bar)' : 'var(--top)'}/></svg>${APP_NAME}${pro ? html`<span class="pro">Pro</span>` : null}</a>`;
const PUBLIC = [['client', 'Suivre un colis'], ['client-prix', 'Calculer un prix'], ['client-agences', 'Nos agences']];
function PublicHead({ page }) {
  const [on, setOn] = useState(false), box = useRef();
  useEffect(() => {
    if (!on) return;
    const k = e => e.key === 'Escape' && setOn(false), c = e => box.current.contains(e.target) || setOn(false), h = () => setOn(false);
    addEventListener('keydown', k); addEventListener('pointerdown', c); addEventListener('hashchange', h);
    return () => { removeEventListener('keydown', k); removeEventListener('pointerdown', c); removeEventListener('hashchange', h); };
  }, [on]);
  return html`<header class="top"><div class="wrap"><${Logo} href="#client"/><nav class="spaces wide" aria-label="Particuliers">${PUBLIC.map(([k, t]) => html`<a key=${k} href=${'#' + k} aria-current=${k === page ? 'page' : null}>${t}</a>`)}</nav>
    <div class="menu" ref=${box}><button class="btn small" aria-expanded=${on} aria-controls="menu" onClick=${() => setOn(!on)}><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M0 1h18M0 7h18M0 13h18" stroke="currentColor" strokeWidth="2"/></svg>Menu</button>
      ${on ? html`<nav id="menu" aria-label="Menu">${PUBLIC.map(([k, t]) => html`<a key=${k} href=${'#' + k} onClick=${() => setOn(false)}>${t}</a>`)}<a class="to-pro" href="#pro" onClick=${() => setOn(false)}><b>Espace professionnel</b><span>Agences, entrepôts et transporteurs</span></a></nav>` : null}</div></div></header>`;
}
const ProHead = ({ inside }) => html`<header class="top"><div class="wrap"><${Logo} href="#pro" pro/><nav class="spaces" aria-label="Navigation">${inside ? html`<a href="#pro">Changer d’espace</a>` : null}<a href="#client">Site des particuliers</a></nav></div></header>`;
function ProDoor({ d, who, enter }) {
  const agents = d.users.filter(u => u.role === 'agent'), carriers = d.users.filter(u => u.role === 'carrier'), [a, setA] = useState(who.agence || agents[0].id), [c, setC] = useState(who.transporteur || carriers[0].id);
  return html`<main class="wrap col" style=${{ gap: 24 }}><div><h1>Espace professionnel</h1><p class="soft">Démonstration : l’entrée est libre. Dans la vraie version, chaque professionnel aura son compte et son mot de passe.</p></div>
    <div class="doors"><form onSubmit=${e => { e.preventDefault(); enter('agence', a); }}><h2>Agence ou entrepôt</h2><p>Guichet, scan, stock, lots et caisse.</p><${Field} as="select" id="door-a" label="Votre site" value=${a} onChange=${e => setA(e.target.value)}>${agents.map(u => html`<option key=${u.id} value=${u.id}>${ag(d, u.agency_id).code} · ${ag(d, u.agency_id).name}</option>`)}</${Field}><button class="btn main">Entrer</button></form>
      <form onSubmit=${e => { e.preventDefault(); enter('transporteur', c); }}><h2>Transporteur</h2><p>Lots disponibles, tournée et paiements.</p><${Field} as="select" id="door-c" label="Votre entreprise" value=${c} onChange=${e => setC(e.target.value)}>${carriers.map(u => html`<option key=${u.id} value=${u.id}>${u.company_name}</option>`)}</${Field}><button class="btn main">Entrer</button></form>
      <form onSubmit=${e => { e.preventDefault(); enter('admin'); }}><h2>Administration</h2><p>Marges, tarifs, sites, missions et journal.</p><button class="btn main">Entrer</button></form></div></main>`;
}

const Foot = () => html`<footer class="foot motif"><div class="wrap"><${Logo} href="#client" foot/><nav aria-label="Pied de page">${PUBLIC.map(([k, t]) => html`<a key=${k} href=${'#' + k}>${t}</a>`)}<a href="#pro">Espace professionnel</a></nav></div></footer>`;
/* Essai de noms, à retirer une fois le nom choisi. */
const NAMES = ['Qantara', 'Jisr', 'Dar à Dar', 'Bab Express'];
function NameBar({ changed }) {
  const [own, setOwn] = useState(NAMES.includes(APP_NAME) || APP_NAME === NO_NAME ? '' : APP_NAME);
  const pick = n => { APP_NAME = cleanName(n) || NO_NAME; try { localStorage.setItem('rc-nom', APP_NAME === NO_NAME ? '' : APP_NAME); } catch { /* stockage indisponible */ } changed(x => x + 1); };
  return html`<div class="names"><div class="wrap"><span>Essayer un nom</span>${NAMES.map(n => html`<button key=${n} aria-pressed=${APP_NAME === n} onClick=${() => { setOwn(''); pick(n); }}>${n}</button>`)}<input id="own-name" value=${own} maxLength="24" placeholder="Votre idée" aria-label="Votre idée de nom" autoComplete="off" onInput=${e => { setOwn(e.target.value); pick(e.target.value); }}/></div></div>`;
}

/* ================= APPLICATION ================= */
const VIEWS = {
  agence: [['guichet', 'Guichet'], ['scan', 'Scanner'], ['stock', 'Stock'], ['envois', 'Envois'], ['lots', 'Lots'], ['caisse', 'Caisse']],
  transporteur: [['bourse', 'Lots disponibles'], ['tournee', 'Ma tournée'], ['historique', 'Historique']],
  admin: [['synthese', 'Synthèse'], ['colis', 'Colis'], ['missions', 'Missions'], ['agences', 'Agences'], ['tarifs', 'Tarifs'], ['journal', 'Journal']]
};
const readHash = () => { const [a, b] = location.hash.slice(1).split('-'); const v = VIEWS[a]; return v ? [a, v.some(x => x[0] === b) ? b : v[0][0]] : a === 'pro' ? ['pro', ''] : ['client', PUBLIC.some(x => x[0] === `client-${b}`) ? b : '']; };
function App() {
  const [, setNamed] = useState(0);
  const [d, setD] = useState(() => { const s = store.get(KEY, null); return C.migrate(s); }), cur = useRef(d);
  const [[space, tab], setR] = useState(readHash), [who, setWho] = useState(() => store.get('rc-who', {})), [toast, setToast] = useState(null), [modal, setModal] = useState(null);
  useEffect(() => { const h = () => { setR(readHash()); setModal(null); setToast(null); if (!readHash()[1] || readHash()[0] !== 'client') scrollTo(0, 0); }; addEventListener('hashchange', h); return () => removeEventListener('hashchange', h); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4500); return () => clearTimeout(t); }, [toast]);
  const put = n => { cur.current = n; setD(n); store.set(KEY, n); };
  /* Applique une opération sur une copie : en cas de refus, rien ne change. */
  const act = (fn, loud) => { const n = structuredClone(cur.current), r = fn(n); if (r.ok) put(n); if (loud) setToast(r); return r; };
  /* Les liens « prix » et « agences » descendent dans la page d'accueil. */
  useEffect(() => { if (space === 'client' && tab) document.getElementById(tab)?.scrollIntoView(); }, [space, tab]);
  const role = { agence: 'agent', transporteur: 'carrier' }[space], list = role ? d.users.filter(u => u.role === role) : [], u = list.find(x => x.id === who[space]) || list[0];
  const open = id => setModal({ k: 'parcel', id }), label = x => setModal({ k: 'print', ...x });
  let body;
  if (space === 'agence') body = { guichet: () => html`<${Desk} key=${u.id} d=${d} act=${act} u=${u} print=${label}/>`, caisse: () => html`<${Till} key=${u.id} d=${d} u=${u}/>`, scan: () => html`<${Scan} key=${u.id} d=${d} act=${act} u=${u}/>`, stock: () => html`<${Stock} key=${u.id} d=${d} act=${act} u=${u} open=${open}/>`, envois: () => html`<${Shipments} key=${u.id} d=${d} u=${u} open=${open}/>`, lots: () => html`<${Trips} d=${d} act=${act} from=${u.agency_id}/>` }[tab]();
  else if (space === 'transporteur') { const trips = C.carrierTrips(d, u.id); body = html`<${{ bourse: Market, tournee: Tour, historique: History }[tab]} trips=${trips} act=${act} u=${u}/>`; }
  else if (space === 'admin') body = { synthese: () => html`<${Overview} d=${d} reset=${() => { put(C.seed()); setToast({ tone: 'ok', title: 'Démonstration rechargée' }); }}/>`, colis: () => html`<${Shipments} d=${d} all open=${open}/>`, missions: () => html`<${Trips} d=${d} act=${act} admin/>`, agences: () => html`<${Agencies} d=${d} act=${act}/>`, tarifs: () => html`<${Tariffs} d=${d} act=${act}/>`, journal: () => html`<${Journal} d=${d}/>` }[tab]();
  return html`<${NameBar} changed=${setNamed}/>${space === 'client' ? html`<${PublicHead} page=${tab ? 'client-' + tab : 'client'}/>` : html`<${ProHead} inside=${space !== 'pro'}/>`}
    ${role ? html`<div class="who"><div class="wrap"><b>${role === 'agent' ? `${ag(d, u.agency_id).name} · ${ag(d, u.agency_id).code}` : u.company_name}</b><label htmlFor="who">Connecté en tant que<select id="who" value=${u.id} onChange=${e => { const n = { ...who, [space]: e.target.value }; setWho(n); store.set('rc-who', n); }}>${list.map(x => html`<option key=${x.id} value=${x.id}>${x.name}${x.agency_id ? ` (${ag(d, x.agency_id).code})` : ''}</option>`)}</select></label></div></div>` : null}
    ${VIEWS[space] ? html`<${Tabs} base=${space} items=${VIEWS[space]} cur=${tab}/><main class="wrap">${body}</main>` : space === 'pro' ? html`<${ProDoor} d=${d} who=${who} enter=${(k, id) => { if (id) { const n = { ...who, [k]: id }; setWho(n); store.set('rc-who', n); } location.hash = k; }}/>` : html`<${Client} d=${d}/><${Foot}/>`}
    ${modal?.k === 'parcel' ? html`<${ParcelModal} d=${d} act=${act} sid=${modal.id} key=${modal.id} u=${space === 'agence' ? u : null} close=${() => setModal(null)} print=${label}/>` : null}
    ${modal?.k === 'print' ? html`<${PrintModal} d=${d} o=${C.order(d, modal.o)} only=${modal.only} close=${() => setModal(null)}/>` : null}
    <${Result} r=${toast} cls="toast"/>`;
}
ReactDOM.createRoot(document.getElementById('app')).render(html`<${App}/>`);
