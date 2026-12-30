/* Briques d'interface partagées : champs, QR, étiquette, scan. */
const html = htm.bind(React.createElement);
const { useState, useEffect, useRef, useMemo } = React;

/* NOM PROVISOIRE : à remplacer ici, il se met à jour partout. */
const APP_NAME = 'Votre enseigne';

const eur = n => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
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

const toneOf = { created: '', in_transit: 'warn', at_hub: 'warn', arrived_at_agency: 'ok', delivered: 'ok', open: '', assigned: 'warn', picked_up: 'warn', paid: 'ok', pending: 'err', refunded: '' };
const Tag = ({ k, map }) => html`<span class=${'tag ' + toneOf[k]}>${map[k]}</span>`;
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
  const to = Core.agency(d, s.destination_agency_id);
  return html`<div class="label"><div>
    <div class="ag">AGENCE : ${s.origin_agency_name.toUpperCase()}<span>REF : ${s.origin_agency_code}</span></div>
    <div><b>DE</b> ${s.sender_name}<br/>${s.origin_agency_code} ${s.sender_city} · ${s.sender_phone}</div>
    <div class="to"><b>VERS</b><strong>${s.recipient_name}</strong>${s.recipient_address}<br/><b>${s.recipient_postal_code} ${s.recipient_city.toUpperCase()}</b><br/>Tél. ${s.recipient_phone}<span class="hub">${to.code}</span>${to.name}</div>
    <div class="ft"><${QR} text=${s.tracking_code}/><div><b>${s.tracking_code}</b>${dec(s.weight_kg)} kg<br/>${s.length_cm} × ${s.width_cm} × ${s.height_cm} cm<br/>${day(s.created_at)}</div></div>
  </div></div>`;
};
async function labelPdf(d, s) {
  await loadLib('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
  const p = new jspdf.jsPDF({ unit: 'mm', format: [100, 150] }), to = Core.agency(d, s.destination_agency_id);
  /* Réduit le corps du texte jusqu'à ce qu'il tienne sur la ligne. */
  const t = (x, y, size, bold, text, max = 90) => { p.setFont('helvetica', bold ? 'bold' : 'normal'); let z = size; do p.setFontSize(z); while (p.getTextWidth(text) > max && (z -= 0.5) > 6); p.text(text, x, y); };
  p.setFillColor(0); p.rect(3, 3, 94, 21, 'F'); p.setTextColor(255);
  t(6, 10, 13, 1, 'AGENCE : ' + s.origin_agency_name.toUpperCase(), 88); t(6, 20.5, 25, 1, 'REF : ' + s.origin_agency_code, 88);
  p.setTextColor(0);
  t(4, 30, 10, 1, 'DE  ' + s.sender_name); t(4, 35, 10, 0, `${s.origin_agency_code} ${s.sender_city} · ${s.sender_phone}`);
  p.setLineWidth(0.8); p.rect(3.4, 39, 93.2, 65);
  t(7, 46, 12, 1, 'VERS', 86); t(7, 54, 20, 1, s.recipient_name, 86); t(7, 61, 14, 0, s.recipient_address, 86);
  t(7, 68, 15, 1, `${s.recipient_postal_code} ${s.recipient_city.toUpperCase()}`, 86); t(7, 75, 13, 0, 'Tél. ' + s.recipient_phone, 86);
  t(7, 89, 34, 1, to.code, 86); t(7, 97, 14, 0, to.name, 86);
  const q = qrOf(s.tracking_code), n = q.getModuleCount(), k = 35 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p.rect(6 + x * k, 109 + y * k, k + 0.02, k + 0.02, 'F');
  t(46, 116, 15, 1, s.tracking_code, 50); t(46, 124, 12, 0, `${dec(s.weight_kg)} kg`, 50); t(46, 131, 12, 0, `${s.length_cm} × ${s.width_cm} × ${s.height_cm} cm`, 50); t(46, 138, 12, 0, day(s.created_at), 50);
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
function LabelModal({ d, s, close }) {
  const [msg, say] = useState('');
  const pdf = async () => { say('Préparation du PDF…'); try { await saveFile(`etiquette-${s.tracking_code}.pdf`, await labelPdf(d, s)); say('PDF prêt.'); } catch (e) { say('Le PDF n’a pas été enregistré. ' + (e?.message || '')); } };
  const top = window.self === window.top;
  return html`<${Modal} title="Étiquette et reçu client" close=${close}>
    <div class="grid2"><div class="col"><h3>À coller sur le colis</h3><${Label} d=${d} s=${s}/>
      <div class="row"><button class="btn main" onClick=${pdf}>Télécharger le PDF 10 × 15</button>${top ? html`<button class="btn" onClick=${() => print()}>Imprimer</button>` : null}</div>${msg ? html`<small role="status">${msg}</small>` : null}</div>
    <div class="col"><h3>À remettre au client</h3><${Ticket} s=${s} d=${d}/><p class="soft">Ce QR code permet de retirer le colis. Ne le collez jamais sur le carton.</p>
      <a class="btn" href="#client" onClick=${() => { store.set('rc-track', s.pickup_token); close(); }}>Voir la page du client</a></div></div>
    ${ReactDOM.createPortal(html`<${Label} d=${d} s=${s}/>`, printBox())}</${Modal}>`;
}
const printBox = () => document.getElementById('print') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'print' }));
const Ticket = ({ d, s }) => html`<div class="ticket"><span>${APP_NAME}</span><${QR} text=${s.pickup_token}/><b>${s.pickup_token}</b><span>Colis ${s.tracking_code}<br/>Pour ${s.recipient_name}<br/>Retrait : ${Core.agency(d, s.destination_agency_id).name}</span><strong>${eur(s.client_price_paid)}, ${Core.PAY[s.payment_status].toLowerCase()}</strong></div>`;

