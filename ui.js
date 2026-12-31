/* Briques d'interface partagées : champs, QR, étiquette, scan. */
const html = htm.bind(React.createElement);
const { useState, useEffect, useRef, useMemo } = React;

/* NOM PROVISOIRE : une fois choisi, écrire simplement const APP_NAME = 'Le nom'; et retirer NameBar dans app.js.
   En attendant : celui du lien (?nom=Qantara), sinon le dernier essayé. */
const NO_NAME = 'Votre enseigne', cleanName = n => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 24);
let APP_NAME = (() => { const q = cleanName(new URLSearchParams(location.search).get('nom')); if (q) return q; try { return cleanName(localStorage.getItem('rc-nom')) || NO_NAME; } catch { return NO_NAME; } })();

const eur = n => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
const SIGN = { EUR: '€', MAD: 'DH', GBP: '£', NOK: 'kr' };
const money = (n, cur) => (cur === 'EUR' ? eur(n) : `${new Intl.NumberFormat('fr-FR', cur === 'GBP' ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 2 }).format(n)}\u00a0${SIGN[cur]}`);
const dec = (n, k = 2) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: k }).format(n);
const when = t => t ? new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(t)) : '—';
const day = t => new Intl.DateTimeFormat('fr-FR').format(new Date(t));
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } }
};
const lib = {};
const loadLib = src => lib[src] ||= new Promise((ok, ko) => {
  const s = document.createElement('script'); s.src = src; s.onload = ok;
  s.onerror = () => { delete lib[src]; ko(new Error('Chargement impossible')); };
  document.head.append(s);
});

const toneOf = { created: '', in_transit: 'warn', at_hub: 'warn', arrived_at_agency: 'ok', delivered: 'ok', open: '', assigned: 'warn', picked_up: 'warn', paid: 'ok', pending: 'err', refunded: '', lost: 'err', cancelled: '' };
const Tag = ({ k, map }) => html`<span class=${'tag ' + toneOf[k]}>${map[k]}</span>`;
const StatusTag = ({ s }) => html`<span class=${'tag ' + (s.incident && s.status !== 'lost' ? 'warn' : toneOf[s.status])}>${Core.label(s)}${s.incident?.type === 'damaged' ? ', abîmé' : ''}</span>`;
const Field = ({ id, label, cls = '', hint, err, as = 'input', children, ...p }) => html`<label class=${'f ' + cls} htmlFor=${id}>${label}
  ${as === 'select' ? html`<select id=${id} ...${p}>${children}</select>` : React.createElement(as, { id, 'aria-invalid': !!err, ...p })}
  ${err ? html`<small class="bad">${err}</small>` : hint ? html`<small>${hint}</small>` : null}</label>`;
const Result = ({ r, cls = '' }) => r ? html`<div class=${`res ${r.tone} ${cls}`} role="status"><b>${r.title}</b>${r.text ? html`<span>${r.text}</span>` : null}</div>` : null;
const Table = ({ cols, rows, empty, onKey }) => rows.length ? html`<div class="scroll"><table class="stack"><thead><tr>${cols.map(c => html`<th key=${c[0]}>${c[0]}</th>`)}</tr></thead>
  <tbody>${rows.map(r => html`<tr key=${r.id}>${cols.map(c => html`<td key=${c[0]} data-l=${c[0]}><div>${c[1](r)}</div></td>`)}</tr>`)}</tbody></table></div>` : html`<p class="empty">${empty}</p>`;

function Modal({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    const back = document.activeElement; ref.current.focus();
    const k = e => e.key === 'Escape' && close();
    addEventListener('keydown', k); return () => { removeEventListener('keydown', k); back?.focus?.(); };
  }, []);
  return html`<div class="veil" onClick=${e => e.target === e.currentTarget && close()}><div class="dialog" role="dialog" aria-modal="true" aria-label=${title} tabIndex="-1" ref=${ref}>
    <div class="row between"><h2>${title}</h2><button class="btn small" onClick=${close}>Fermer</button></div>${children}</div></div>`;
}

