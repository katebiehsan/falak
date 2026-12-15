// Falak – Qibla-Kompass
"use strict";

/* ================= Qibla ================= */
// Das Symbol ganz unten in der Fußzeile startet den Kompass: Es dreht sich als Nadel zur Kaaba, darunter steht der Hinweis
// („23° nach rechts drehen“), bei Treffer füllt es sich und es steht „Qibla gefunden 131°“. Erneut antippen beendet. In Ruhe steht nur das Symbol.
let qTarget=0,qDecl=0,tilted=false,qActive=false,listening=false,lastEvt=0,sx=null,sy=null,raf=0,wasAligned=false,shown=null,lastRot="";
function compassName(d){return["Nord","Nordost","Ost","Südost","Süd","Südwest","West","Nordwest"][Math.round(d/45)%8]}
// Kompass liefert magnetisch Nord (Apple-Doku zu webkitCompassHeading); die Kaaba-Richtung ist geografisch.
// Missweisung nach dem Weltmagnetfeldmodell WMM 2025 (Bremen 2026: rund 4° Ost) wird deshalb aufaddiert.
function updateQiblaTarget(){
  qTarget=adhan.Qibla(new adhan.Coordinates(loc.lat,loc.lon));
  try{qDecl=typeof magvar==="function"?+magvar(loc.lat,loc.lon)||0:0}catch(e){qDecl=0}
  if(!qActive)qRest();
}
// Ruhezustand: Symbol aufrecht, kein Text
function qRest(){lastRot="";$("qGoArrow").style.transform="";$("qGoArrow").style.removeProperty("--qf");$("qFoot").classList.remove("on","ok","flash")}
const qInfo=()=>`Qibla ${Math.round(qTarget)}° ${compassName(qTarget)}`;
function onOrient(e){
  if(!qActive)return;
  let h=null;
  if(typeof e.webkitCompassHeading==="number"&&!isNaN(e.webkitCompassHeading))h=e.webkitCompassHeading;
  else if(e.absolute&&e.alpha!=null)h=360-e.alpha;
  if(h==null)return;
  h+=qDecl;
  // Kompass misst nur flach gehalten sauber
  if(e.beta!=null&&e.gamma!=null)tilted=Math.abs(e.beta)>40||Math.abs(e.gamma)>40;
  const so=(screen.orientation&&screen.orientation.angle)||window.orientation||0;h=(h+so+360)%360;
  lastEvt=Date.now();
  const x=Math.cos(h*R),y=Math.sin(h*R);
  if(sx==null){sx=x;sy=y}else{sx=sx*.82+x*.18;sy=sy*.82+y*.18}
  if(!raf)raf=requestAnimationFrame(drawHeading);
}
function drawHeading(){
  raf=0;if(!qActive)return;
  const h=(Math.atan2(sy,sx)/R+360)%360;
  if(shown==null)shown=h;else{let d=((h-shown+540)%360)-180;shown+=d}
  const rot=`rotate(${(qTarget-shown).toFixed(1)}deg)`;if(rot!==lastRot){lastRot=rot;$("qGoArrow").style.transform=rot}
  const diff=((qTarget-h+540)%360)-180,ad=Math.abs(diff),ok=!tilted&&ad<=3;
  // Symbol füllt sich stufenlos, je näher die Richtung kommt (ab 30° Abweichung), ganz gefüllt bei Treffer
  $("qGoArrow").style.setProperty("--qf",tilted?"0":Math.max(0,Math.min(1,1-(ad-3)/27)).toFixed(2));
  $("qFoot").classList.toggle("ok",ok);
  setText($("qTx"),tilted?"Handy flach halten":ok?`Qibla gefunden ${Math.round(qTarget)}°`:`${Math.round(ad)}° nach ${diff>0?"rechts":"links"} drehen`);
  if(ok&&!wasAligned&&navigator.vibrate)navigator.vibrate(18);
  wasAligned=ok;
}
// Kurze Rückmeldung unter dem Symbol statt einer Meldung am Bildschirmrand; nach 4 s steht wieder nur das Symbol
let qFlashT=0,qStartT=0;
function qFlash(t){$("qTx").textContent=t;$("qFoot").classList.add("on","flash");clearTimeout(qFlashT);
  qFlashT=setTimeout(()=>{if(!qActive)qRest()},4000)}
function stopQibla(){
  if(!qActive)return;
  qActive=false;clearTimeout(qStartT);shown=null;sx=sy=null;wasAligned=false;tilted=false;
  $("qGo").setAttribute("aria-pressed","false");$("qGo").setAttribute("aria-label","Qibla-Kompass starten");
  qRest();
}
async function startQibla(){
  try{
    if(typeof DeviceOrientationEvent!=="undefined"&&typeof DeviceOrientationEvent.requestPermission==="function"){
      const r=await DeviceOrientationEvent.requestPermission();
      if(r!=="granted"){qFlash("Kompass nicht erlaubt");return}
    }
  }catch(e){qFlash("Kompass startet nicht");return}
  if(!listening){
    listening=true;
    if("ondeviceorientationabsolute" in window)window.addEventListener("deviceorientationabsolute",onOrient);
    window.addEventListener("deviceorientation",onOrient);
  }
  if(dayOffset!==0){dayOffset=0}
  updateQiblaTarget();
  qActive=true;lastEvt=0;
  clearTimeout(qFlashT);$("qFoot").classList.remove("flash");$("qFoot").classList.add("on");$("qGo").setAttribute("aria-pressed","true");$("qGo").setAttribute("aria-label","Qibla-Kompass beenden");
  renderTimes();
  $("qTx").textContent=qInfo();
  clearTimeout(qStartT);qStartT=setTimeout(()=>{if(qActive&&!lastEvt){stopQibla();qFlash(qInfo())}},2500);
}
// Das Symbol startet und beendet den Kompass (iOS verlangt für den Start eine Berührung)
$("qGo").addEventListener("click",()=>{if(qActive){stopQibla();return}startQibla()});
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopQibla()});

// Auf Vorschau- und Rückblick-Tagen (Wochentag als Titel) entfällt das Symbol.
function qSync(){$("qFoot").hidden=dayOffset!==0}
