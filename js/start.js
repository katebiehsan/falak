// Sama – Start (muss als letzte Datei geladen werden)
"use strict";

/* ================= Start ================= */
// Der Seitenkopf-Zustand („scrolled“) und damit die Notch-Farbe ändern sich nur an der 4-px-Schwelle: dazwischen kein Stil-Abgleich pro Scroll-Ereignis
let scrolledNow=null;
const onScroll=()=>{const s=window.scrollY>4;if(s===scrolledNow)return;scrolledNow=s;document.body.classList.toggle("scrolled",s);updTint()};
window.addEventListener("scroll",onScroll,{passive:true});onScroll();
document.body.classList.add("on-times");
if(history.state&&history.state.v)history.replaceState(null,"");
updateQiblaTarget();
renderTimes();
loadHadith();
setTimeout(checkMoved,1500);
setInterval(()=>{if(view==="times"&&!document.hidden)renderTimes()},15000);
document.addEventListener("visibilitychange",()=>{if(document.hidden)return;
  if(view==="times"){renderTimes();checkMoved();loadHadith()}});
if("serviceWorker" in navigator&&location.protocol==="https:"){
  // Ist beim Start eine neue Version fertig, einmal neu laden. Nur kurz nach dem Öffnen und nur auf der Startseite,
  // damit beim Lesen nichts wegspringt; sonst gilt sie ab dem nächsten Start.
  const had=!!navigator.serviceWorker.controller;let reloaded=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{
    if(!had||reloaded||performance.now()>10000||view!=="times"||openSheetEl)return;
    reloaded=true;location.reload()});
  navigator.serviceWorker.register("sw.js").catch(()=>{});
}