/* ---- QR et étiquette ---- */
function qrOf(text) { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q; }
function QR({ text }) {
  const [n, path] = useMemo(() => {
    const q = qrOf(text), n = q.getModuleCount(); let p = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x + 4} ${y + 4}h1v1h-1z`;
    return [n + 8, p];
  }, [text]);
  return html`<svg class="qr" viewBox=${`0 0 ${n} ${n}`} shapeRendering="crispEdges" role="img" aria-label=${'QR code ' + text}><rect width=${n} height=${n} fill="#fff"/><path d=${path} fill="#000"/></svg>`;
}
const Label = ({ d, s }) => {
  const to = Core.agency(d, s.destination_agency_id), v = labelLines(s);
  return html`<div class="label"><div>
    <div class="ag">AGENCE : ${s.origin_agency_name.toUpperCase()}<span>REF : ${s.origin_agency_code}</span></div>
    <div><b>${s.returning ? 'RETOUR DE' : 'DE'}</b> ${v.from}<br/>${v.fromPlace}</div>
    <div class="to"><b>VERS${s.count > 1 ? `, colis ${s.rank} sur ${s.count}` : ''}</b><strong>${v.name}</strong>${v.address ? html`${v.address}<br/>` : null}<b>${v.city}</b><br/>Tél. ${v.phone}<span class="hub">${to.code}</span>${to.name}, ${Core.COUNTRIES[to.country].name}</div>
    <div class="ft"><${QR} text=${s.tracking_code}/><div><b>${s.tracking_code}</b>${dec(s.weight_kg)} kg<br/>${s.length_cm} × ${s.width_cm} × ${s.height_cm} cm<br/>${day(s.created_at)}</div></div>
  </div></div>`;
};
/* En cas de retour, l'expéditeur devient le destinataire de l'étiquette. */
function labelLines(s) {
  const [f, t] = s.returning ? ['recipient_', 'sender_'] : ['sender_', 'recipient_'];
  return { from: s[f + 'name'], fromPlace: `${s.returning ? '' : s.origin_agency_code + ' '}${s[f + 'city']} · ${s[f + 'phone']}`, name: s[t + 'name'], address: s[t + 'address'], city: `${s[t + 'postal_code']} ${s[t + 'city'].toUpperCase()}`.trim(), phone: s[t + 'phone'] };
}
/* Un PDF 10 × 15 cm : une page par étiquette, puis le reçu du client. */
async function orderPdf(d, o, parcels, withTicket) {
  await loadLib('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
  const p = new jspdf.jsPDF({ unit: 'mm', format: [100, 150] });
  /* Réduit le corps du texte jusqu'à ce qu'il tienne sur la ligne. */
  const t = (x, y, size, bold, text, max = 90, align = 'left') => { if (!text) return; p.setFont('helvetica', bold ? 'bold' : 'normal'); let z = size; do p.setFontSize(z); while (p.getTextWidth(text) > max && (z -= 0.5) > 6); p.text(text, x, y, { align }); };
  const code = (text, X, Y, size) => { const q = qrOf(text), n = q.getModuleCount(), k = size / n; p.setFillColor(0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p.rect(X + x * k, Y + y * k, k + 0.02, k + 0.02, 'F'); };
  parcels.forEach((s, i) => {
    if (i) p.addPage([100, 150]);
    const to = Core.agency(d, s.destination_agency_id), v = labelLines(s);
    p.setFillColor(0); p.rect(3, 3, 94, 21, 'F'); p.setTextColor(255);
    t(6, 10, 13, 1, 'AGENCE : ' + s.origin_agency_name.toUpperCase(), 88); t(6, 20.5, 25, 1, 'REF : ' + s.origin_agency_code, 88);
    p.setTextColor(0);
    t(4, 30, 10, 1, (s.returning ? 'RETOUR DE  ' : 'DE  ') + v.from); t(4, 35, 10, 0, v.fromPlace);
    p.setLineWidth(0.8); p.rect(3.4, 39, 93.2, 65);
    t(7, 46, 12, 1, 'VERS' + (s.count > 1 ? `, colis ${s.rank} sur ${s.count}` : ''), 86); t(7, 54, 20, 1, v.name, 86); t(7, 61, 14, 0, v.address, 86);
    t(7, 68, 15, 1, v.city, 86); t(7, 75, 13, 0, 'Tél. ' + v.phone, 86); t(7, 89, 34, 1, to.code, 86); t(7, 97, 14, 0, `${to.name}, ${Core.COUNTRIES[to.country].name}`, 86);
    code(s.tracking_code, 6, 109, 35);
    t(46, 116, 15, 1, s.tracking_code, 50); t(46, 124, 12, 0, `${dec(s.weight_kg)} kg`, 50); t(46, 131, 12, 0, `${s.length_cm} × ${s.width_cm} × ${s.height_cm} cm`, 50); t(46, 138, 12, 0, day(s.created_at), 50);
  });
  if (withTicket) {
    if (parcels.length) p.addPage([100, 150]);
    const r = receiptLines(d, o), c = (y, z, b, x) => t(50, y, z, b, x, 88, 'center'); p.setTextColor(0);
    c(12, 15, 1, APP_NAME); c(19, 11, 0, r.head); code(o.pickup_token, 29, 24, 42); c(75, 20, 1, o.pickup_token); c(81, 10, 0, 'À présenter pour retirer vos colis');
    let y = 91; r.rows.slice(0, 7).forEach(([a, b]) => { t(6, y, 11, 0, a, 58); t(94, y, 11, 0, b, 30, 'right'); y += 6; });
    if (r.rows.length > 7) { t(6, y, 11, 0, `et ${r.rows.length - 7} autres colis`); y += 6; }
    t(6, y + 3, 14, 1, r.total[0], 50); t(94, y + 3, 14, 1, r.total[1], 40, 'right'); c(144, 10, 0, r.foot);
  }
  return p.output('blob');
}
async function saveFile(filename, blob) {
  if (window.claude?.use) {
    const dl = await claude.use('downloads');
    if (!dl) throw new Error('Téléchargement indisponible ici');
    return dl.save({ filename, data: blob });
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
}
/* Le reçu affiche la monnaie dans laquelle le client a payé, ou celle de l'agence de départ. */
function receiptLines(d, o) {
  const pay = d.payments.find(p => p.order_id === o.id && p.amount > 0), at = Core.agency(d, pay ? pay.agency_id : o.origin_agency_id), cur = Core.curOf(at), list = Core.live(d, o.id), to = Core.agency(d, o.destination_agency_id);
  return {
    head: `${o.order_code} · ${day(o.created_at)}`, rows: list.map(s => [`${s.tracking_code}, ${dec(s.weight_kg)} kg`, money(Core.local(s.client_price_paid, at, o.fx), cur)]),
    total: [o.payment_status === 'pending' ? 'À payer au retrait' : `Payé${pay ? ' (' + Core.METHOD[pay.method].toLowerCase() + ')' : ''}`, money(Core.localSum(list, at, o.fx), cur)], foot: `Retrait : ${to.name}, ${to.city}`
  };
}
const Ticket = ({ d, o }) => {
  const r = receiptLines(d, o);
  return html`<div class="ticket"><span>${APP_NAME}<br/>${r.head}</span><${QR} text=${o.pickup_token}/><b>${o.pickup_token}</b><table><tbody>${r.rows.map(x => html`<tr key=${x[0]}><td>${x[0]}</td><td class="num">${x[1]}</td></tr>`)}<tr><th>${r.total[0]}</th><th class="num">${r.total[1]}</th></tr></tbody></table><span>${r.foot}</span></div>`;
};
function PrintModal({ d, o, only, close }) {
  const [msg, say] = useState(''), list = only ? [Core.parcel(d, only)] : Core.live(d, o.id), top = window.self === window.top;
  const pdf = async () => { say('Préparation du PDF…'); try { await saveFile(`${o.order_code}.pdf`, await orderPdf(d, o, list, !only)); say('PDF prêt.'); } catch (e) { say('Le PDF n’a pas été enregistré. ' + (e?.message || '')); } };
  return html`<${Modal} title=${only ? 'Étiquette' : `${o.order_code} : ${list.length > 1 ? list.length + ' étiquettes' : 'étiquette'} et reçu`} close=${close}>
    <div class="row"><button class="btn main" onClick=${pdf}>Télécharger le PDF 10 × 15</button>${top ? html`<button class="btn" onClick=${() => print()}>Imprimer</button>` : null}${msg ? html`<small role="status">${msg}</small>` : null}</div>
    <div class="grid2"><div class="col"><h3>À coller sur ${list.length > 1 ? 'chaque colis' : 'le colis'}</h3><div class="labels">${list.map(s => html`<${Label} key=${s.id} d=${d} s=${s}/>`)}</div></div>
    ${only ? null : html`<div class="col"><h3>À remettre au client</h3><${Ticket} o=${o} d=${d}/><p class="soft">Un seul QR code pour tout l’envoi. Ne le collez jamais sur un carton.</p>
      <a class="btn" href="#client" onClick=${() => { store.set('rc-track', o.pickup_token); close(); }}>Voir la page du client</a></div>`}</div>
    ${ReactDOM.createPortal(html`${list.map(s => html`<${Label} key=${s.id} d=${d} s=${s}/>`)}${only ? null : html`<${Ticket} o=${o} d=${d}/>`}`, printBox())}</${Modal}>`;
}
const printBox = () => document.getElementById('print') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'print' }));

/* ---- Carte : les agences se placent d'après leur ville (voir carte.js) ---- */
/* Un seul trait par liaison, aller et retour additionnés. */
const bothWays = list => Object.values(list.reduce((m, f) => { const k = [f.from, f.to].sort().join(); m[k] = m[k] ? { ...m[k], n: m[k].n + f.n } : f; return m; }, {}));
function NetMap({ d, live, pick, sel }) {
  const box = useRef(), [w, setW] = useState(560);
  useEffect(() => { const ro = new ResizeObserver(() => setW(box.current.clientWidth || 560)); ro.observe(box.current); return () => ro.disconnect(); }, []);
  const k = CARTE.w / w, fs = (w < 420 ? 12.5 : 14) * k, served = new Set(d.agencies.map(a => Core.COUNTRIES[a.country].iso)), used = {};
  const pts = d.agencies.filter(a => CARTE.cities[a.city]).map(a => { const c = CARTE.cities[a.city], n = used[a.city] = (used[a.city] || 0) + 1; return { a, x: c[1] + (n - 1) * 12 * k, y: c[2] + (n - 1) * 12 * k }; });
  const at = i => pts.find(p => p.a.id === i), hub = pts.find(p => p.a.is_warehouse_hub);
  const lines = (live ? bothWays(Core.flows(d)) : hub ? pts.filter(p => p !== hub).map(p => ({ from: p.a.id, to: hub.a.id })) : []).map(f => ({ ...f, p: at(f.from), q: at(f.to) })).filter(f => f.p && f.q);
  const mid = f => [(f.p.x + f.q.x) / 2 - (f.q.y - f.p.y) * 0.14, (f.p.y + f.q.y) / 2 + (f.q.x - f.p.x) * 0.14];
  const spot = f => { const m = mid(f), t = 0.5, B = (a, b, c) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c; return [B(f.p.x, m[0], f.q.x), B(f.p.y, m[1], f.q.y)]; };
  /* Chaque nom prend la première place libre autour de son point ; on essaie plusieurs ordres et on garde le meilleur. */
  const place = order => {
    let miss = 0; const boxes = pts.map(p => [p.x - 7 * k, p.y - 7 * k, p.x + 7 * k, p.y + 7 * k]);
    if (live) lines.forEach(f => { const [x, y] = spot(f); boxes.push([x - 12 * k, y - 12 * k, x + 12 * k, y + 12 * k]); });
    const names = order.map(p => {
      const text = live ? `${p.a.code} · ${Core.stockOf(d, p.a.id).length}` : p.a.city, W = text.length * fs * 0.56, g = 10 * k, r = p.x + g, l = p.x - g - W, c = p.x - W / 2, h = fs * 0.35;
      const opts = [[r, p.y + h], [l, p.y + h], [c, p.y - g], [c, p.y + g + fs * 0.75], [r - 3 * k, p.y - fs * 0.45], [r - 3 * k, p.y + fs * 1.15], [l + 3 * k, p.y - fs * 0.45], [l + 3 * k, p.y + fs * 1.15]];
      const free = ([x, y]) => x > 2 && x + W < CARTE.w - 2 && y - fs > 0 && y < CARTE.h - 2 && !boxes.some(b => x < b[2] && x + W > b[0] && y - fs * 0.8 < b[3] && y + fs * 0.15 > b[1]);
      const o = opts.find(free) || (miss++, opts[0]); boxes.push([o[0], o[1] - fs * 0.8, o[0] + W, o[1] + fs * 0.15]); return { p, text, x: o[0], y: o[1] };
    });
    return { miss, names };
  };
  const names = [[...pts], [...pts].sort((a, b) => b.x - a.x), [...pts].sort((a, b) => a.y - b.y), [...pts].sort((a, b) => b.y - a.y), [...pts].sort((a, b) => a.x - b.x)].map(place).reduce((a, b) => (b.miss < a.miss ? b : a)).names;
  const off = d.agencies.filter(a => !CARTE.cities[a.city]);
  return html`<div class="map" ref=${box}><svg viewBox=${`0 0 ${CARTE.w} ${CARTE.h}`} role="img" aria-label=${`Carte de l’Europe et du Maroc avec les sites : ${pts.map(p => p.a.city).join(', ')}`}>
    ${CARTE.lands.map(([iso, path]) => html`<path key=${iso + path.slice(0, 9)} class=${served.has(iso) ? 'land on' : 'land'} d=${path}/>`)}
    ${lines.map((f, i) => { const m = mid(f); return html`<path key=${i} class=${live ? 'way live' : 'way'} strokeWidth=${(live ? 3 : 2) * k} strokeDasharray=${live ? null : `${6 * k} ${5 * k}`} d=${`M${f.p.x} ${f.p.y}Q${m[0]} ${m[1]} ${f.q.x} ${f.q.y}`}/>`; })}
    ${pts.map(p => { const r = (p.a.id === sel ? 9 : 6.5) * k; return html`<g key=${p.a.id} class=${p.a.is_warehouse_hub ? 'pt hub' : 'pt'} strokeWidth=${2 * k} onClick=${() => pick?.(p.a.id)}>${p.a.is_warehouse_hub ? html`<rect x=${p.x - r} y=${p.y - r} width=${2 * r} height=${2 * r}/>` : html`<circle cx=${p.x} cy=${p.y} r=${r}/>`}</g>`; })}
    ${names.map(n => html`<text key=${n.p.a.id} x=${n.x} y=${n.y} fontSize=${fs} strokeWidth=${4 * k}>${n.text}</text>`)}
    ${live ? lines.map((f, i) => { const [x, y] = spot(f); return html`<g key=${'n' + i} class="flow"><circle cx=${x} cy=${y} r=${12 * k}/><text x=${x} y=${y + fs * 0.35} fontSize=${fs} textAnchor="middle">${f.n}</text></g>`; }) : null}
  </svg>${off.length ? html`<small>Hors carte : ${off.map(a => `${a.code} (${a.city})`).join(', ')}</small>` : null}</div>`;
}

/* ---- Scan : douchette USB, caméra, photo ou code de démonstration ---- */
let audio;
function beep(ok) {
  try {
    audio ||= new AudioContext(); const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = ok ? 1200 : 240; g.gain.value = 0.08; o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + (ok ? 0.09 : 0.3));
  } catch { /* son facultatif */ }
  try { navigator.vibrate?.(ok ? 60 : [120, 80, 120]); } catch { /* vibration facultative */ }
}
/* Lecteur du téléphone quand il existe (plus rapide), sinon jsQR. Renvoie une fonction image -> texte. */
async function qrReader() {
  try { if ((await window.BarcodeDetector?.getSupportedFormats())?.includes('qr_code')) { const b = new BarcodeDetector({ formats: ['qr_code'] }); return async v => (await b.detect(v))[0]?.rawValue; } } catch { /* on passe à jsQR */ }
  await loadLib(JSQR);
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
  return async v => { const k = Math.min(1, 640 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height); return jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data; };
}
const JSQR = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
function ScanBox({ id, placeholder, onScan, demo = [] }) {
  const [v, set] = useState(''), [cam, setCam] = useState(false), [torch, setTorch] = useState(null), [seen, setSeen] = useState(null), [msg, say] = useState('');
  const input = useRef(), video = useRef(), cb = useRef(); 
  cb.current = c => { const r = onScan(c); beep(r.ok); set(''); setSeen(r); if (r.o) setCam(false); };
  const wide = matchMedia('(pointer:fine)').matches;
  useEffect(() => { if (wide) input.current.focus({ preventScroll: true }); }, [id]);
  const go = c => { if (c.trim()) cb.current(c.trim()); if (wide) input.current.focus({ preventScroll: true }); };
  useEffect(() => {
    if (!cam) return;
    let stop = false, stream, timer, last = '', lastAt = 0;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw 0;
        const [st, read] = await Promise.all([navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }), qrReader()]);
        stream = st; if (stop) return st.getTracks().forEach(t => t.stop());
        video.current.srcObject = st; await video.current.play(); say('');
        const track = st.getVideoTracks()[0];
        if (track.getCapabilities?.().torch) setTorch({ on: false, set: on => track.applyConstraints({ advanced: [{ torch: on }] }).then(() => setTorch(x => ({ ...x, on })), () => setTorch(null)) });
        /* Le même code n'est relu qu'après avoir quitté l'image. */
        const tick = async () => {
          if (stop) return;
          const code = video.current?.videoWidth ? await read(video.current).catch(() => null) : null;
          if (stop) return;
          if (code && (code !== last || Date.now() - lastAt > 2500)) { last = code; cb.current(code); }
          if (code) lastAt = Date.now();
          timer = setTimeout(tick, 120);
        };
        tick();
      } catch { stream?.getTracks().forEach(t => t.stop()); if (!stop) { setCam(false); say('Caméra indisponible ou refusée ici. Utilisez « Photo du QR code » ou saisissez le code.'); } }
    })();
    return () => { stop = true; setTorch(null); clearTimeout(timer); stream?.getTracks().forEach(t => t.stop()); };
  }, [cam]);
  const photo = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; say('Lecture de la photo…');
    try {
      await loadLib(JSQR); const b = await createImageBitmap(f), c = document.createElement('canvas'), x = c.getContext('2d'); let r;
      for (const m of [1000, 500, 1800]) { const k = Math.min(1, m / Math.max(b.width, b.height)); c.width = b.width * k; c.height = b.height * k; x.drawImage(b, 0, 0, c.width, c.height); r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (r?.data) break; }
      if (r?.data) { say(''); go(r.data); } else say('Aucun QR code lisible sur cette photo. Rapprochez-vous et recommencez.');
    } catch { say('Photo illisible. Essayez une image JPEG ou PNG.'); }
  };
  const camera = html`<button type="button" class=${'btn ' + (wide ? 'small' : 'main big')} onClick=${() => { say(''); setSeen(null); setCam(!cam); }}>${cam ? 'Arrêter la caméra' : wide ? 'Ouvrir la caméra' : 'Scanner avec le téléphone'}</button>`;
  const view = cam ? html`<div class="cam"><video ref=${video} playsInline muted></video></div>${torch ? html`<button type="button" class="btn small" onClick=${() => torch.set(!torch.on)}>${torch.on ? 'Éteindre la lampe' : 'Allumer la lampe'}</button>` : null}${!wide && seen ? html`<${Result} r=${{ ...seen, title: seen.big || seen.title, text: seen.big ? seen.title : seen.text }}/>` : null}` : null;
  return html`<div class="scan">${wide ? null : html`${view}${camera}`}<form onSubmit=${e => { e.preventDefault(); go(v); }}>
      <input id=${id} ref=${input} value=${v} onInput=${e => set(e.target.value)} placeholder=${placeholder} aria-label="Code à scanner" autoComplete="off" autoCapitalize="characters" spellCheck="false"/><button class=${'btn' + (wide ? ' main' : '')}>Valider</button></form>
    <div class="row">${wide ? camera : null}<label class="btn small file">Photo du QR code<input id=${id + '-photo'} type="file" accept="image/*" capture="environment" onChange=${photo}/></label><small>${wide ? 'Avec une douchette USB, scannez directement.' : 'Ou tapez le code écrit sous le QR code.'}</small></div>
    ${wide ? view : null}${msg ? html`<p role="status">${msg}</p>` : null}
    ${demo.length ? html`<div class="col" style=${{ gap: 6 }}><small>Codes de démonstration : touchez pour simuler un scan</small><div class="chips">${demo.slice(0, 6).map(([c, t]) => html`<button key=${c} onClick=${() => go(c)}><span class="code">${c}</span>${t ? ' · ' + t : ''}</button>`)}</div></div>` : null}</div>`;
}
