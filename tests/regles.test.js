require('../core.js');const C=Core,a=require('assert');const d=C.seed();
const by={};d.shipments.forEach(s=>by[s.status]=(by[s.status]||0)+1);console.log(by,d.trips.map(t=>[t.trip_code,t.status,t.parcel_count,t.carrier_price_pro]));
const js=JSON.stringify(C.carrierTrips(d,'c1'));a(!/PK-|client_price|payment|recipient/.test(js));
const arr=d.shipments.filter(s=>s.status=='arrived_at_agency'),u2=C.user(d,'u2'),u3=C.user(d,'u3'),u1=C.user(d,'u1');
const p=arr.find(s=>s.payment_status=='pending');
a(!C.confirmPickup(d,u2,p.tracking_code).ok);a(!C.confirmPickup(d,u2,p.pickup_token).ok);C.setPayment(d,p.id,'paid');a(!C.confirmPickup(d,u1,p.pickup_token).ok);a(C.confirmPickup(d,u2,p.pickup_token).ok);a(!C.confirmPickup(d,u2,p.pickup_token).ok);
a(C.publicView(d,arr.find(s=>s!=p).tracking_code).pickup_token===null);a(C.publicView(d,arr.find(s=>s!=p).pickup_token).pickup_token);
const o=d.trips.find(t=>t.status=='open');a(C.takeTrip(d,o.id,'c1').ok);a(!C.takeTrip(d,o.id,'c1').ok);
const ps=C.tripParcels(d,o.id);a(C.carrierLoad(d,o.id,'c1',ps[0].s.tracking_code.replace(/[-0-9]/g,c=>({'-':')',0:'à',1:'&',2:'é',3:'"',4:"'",5:'(',6:'-',7:'è',8:'_',9:'ç'}[c]))).ok);
a(!C.carrierLoad(d,o.id,'c1',ps[0].s.tracking_code).ok);a(C.departPartial(d,o.id,'c1').ok);a.equal(o.parcel_count,1);a.equal(C.placeOf(ps[1].s),'a1');
a(!C.scanArrival(d,u1,ps[0].s.tracking_code).ok);a(C.scanHub(d,u3,ps[0].s.tracking_code).ok);a(!C.scanArrival(d,u2,ps[0].s.tracking_code).ok);
a(C.validateDrop(d,o.id,'c1','x','').ok);a(!C.createTrip(d,'h1','a1',[ps[0].s.id]).ok);a(C.createTrip(d,'h1','a2',[ps[0].s.id]).ok);
a.equal(C.volWeight(60,40,40),19.2);console.log('ok')
