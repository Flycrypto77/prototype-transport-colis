require('../core.js');const C=Core,a=require('assert');let d=C.seed();
const by={};d.shipments.forEach(s=>by[s.status]=(by[s.status]||0)+1);console.log(JSON.stringify(by),d.trips.map(t=>t.trip_code.slice(-2)+t.status+t.carrier_price_pro).join(' '));
const U=i=>d.users.find(u=>u.agency_id===i),u1=U('a1'),u2=U('a2'),u3=U('h1');
// confidentialité transporteur
a(!/PK-|client_price|payment|recipient|sender|contents|declared/.test(JSON.stringify(C.carrierTrips(d,'c1'))));
// envoi à 3 colis payé en espèces
const base={origin_agency_id:'a1',destination_agency_id:'a2',sender:{name:'Test A',phone:'06 39 98 77 77',city:'Paris'},recipient:{name:'Test B',phone:'+212 600 00 77',city:'Casablanca'},parcels:[4,8,1].map(w=>({weight_kg:w,length_cm:30,width_cm:20,height_cm:20})),pay:'cash'};
let r=C.createOrder(d,u1.id,{...base,contents:'Livres',declared_value:50});a(r.ok);const o=r.o,ps=C.parcelsOf(d,o.id);
a.equal(ps.length,3);a.equal(o.payment_status,'paid');a.equal(d.payments.at(-1).amount,26);a.equal(new Set(ps.map(p=>p.tracking_code)).size,3);
a(C.createOrder(d,u1.id,{...base,destination_agency_id:'a3'}).ok,'pas de déclaration dans l’UE');
a(C.searchCustomers(d,'test a').length===1);a(C.searchCustomers(d,'7777').length===1);a.equal(C.usualRecipients(d,o.sender_id)[0].name,'Test B');
// annulation d'un colis : remboursement partiel
r=C.cancelParcel(d,u1,ps[2].id,'erreur');a(r.ok);a.equal(d.payments.at(-1).amount,-2);a.equal(o.payment_status,'paid');a(!C.cancelParcel(d,u2,ps[1].id,'').ok);
// départ, entrepôt, arrivée partielle, retrait en deux fois
for(const p of ps.slice(0,2))a(C.scanDeparture(d,u1,p.tracking_code).ok);a(!C.cancelParcel(d,u1,ps[0].id,'').ok);
a(C.scanHub(d,u3,ps[0].tracking_code).dispatch);a(C.scanDeparture(d,u3,ps[0].tracking_code).ok);
a(!C.checkPickup(d,u2,o.pickup_token).ok);a(C.scanArrival(d,u2,ps[0].tracking_code).ok);
r=C.checkPickup(d,u2,o.pickup_token);a.equal(r.here.length,1);a.equal(r.wait,1);a(!C.confirmPickup(d,u2,o.pickup_token,'').ok);a(C.confirmPickup(d,u2,o.pickup_token,'Test B').ok);
a(C.scanArrival(d,u2,ps[1].tracking_code).ok);
// refus : retour à l'expéditeur jusqu'au bout
a(!C.report(d,u1,ps[1].id,'refused','').ok);r=C.report(d,u2,ps[1].id,'refused','ne veut plus');a(r.ok);a.equal(C.placeOf(ps[1]),'a2');a.equal(ps[1].destination_agency_id,'a1');
r=C.createTrip(d,'a2','h1',[ps[1].id]);a(r.ok);const t=r.t;C.takeTrip(d,t.id,'c1');a(C.carrierLoad(d,t.id,'c1',ps[1].tracking_code).ok);a(C.scanHub(d,u3,ps[1].tracking_code).ok);a(C.validateDrop(d,t.id,'c1','x','').ok);
a(C.scanDeparture(d,u3,ps[1].tracking_code).ok);a(!C.scanArrival(d,u2,ps[1].tracking_code).ok);a(C.scanArrival(d,u1,ps[1].tracking_code).ok);a.equal(C.checkPickup(d,u1,o.pickup_token).here.length,1);a(C.confirmPickup(d,u1,o.pickup_token,'Test A').ok);a(!C.checkPickup(d,u1,o.pickup_token).ok);
// à payer au retrait, encaissé en dirhams
const late=d.orders.find(x=>x.payment_status==='pending'&&x.destination_agency_id==='a2');a(!C.confirmPickup(d,u2,late.pickup_token,'x').ok);a(C.payOrder(d,u2,late.id,'cash').ok);a.equal(d.payments.at(-1).currency,'MAD');a.equal(d.payments.at(-1).amount,Math.ceil(1.6*2*10.95));a(C.confirmPickup(d,u2,late.pickup_token,'x').ok);
// numéro de suivi : jamais le QR de retrait
const arr=d.shipments.find(s=>s.status==='arrived_at_agency');a.equal(C.publicView(d,arr.tracking_code).pickup_token,null);a(C.publicView(d,C.order(d,arr.order_id).pickup_token).pickup_token);
// perdu puis retrouvé, lot recalculé
const op=d.trips.find(t=>t.status==='open'),x=C.tripParcels(d,op.id)[0].s,n=op.parcel_count;a(C.report(d,u1,x.id,'lost','').ok);a.equal(op.parcel_count,n-1);a.equal(C.placeOf(x),null);a(C.foundHere(d,u1,x.id).ok);a.equal(C.placeOf(x),'a1');
// douchette QWERTY sur poste AZERTY
a.equal(C.find(d,x.tracking_code.replace(/[-0-9]/g,c=>({'-':')',0:'à',1:'&',2:'é',3:'"',4:"'",5:'(',6:'-',7:'è',8:'_',9:'ç'}[c]))),x);
a.equal(C.late(d,'a2').length,1);a(C.whatsapp(d,arr).startsWith('https://wa.me/212'));a(C.editContact(d,u2,arr.id,'recipient',{name:'Z',phone:'+212 600 00 99'}).ok);a.equal(arr.recipient_name,'Z');
// prix au kilo : le pays le plus cher l'emporte, chaque agence dans sa monnaie
const A=i=>C.agency(d,i),q=(f,t,w)=>C.clientPrice(d,A(f),A(t),{weight_kg:w,length_cm:60,width_cm:40,height_cm:40});
a.equal(q('a1','a2',10).price,20);a.equal(q('a6','a5',10).price,20);a.equal(q('a7','a2',10).price,30);a.equal(q('a2','a10',10).price,40);a.equal(q('a9','a1',10).price,40);
a.equal(C.local(20,A('a2'),d.tariffs.fx),219);a.equal(C.local(20,A('a9'),d.tariffs.fx),16.8);a.equal(C.local(20,A('a10'),d.tariffs.fx),214);
d.tariffs.client.min=5;a.equal(q('a1','a2',1).price,5);d.tariffs.client.volume=true;a.equal(q('a1','a2',10).price,38.4);
// reprise d'un essai de la version précédente
const o2=C.seed();o2.v=2;o2.tariffs={mad:10.8};o2.orders.forEach(x=>{x.rate=10.8;delete x.fx});o2.agencies=o2.agencies.filter(x=>!['a6','a7','a8','a9','a10'].includes(x.id)).concat({...o2.agencies[0],id:'ax',code:'AG-06',name:'Lyon',city:'Lyon'});o2.users=o2.users.filter(x=>!['a6','a7','a8','a9','a10'].includes(x.agency_id));
const m=C.migrate(o2);a.equal(m.v,3);a.equal(m.orders[0].fx.MAD,10.8);a.equal(new Set(m.agencies.map(x=>x.code)).size,12);a(m.agencies.every(x=>x.is_warehouse_hub||x.id==='ax'||m.users.some(y=>y.agency_id===x.id)));a.equal(C.migrate(null).v,3);
a(C.takeTrip(d,op.id,'c1').ok);a(!C.takeTrip(d,op.id,'c1').ok);console.log(JSON.stringify(C.flows(d)));console.log('ok')