/* ---- Scan : douchette USB, caméra, photo ou code de démonstration ---- */
let audio;
function beep(ok) {
  try {
    audio ||= new AudioContext(); const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = ok ? 1200 : 240; g.gain.value = 0.08; o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + (ok ? 0.09 : 0.3));
  } catch { /* son facultatif */ }
}
const JSQR = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
function ScanBox({ id, placeholder, onScan, demo = [] }) {
  const [v, set] = useState(''), [cam, setCam] = useState(false), [msg, say] = useState('');
  const input = useRef(), video = useRef(), cb = useRef(); 
  cb.current = c => { const r = onScan(c); beep(r.ok); set(''); };
  const wide = matchMedia('(pointer:fine)').matches;
  useEffect(() => { if (wide) input.current.focus({ preventScroll: true }); }, [id]);
  const go = c => { if (c.trim()) cb.current(c.trim()); if (wide) input.current.focus({ preventScroll: true }); };
  useEffect(() => {
    if (!cam) return;
    let stop = false, stream, timer, last = '', lastAt = 0;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw 0;
        const [st] = await Promise.all([navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }), loadLib(JSQR)]);
        stream = st; if (stop) return st.getTracks().forEach(t => t.stop());
        video.current.srcObject = st; await video.current.play(); say('');
        const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
        const tick = () => {
          if (stop) return; const e = video.current;
          if (e.videoWidth) {
            const k = Math.min(1, 640 / e.videoWidth); c.width = e.videoWidth * k; c.height = e.videoHeight * k; x.drawImage(e, 0, 0, c.width, c.height);
            const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
            if (r?.data && (r.data !== last || Date.now() - lastAt > 4000)) { last = r.data; cb.current(r.data); }
            if (r?.data) lastAt = Date.now();
          }
          timer = setTimeout(tick, 130);
        };
        tick();
      } catch { stream?.getTracks().forEach(t => t.stop()); if (!stop) { setCam(false); say('Caméra indisponible ou refusée ici. Utilisez « Photo du QR code » ou saisissez le code.'); } }
    })();
    return () => { stop = true; clearTimeout(timer); stream?.getTracks().forEach(t => t.stop()); };
  }, [cam]);
  const photo = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; say('Lecture de la photo…');
    try {
      await loadLib(JSQR); const b = await createImageBitmap(f), c = document.createElement('canvas'), x = c.getContext('2d'); let r;
      for (const m of [1000, 500, 1800]) { const k = Math.min(1, m / Math.max(b.width, b.height)); c.width = b.width * k; c.height = b.height * k; x.drawImage(b, 0, 0, c.width, c.height); r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (r?.data) break; }
      if (r?.data) { say(''); go(r.data); } else say('Aucun QR code lisible sur cette photo. Rapprochez-vous et recommencez.');
    } catch { say('Photo illisible. Essayez une image JPEG ou PNG.'); }
  };
  return html`<div class="scan"><form onSubmit=${e => { e.preventDefault(); go(v); }}>
      <input id=${id} ref=${input} value=${v} onInput=${e => set(e.target.value)} placeholder=${placeholder} aria-label="Code à scanner" autoComplete="off" autoCapitalize="characters" spellCheck="false"/><button class="btn main">Valider</button></form>
    <div class="row"><button class="btn small" onClick=${() => { say(''); setCam(!cam); }}>${cam ? 'Arrêter la caméra' : 'Ouvrir la caméra'}</button>
      <label class="btn small file">Photo du QR code<input id=${id + '-photo'} type="file" accept="image/*" capture="environment" onChange=${photo}/></label><small>Douchette USB : scannez, la touche Entrée valide.</small></div>
    ${cam ? html`<div class="cam"><video ref=${video} playsInline muted></video></div>` : null}${msg ? html`<p role="status">${msg}</p>` : null}
    ${demo.length ? html`<div class="col" style=${{ gap: 6 }}><small>Codes de démonstration : touchez pour simuler un scan</small><div class="chips">${demo.slice(0, 6).map(([c, t]) => html`<button key=${c} onClick=${() => go(c)}><span class="code">${c}</span>${t ? ' · ' + t : ''}</button>`)}</div></div>` : null}</div>`;
}
