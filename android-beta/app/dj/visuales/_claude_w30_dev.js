/* ORBITAL Wellness 2030 (W30) · 05-12-2026 · pedido de Jorge
   Nueva cara de ORBITAL Wellness, encima de los motores reales (no cambia cómo suena nada):
   - Sound Healing (SH_SONGS + IAH), Orbital Live 8D (Mesa/PLAY_DESK + PLAY_IAH) y Baño de frecuencias (pFreq*).
   - Inicio: intención + duración + COMENZAR. Sesión: círculo con cada sonido (foto, luz cuando suena),
     faders ORBITAL por sonido, movimientos, + Sonido / Música / Fondo / Canción / Frecuencias, Auto IAH, PRO (consola completa).
   Solo actúa en la app Wellness (window.ORB_APP==="wellness") o con ?w30=1. */
const W30=(()=>{
  const ON=window.ORB_APP==="wellness"||/[?&]w30=1/.test(location.search)||window.W30_FORCE===true;
  if(!ON)return {on:false};
  const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function until(fn,ms,step=250){const t0=Date.now();while(Date.now()-t0<ms){try{if(fn())return true}catch(e){}await wait(step)}return false}
  const LS={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function h(tag,attrs,...kids){const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs||{})){if(v==null||v===false)continue;if(k.startsWith("on"))e.addEventListener(k.slice(2),v);else if(k==="class")e.className=v;else if(k==="style")e.style.cssText=v;else e.setAttribute(k,v===true?"":v)}for(const k of kids.flat()){if(k==null||k===false)continue;e.append(k.nodeType?k:document.createTextNode(String(k)))}return e}
  const svg=(d,w=34,stroke="currentColor")=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 34 34");s.setAttribute("width",w);s.setAttribute("height",w);s.setAttribute("fill","none");s.setAttribute("stroke",stroke);s.setAttribute("stroke-width","1.7");s.setAttribute("stroke-linecap","round");s.setAttribute("stroke-linejoin","round");s.setAttribute("aria-hidden","true");s.innerHTML='<path d="'+d+'"/>';return s};

  /* ---------- estilos ---------- */
  const CSS=`
#w30{position:fixed;inset:0;z-index:2147480000;color:#e6eef2;font:16px/1.4 Manrope,system-ui,sans-serif;background:#060b0e;overflow:auto;-webkit-tap-highlight-color:transparent}
#w30[hidden]{display:none}
#w30 *{box-sizing:border-box;min-width:0}
#w30 :where(button){font:inherit;color:inherit;cursor:pointer}
#w30 button:focus-visible,#w30 [tabindex]:focus-visible{outline:2px solid #7fe9f0;outline-offset:3px}
.w3-ch{min-height:100%;background:repeating-linear-gradient(0deg,#ffffff04 0 1px,transparent 1px 32px),repeating-linear-gradient(90deg,#ffffff04 0 1px,transparent 1px 32px),radial-gradient(130% 100% at 50% 0%,#15242c 0%,#0e181e 55%,#0a1216 100%)}
.w3-panel{background:#0c161bcc;border:1px solid #22343d;border-radius:18px;box-shadow:inset 0 1px 0 #ffffff0a,0 10px 30px #0007}
.w3-k{border:1px solid #2a3d47;background:linear-gradient(180deg,#16242b,#0f191e);box-shadow:0 6px 14px #0008,inset 0 1px 0 #ffffff12;transition:transform .08s,box-shadow .15s,border-color .15s;border-radius:14px}
.w3-k:active{transform:translateY(2px)}
.w3-k[aria-pressed="true"],.w3-k.on{border-color:#47dbe4;box-shadow:0 6px 14px #0008,0 0 22px #47dbe433,inset 0 0 22px #47dbe41f}
.w3-oled{background:radial-gradient(120% 140% at 30% 0%,#0c1a20,#050b0e 60%);border:1px solid #1e2f37;border-radius:12px;box-shadow:inset 0 2px 10px #000}
.w3-lbl{font-weight:800;font-size:11px;letter-spacing:.14em;color:#9fb3bd}
.w3-mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.w3-serif{font-family:'Cormorant Garamond',Georgia,serif}
.w3-hdr{height:64px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 24px}
.w3-logo{display:flex;align-items:center;gap:14px}.w3-logo i{width:10px;height:10px;border-radius:50%;background:#47dbe4;box-shadow:0 0 12px #47dbe4}
.w3-logo b{font-weight:800;letter-spacing:.48em;font-size:15px}
.w3-hk{height:40px;padding:0 14px;display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;letter-spacing:.1em;color:#c9d7dd;border-radius:10px;white-space:nowrap}
.w3-go{height:70px;border-radius:16px;font-size:18px!important;font-weight:800;letter-spacing:.2em;color:#041015!important;border:1px solid #7fe9f0;background:linear-gradient(180deg,#8ff0f6,#47dbe4 60%,#2fb9c3);box-shadow:0 10px 26px #47dbe444,inset 0 1px 0 #ffffffaa,inset 0 -3px 0 #0003}
.w3-go:disabled{opacity:.5}
.w3-link{background:none;border:0;color:#7fe9f0;font-weight:700;font-size:15px;text-decoration:underline;text-underline-offset:5px;padding:10px}
/* fader ORBITAL */
.w3-fd{display:flex;flex-direction:column;align-items:center;gap:9px;flex:none}
.w3-fd-l{font-size:11.5px;font-weight:800;letter-spacing:.05em;color:#9fb3bd;white-space:nowrap}
.w3-fd-b{position:relative;border-radius:14px;background:linear-gradient(180deg,#0d171d,#0a1318);border:1px solid #2a3d47;box-shadow:inset 0 2px 10px #0009,0 0 0 1px #00000066,0 8px 18px #0006;cursor:ns-resize;touch-action:none;outline:none}
.w3-fd-t{position:absolute;left:10px;right:10px;top:22px;bottom:22px;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.w3-fd-t div{display:flex;justify-content:space-between}.w3-fd-t i{width:7px;height:1px;background:#3a4d57}
.w3-fd-r,.w3-fd-f{position:absolute;left:50%;width:4px;margin-left:-2px;border-radius:2px;pointer-events:none}
.w3-fd-r{background:#24343c}.w3-fd-f{background:#47dbe4;box-shadow:0 0 8px #47dbe4cc}
.w3-fd-h{position:absolute;left:50%;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle,#123038 0%,#0c1a1f 65%);border:1px solid #2f5560;box-shadow:0 6px 14px #000b,0 0 18px #47dbe433;pointer-events:none}
.w3-fd-h .r{position:absolute;inset:7px;border-radius:50%;border:2px solid #47dbe4;box-shadow:0 0 10px #47dbe488,inset 0 0 8px #47dbe455;background:radial-gradient(circle,#0f2a31 0%,#0b1d22 70%)}
.w3-fd-h .c{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:radial-gradient(circle at 45% 40%,#fff 0%,#b9fbff 35%,#4fe3ec 70%);box-shadow:0 0 12px 3px #4fe3ecaa}
.w3-fd-v{font:600 12.5px 'JetBrains Mono',ui-monospace,monospace;color:#e6eef2;white-space:nowrap}
/* inicio */
.w3-ini{display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:26px;padding:8px 28px 28px;max-width:1440px;margin:0 auto}
.w3-greet{padding:24px 28px}
.w3-greet h1{font-family:'Cormorant Garamond',Georgia,serif;font-weight:400;font-size:50px;line-height:1.05;margin:6px 0 8px;color:#f2f8fa}
.w3-greet p{margin:0;color:#9fb3bd;font-size:17px}
.w3-ints{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:18px}
.w3-int{min-height:140px;padding:18px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;text-align:left;color:#7d929b}
.w3-int b{display:block;font-size:20px;font-weight:700;color:#e6eef2}.w3-int small{display:block;font-size:14px;color:#9fb3bd;margin-top:3px}
.w3-int.on{color:#7fe9f0}
.w3-side{display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:18px;padding:24px}
.w3-durs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.w3-dur{height:54px;font-weight:800;font-size:15px;color:#9fb3bd}
.w3-dur.on{color:#041015;background:linear-gradient(180deg,#7fe9f0,#47dbe4);border-color:#47dbe4;box-shadow:0 0 22px #47dbe466}
.w3-note{font-size:13.5px;color:#9fb3bd;line-height:1.45}
/* plato */
.w3-plato{position:relative;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 50% 42%,#1d2c33 0%,#111d22 45%,#0a1317 72%,#071014 100%);box-shadow:0 0 0 10px #22323a,0 0 0 11px #47dbe455,0 0 0 13px #0b1418,0 0 50px #47dbe422,0 30px 60px #000,inset 0 0 60px #000}
.w3-plato::before{content:"";position:absolute;inset:-7%;border-radius:50%;background:repeating-conic-gradient(from 0deg,#47dbe455 0deg .5deg,transparent .5deg 6deg);-webkit-mask:radial-gradient(circle,transparent 66%,#000 66.4%,#000 68.5%,transparent 69%);mask:radial-gradient(circle,transparent 66%,#000 66.4%,#000 68.5%,transparent 69%);pointer-events:none}
.w3-plato::after{content:"";position:absolute;inset:18%;border-radius:50%;border:1px solid #47dbe41c;box-shadow:0 0 0 calc(var(--pz,500px)*.11) #47dbe40a;pointer-events:none}
.w3-ser{position:absolute;left:50%;top:50%;width:24%;transform:translate(-50%,-50%);filter:drop-shadow(0 0 26px #47dbe488);pointer-events:none;transition:transform 4s ease-in-out}
.w3-fb{position:absolute;left:50%;transform:translateX(-50%);font-weight:800;font-size:11px;letter-spacing:.14em;color:#5f7782}
.w3-orb{position:absolute;width:var(--o);height:var(--o);border:0;background:none;padding:0;touch-action:none;cursor:grab;transform:translate(-50%,-50%) scale(var(--k,1));z-index:2}
.w3-orb .ph{position:absolute;inset:0;border-radius:50%;background:#0c161b center/cover no-repeat;border:2px solid #2a3d47;filter:grayscale(.85) brightness(.5);transition:filter .6s,border-color .6s}
.w3-orb.lit .ph{filter:none;border-color:var(--c)}
.w3-orb .gl{position:absolute;inset:-3px;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .6s;box-shadow:0 0 22px 6px var(--c),inset 0 0 12px var(--c)}
.w3-orb.lit .gl{opacity:.75;animation:w3pulse 2.6s ease-in-out infinite}
@keyframes w3pulse{0%,100%{opacity:.5}50%{opacity:.95}}
.w3-orb.sel::after{content:"";position:absolute;inset:-9px;border-radius:50%;border:1.5px solid var(--c);box-shadow:0 0 14px var(--c)}
.w3-orb em{position:absolute;top:calc(100% + 5px);left:50%;transform:translateX(-50%);font:normal 800 10px Manrope,system-ui,sans-serif;letter-spacing:.08em;white-space:nowrap;color:var(--c);text-shadow:0 1px 4px #000;max-width:130px;overflow:hidden;text-overflow:ellipsis}
.w3-orb:not(.lit) em{color:#5f7782}
/* sesión */
.w3-ses{display:grid;grid-template-columns:minmax(220px,340px) minmax(0,1fr) minmax(300px,370px);gap:16px;padding:0 20px;height:calc(100vh - 64px - 96px);min-height:560px}
.w3-chs{padding:16px 12px;display:flex;gap:10px;overflow-x:auto;overflow-y:hidden;align-items:flex-start}
.w3-strip{display:flex;flex-direction:column;align-items:center;gap:9px;flex:none}
.w3-plate{width:62px;min-height:38px;border-radius:10px;font-size:8px;font-weight:800;letter-spacing:.02em;word-break:break-word;hyphens:auto;background:#0c161b;border:1px solid #2a3d47;padding:3px;line-height:1.1;overflow:hidden}
.w3-circ{position:relative;display:flex;align-items:center;justify-content:center;min-height:0}
.w3-right{padding:16px;display:flex;flex-direction:column;gap:12px;overflow:auto}
.w3-moves{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.w3-mv{height:68px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:5px;color:#4f6670}
.w3-mv span{font-size:9.5px;font-weight:800;letter-spacing:.04em;color:#7d929b;text-align:center}
.w3-mv.on{color:var(--c,#47dbe4);border-color:var(--c,#47dbe4)}.w3-mv.on span{color:#e6eef2}
.w3-knobs{display:flex;justify-content:space-between;gap:6px}
.w3-adds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.w3-add{height:46px;font-size:11.5px;font-weight:800;letter-spacing:.08em;color:#c9d7dd;display:flex;align-items:center;justify-content:center;gap:8px}
.w3-foot{height:96px;display:flex;align-items:center;gap:16px;padding:0 24px}
.w3-play{width:70px;height:70px;border-radius:50%;display:flex;align-items:center;justify-content:center;border-color:#47dbe488;flex:none}
.w3-tbar{flex:1;height:62px;padding:0 20px;display:flex;align-items:center;gap:16px}
.w3-prog{flex:1;height:6px;border-radius:3px;background:#1f2e36;overflow:hidden}.w3-prog i{display:block;height:100%;background:#47dbe4;box-shadow:0 0 8px #47dbe4;width:0}
.w3-status{font:600 11px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;color:#7fe9f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:320px}
/* cajón */
.w3-drw{position:fixed;inset:0;z-index:2147480001;background:#03080acc;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px}
.w3-drw[hidden]{display:none}
.w3-card{width:min(1100px,100%);max-height:calc(100vh - 32px);display:flex;flex-direction:column;gap:14px;padding:20px}
.w3-tabs{display:flex;gap:8px;overflow-x:auto;overflow-y:hidden;padding:2px 2px 8px;flex:none;min-height:50px}
.w3-tab{height:38px;padding:0 14px;font-size:12px;font-weight:800;letter-spacing:.06em;color:#9fb3bd;white-space:nowrap;flex:none}
.w3-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;overflow:auto;padding:2px}
.w3-it{display:flex;flex-direction:column;gap:8px;padding:10px;text-align:left}
.w3-it .ph{aspect-ratio:1;border-radius:12px;background:#0c161b center/cover no-repeat;border:1px solid #2a3d47}
.w3-it b{font-size:13.5px;font-weight:700;color:#e6eef2;line-height:1.25}
.w3-it.on .ph{border-color:#47dbe4;box-shadow:0 0 18px #47dbe455}
.w3-pill{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147480002;height:42px;padding:0 18px;border-radius:21px;font:800 12px Manrope,system-ui,sans-serif;letter-spacing:.12em;color:#041015;border:1px solid #7fe9f0;background:linear-gradient(180deg,#8ff0f6,#47dbe4);box-shadow:0 6px 20px #47dbe466;cursor:pointer}
.w3-busy{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#060b0ecc;z-index:5;border-radius:50%;text-align:center;padding:20%}
@media (max-width:899px){
  .w3-hdr{height:58px;padding:0 12px;position:sticky;top:0;z-index:10;background:#0b151af5;border-bottom:1px solid #22343d}
  .w3-logo b{font-size:13px;letter-spacing:.36em}
  .w3-hide-m{display:none!important}
  .w3-ini{display:flex;flex-direction:column;gap:14px;padding:12px 14px 120px}
  .w3-greet{padding:16px}.w3-greet h1{font-size:34px}.w3-greet p{font-size:15px}
  .w3-ints{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .w3-int{min-height:112px;padding:14px}.w3-int b{font-size:17px}.w3-int small{font-size:12.5px}
  .w3-side{padding:16px}
  .w3-side .w3-go{position:fixed;left:14px;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:12}
  .w3-ses{display:flex;flex-direction:column;height:auto;gap:12px;padding:10px 10px 120px}
  .w3-circ{order:1;padding:30px 0}
  .w3-right{order:2;overflow:visible}
  .w3-chs{order:3}
  .w3-foot{position:fixed;left:0;right:0;bottom:0;height:auto;padding:10px 10px calc(10px + env(safe-area-inset-bottom));gap:10px;background:#0b151af2;border-top:1px solid #22343d;z-index:12}
  .w3-play{width:56px;height:56px}.w3-tbar{height:56px;padding:0 12px;gap:10px}
  .w3-status{display:none}
  .w3-grid{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}
}
@media (prefers-reduced-motion:reduce){#w30 *{animation:none!important;transition:none!important}}
`;

  /* ---------- datos ---------- */
  const IC={
    calma:"M3 18c4-5 6-5 9 0s5 5 9 0 5-5 9 0",dormir:"M21 6a10 10 0 1 0 7 15A8 8 0 0 1 21 6z",
    foco:"M17 17m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0M17 17m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0",
    cuerpo:"M6 28C10 15 19 8 28 6c-1 9-8 18-22 22zM6 28l11-11",mente:"M17 17m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M17 17m-11 0a11 11 0 1 0 22 0a11 11 0 1 0-22 0",
    viajar:"M4 24c5-9 9-14 13-14s8 5 13 14M10 24c2-4 4-6 7-6s5 2 7 6M17 4v4",mano:"M8 26V12a2 2 0 0 1 4 0v7M12 11V8a2 2 0 0 1 4 0v10M16 9a2 2 0 0 1 4 0v9M20 12a2 2 0 0 1 4 0v8c0 5-3 8-8 8h-1c-3 0-5-1-7-4"};
  const INT=[
    {id:"calma",t:"Calma",d:"Cuencos y agua para bajar el ritmo",prod:"healing",canciones:["High Valley Stream","Canopy Silence","Stream Resonance","Limestone Stream"]},
    {id:"dormir",t:"Dormir",d:"Lento y suave, se apaga solo al final",prod:"healing",dur:30,canciones:["Nighttime Waves","Garden Pond Nocturne","Winter Pines and Ice Creek"]},
    {id:"foco",t:"Concentrarme",d:"Un fondo sereno que no distrae",prod:"healing",canciones:["Wind Through Dry Grass","Forest Rain","Limestone Stream"]},
    {id:"cuerpo",t:"Soltar el cuerpo",d:"Baño de frecuencias graves y lentas",prod:"frequency",hz:[85,174]},
    {id:"mente",t:"Despejar la mente",d:"Frecuencias claras y livianas",prod:"frequency",hz:[396,528]},
    {id:"viajar",t:"Viajar",d:"Música que gira alrededor de tu cabeza",prod:"live",cats:["viajes","meditar","mistica","chakras","orbital"]}];
  const DURS=[10,20,30,45];
  const PRODN={healing:"Sound Healing",frequency:"Baño de frecuencias",live:"Orbital Live 8D"};
  const MOVES=[ // [id, nombre, índice en PLAY_DESK.motions o -1 = quieto, trazo]
    ["quieto","Quieto",-1,"M20 15a3 3 0 1 0 6 0a3 3 0 1 0-6 0M23 5v3M23 22v3M8 15h3M35 15h3"],
    ["halo","Halo lento",0,"M5 15c0-6 8-10 18-10s18 4 18 10-8 10-18 10S5 21 5 15z"],
    ["respira","Respira",1,"M9 15c0-4 6-7 14-7s14 3 14 7-6 7-14 7S9 19 9 15zM3 15h3M40 15h3"],
    ["pendulo","Péndulo",2,"M23 3v8M8 22c4 5 26 5 30 0M23 11l-9 11M23 11l9 11"],
    ["inclinada","Órbita alta",3,"M4 20c4-8 13-13 23-13s14 3 14 6-10 9-19 10S4 25 4 20z"],
    ["ocho","Ocho",5,"M23 15c-4-6-14-9-16-4s4 9 16 4c4 6 14 9 16 4s-4-9-16-4z"],
    ["helice","Espiral que sube",8,"M23 27c-10 0-16-3-16-6s7-5 16-5 14-2 14-5-6-5-14-5"],
    ["cenital","Pasa por arriba",10,"M5 24c4-14 32-14 36 0M23 6v3"]];
  const STEM_FOTO=[[/voz|vocal|coro|choir/i,"choir"],[/bater|drum/i,"drum"],[/percus/i,"tabla"],[/bajo|bass/i,"guitar"],[/guitar/i,"guitar"],[/teclad|piano|key/i,"piano"],
    [/cuerda|string/i,"kantele"],[/sinte|synth|pad/i,"pad"],[/metal|brass/i,"shofar"],[/viento|wind|flaut/i,"flute"],[/cuenco|bowl/i,"bronze"],[/gong/i,"gong"],[/campan|bell/i,"bell"],[/agua|lluvia|rain/i,"rain"],[/mar|ocean|ola/i,"ocean"]];
  const COLS=["#47dbe4","#5aa8ff","#a98bff","#f5c86a","#5ef0b4","#ff8f7a","#7fe9f0","#c59bff","#9ad46b","#ffb36b"];

  /* ---------- estado ---------- */
  let root=null,view="inicio",intent=LS.get("w30_int","calma"),dur=+LS.get("w30_dur","20")||20,prod=null,sel=null,left=0,paused=false,timer=null,token=0,quiet=0,lastSong="",busy="";
  let faders=new Map(),frameId=0,listSig="",pro=false,pill=null;
  const curProd=()=>document.body.dataset.orbitalProduct||"";
  const playVisible=()=>{const p=q("#play");return !!(p&&!p.hidden)};
  const say=t=>{const l=q("#w30live");if(l){l.textContent="";setTimeout(()=>{l.textContent=t},50)}};

  /* ---------- fader ORBITAL ---------- */
  function Fader({label="",value=.5,h=150,w=72,fmt=v=>Math.round(v*100)+" %",onInput,onEnd}){
    const th=Math.min(58,w-12),pad=th/2-2,el=h_("div",{class:"w3-fd",style:"width:"+w+"px"});
    if(label)el.append(h_("span",{class:"w3-fd-l"},label));
    const box=h_("div",{class:"w3-fd-b",role:"slider",tabindex:"0","aria-label":label||"Volumen","aria-valuemin":"0","aria-valuemax":"100",style:"width:"+w+"px;height:"+h+"px"});
    const ticks=h_("div",{class:"w3-fd-t"});for(let i=0;i<7;i++)ticks.append(h_("div",{},h_("i"),h_("i")));
    const rail=h_("span",{class:"w3-fd-r",style:"top:"+pad+"px;height:"+(h-2*pad)+"px"}),fill=h_("span",{class:"w3-fd-f"}),thumb=h_("span",{class:"w3-fd-h",style:"width:"+th+"px;height:"+th+"px"},h_("span",{class:"r"}),h_("span",{class:"c"}));
    box.append(ticks,rail,fill,thumb);const txt=h_("span",{class:"w3-fd-v"});el.append(box,txt);
    let v=clamp(value,0,1),drag=false;
    const draw=()=>{const y=pad+(1-v)*(h-2*pad);thumb.style.top=y+"px";fill.style.top=(y+th/2-2)+"px";fill.style.height=Math.max(0,Math.min(16,h-pad-y-(th/2-6)))+"px";const t=fmt(v);txt.textContent=t;box.setAttribute("aria-valuenow",Math.round(v*100));box.setAttribute("aria-valuetext",t)};
    const from=e=>{const r=box.getBoundingClientRect(),k=r.height/h;v=clamp(1-(e.clientY-r.top-pad*k)/(r.height-2*pad*k),0,1);draw();onInput&&onInput(v)};
    box.addEventListener("pointerdown",e=>{box.setPointerCapture(e.pointerId);drag=true;from(e)});
    box.addEventListener("pointermove",e=>{if(drag)from(e)});
    const end=()=>{if(drag){drag=false;onEnd&&onEnd(v)}};box.addEventListener("pointerup",end);box.addEventListener("pointercancel",end);
    box.addEventListener("keydown",e=>{const s=e.key==="ArrowUp"?.02:e.key==="ArrowDown"?-.02:0;if(s){e.preventDefault();v=clamp(v+s,0,1);draw();onInput&&onInput(v);onEnd&&onEnd(v)}});
    draw();
    return {el,set(x){if(!drag){v=clamp(x,0,1);draw()}},get dragging(){return drag}};
  }
  const h_=h;

  /* ---------- fuentes reales (lo que suena en el motor) ---------- */
  const floorDesk=10**(-60/40);
  const deskPos=db=>db<=-60?0:clamp((10**(db/40)-floorDesk)/(1-floorDesk),0,1);
  const deskDb=u=>u<=0.001?-60:40*Math.log10(floorDesk+(1-floorDesk)*u);
  function fotoStem(label,inst){for(const [re,f] of STEM_FOTO)if(re.test(label||""))return "visuales/instrumentos/"+f+".jpg";try{return SOUND_LIBRARY.photoFor(inst)||""}catch(e){return ""}}
  function fotoDesk(s){
    try{const p=SOUND_LIBRARY.photoFor(s.inst);if(p)return p}catch(e){}
    if(s.kind==="tone"||/hz|frecuen/i.test(s.label||""))return "visuales/instrumentos/fork.jpg";
    return fotoStem(s.label,s.inst)||"visuales/instrumentos/bronze.jpg";
  }
  const limpio=t=>String(t||"Sonido").replace(/\s*·\s*toma\s*\d+/i,"").replace(/^review_inst_\d+$/,"Sonido");
  function fuentes(){
    const L=[];
    try{if(typeof SH_SONGS!=="undefined"&&(SH_SONGS.tracks||[]).length&&curProd()==="healing")
      SH_SONGS.circleSources().forEach((c,i)=>L.push({key:"sh:"+c.id,tipo:"stem",ref:c.s,id:c.id,label:c.label||c.s.label,color:c.col||COLS[i%COLS.length],P:c.P||[0,0,1.5],photo:fotoStem(c.label||c.s.label,c.s.inst)}))}catch(e){}
    try{(ORB.S.sources||[]).filter(s=>s.deckChannel>=3).sort((a,b)=>a.deckChannel-b.deckChannel).forEach((s,i)=>L.push({key:"d:"+s.id,tipo:"desk",ref:s,id:s.id,label:limpio(s.label||s.inst),color:COLS[(i+3)%COLS.length],
      P:s._P||[s.path?.az0||0,s.path?.el||0,s.dist||1.3],photo:fotoDesk(s)}))}catch(e){}
    return L;
  }
  const volOf=f=>f.tipo==="stem"?(f.ref.mute?0:clamp((f.ref.vol_db+36)/36,0,1)):deskPos(f.ref.vol_db);
  function setVol(f,v){
    if(f.tipo==="stem"){
      const db=Math.round(-36+36*v),inp=qa('#play input[type=range]').find(i=>i.getAttribute("aria-label")==="Nivel de "+f.ref.label);
      if(inp){inp.value=String(db);inp.dispatchEvent(new Event("input",{bubbles:true}))}else f.ref.vol_db=db;
    }else{f.ref.vol_db=deskDb(v);try{ORB.applyMix()}catch(e){}}
  }
  const fmtDb=(f,v)=>{if(v<.01)return "−∞";const db=f.tipo==="stem"?-36+36*v:deskDb(v);return (db>-.5?"0":Math.round(db))+" dB"};
  const lit=f=>volOf(f)>.02&&sonando()&&!paused;

  /* ---------- motor: abrir producto y cargar ---------- */
  async function abrirProducto(p){
    if(curProd()===p&&playVisible())return true;
    if(playVisible()){q("#pClose")?.click();await wait(500)}
    try{const o=ORB_APPS&&ORB_APPS.open;if(o){(p==="frequency"?o.bano:p==="healing"?o.healing:o.live)()}}catch(e){}
    if(!(await until(()=>playVisible()&&curProd()===p,8000)))return false;
    await wait(300);return true;
  }
  async function cargarHealing(c,my,valor){
    const sel=q('#play select[aria-label="Canciones guardadas de Sound Healing"]')||q('select[aria-label="Canciones guardadas de Sound Healing"]');
    if(!sel)return false;
    await until(()=>sel.querySelectorAll("option[value]:not([value=''])").length>0,8000);
    const opts=[...sel.options].filter(o=>o.value);if(!opts.length)return false;
    let o=valor?opts.find(x=>x.value===valor):null;
    if(!o){const buenas=opts.filter(x=>(c.canciones||[]).some(n=>x.textContent.trim()===n));const otras=buenas.filter(x=>x.value!==lastSong);const L=otras.length?otras:buenas.length?buenas:opts;o=L[Math.floor(Math.random()*L.length)]}
    lastSong=o.value;const antes=SH_SONGS.tracks;
    sel.value=o.value;sel.dispatchEvent(new Event("change",{bubbles:true}));
    const ok=await until(()=>my!==token||SH_SONGS.tracks!==antes&&(SH_SONGS.tracks||[]).length>0,45000,400);
    if(my!==token||!ok||!(SH_SONGS.tracks||[]).length)return false;
    const auto=[...(sel.closest(".sh-songs")||document).querySelectorAll("button")].find(b=>b.textContent.trim()==="Auto");
    if(auto&&auto.getAttribute("aria-pressed")!=="true")auto.click();
    await SH_SONGS.begin();
    return await until(()=>my!==token||SH_SONGS.playing,12000);
  }
  function cargarFrecuencias(hzList){
    const hz=q("#pFreqHz"),wave=q("#pFreqWave"),chan=q("#pFreqChannel"),load=q("#pFreqLoad");
    if(!hz||!load)return false;
    hzList.forEach((v,i)=>{hz.value=String(v);hz.dispatchEvent(new Event("input",{bubbles:true}));if(wave)wave.value="sine";
      if(chan){const libre=[...chan.options].find(o=>!(ORB.S.sources||[]).some(s=>String(s.deckChannel)===o.value));if(libre)chan.value=libre.value;else if(chan.options[i])chan.value=chan.options[i].value}
      load.disabled=false;load.click()});
    try{if(typeof PLAY_IAH!=="undefined"&&!PLAY_IAH.on)PLAY_IAH.start()}catch(e){}
    transporte(true);return true;
  }
  async function cargarMusica(c,my,id){
    const sel=q("#pDeskSong");if(!sel)return false;
    if(!id){const tracks=SOUND_LIBRARY.musicTracks().filter(t=>!c||(c.cats||[]).includes(t.cat));
      const ids=tracks.map(t=>t.id).filter(x=>[...sel.options].some(o=>o.value===x));if(!ids.length)return false;
      const otras=ids.filter(x=>x!==lastSong),L=otras.length?otras:ids;id=L[Math.floor(Math.random()*L.length)]}
    lastSong=id;
    const pb=q("#pDeskSongPlay");if(pb?.classList.contains("on"))pb.click();await wait(250);
    sel.value=id;sel.dispatchEvent(new Event("change",{bubbles:true}));await wait(200);
    try{if(typeof PLAY_IAH!=="undefined"&&!PLAY_IAH.on)PLAY_IAH.start()}catch(e){}
    if(!q("#pDeskSongPlay")?.classList.contains("on"))q("#pDeskSongPlay")?.click();
    transporte(true);
    return await until(()=>my!==token||q("#pDeskSongPlay")?.classList.contains("on"),30000,300);
  }
  function deskPlaying(){try{return !!(ORB.M&&ORB.M.ctx&&(typeof APP!=="undefined"&&(APP.playing||APP.on||APP.state==="play")))}catch(e){return false}}
  function transporte(on){
    const pb=q("#pPlayB"),sb=q("#pStopB");
    if(on){if(pb&&!/\bon\b|playing/.test(pb.className))pb.click()}else sb?.click();
  }
  const sonando=()=>{try{if(curProd()==="healing"&&(SH_SONGS.tracks||[]).length)return SH_SONGS.playing;
    if(q("#pDeskSongPlay")?.classList.contains("on"))return true;return (ORB.S.sources||[]).length>0&&!!(q("#pPlayB")&&/\bon\b|playing/.test(q("#pPlayB").className)||ORB.pos()>0.05&&!paused)}catch(e){return false}};

  /* ---------- flujo ---------- */
  async function comenzar(custom){
    const c=INT.find(x=>x.id===intent)||INT[0];LS.set("w30_int",intent);LS.set("w30_dur",String(dur));
    const my=++token;paused=false;left=dur*60;quiet=0;sel=null;
    prod=custom?"live":c.prod;view="sesion";busy="Preparando tu sesión…";render();
    const okp=await abrirProducto(prod);
    if(my!==token)return;
    if(!okp){busy="";aviso("No se pudo abrir "+PRODN[prod]+". Intenta otra vez.");return}
    limpiarMesa();
    let ok=true;
    if(!custom){try{ok=prod==="healing"?await cargarHealing(c,my):prod==="frequency"?cargarFrecuencias(c.hz):await cargarMusica(c,my)}catch(e){console.warn("W30",e);ok=false}}
    if(my!==token)return;
    busy="";
    if(!ok){aviso("No se pudo cargar el sonido. Revisa la conexión e intenta otra vez.");render();return}
    if(custom){render();abrirCajon("sonido");}
    clearInterval(timer);timer=setInterval(tick,1000);
    // entrada suave: el motor sube con su propio fundido; aquí solo se asegura el volumen general
    try{const M=ORB.M,ct=M.ctx||ORB.ac();M.out.gain.cancelScheduledValues(ct.currentTime);M.out.gain.setTargetAtTime(1,ct.currentTime,.4)}catch(e){}
    render();say("Empezó tu sesión.");
  }
  function limpiarMesa(){
    try{for(const s of [...(ORB.S.sources||[])])if(s.deckChannel>=3)PLAY_DESK.deleteTrack(s.deckChannel)}catch(e){}
  }
  async function tick(){
    if(view!=="sesion"||paused||busy)return;
    if(dur){left=Math.max(0,left-1);if(!left){terminar(false);return}}
    if(!sonando()){quiet++;if(quiet===4&&prod!=="frequency"&&!pro){const c=INT.find(x=>x.id===intent);if(c&&c.prod===prod){const my=++token;busy="Siguiente…";render();const ok=prod==="healing"?await cargarHealing(c,my):await cargarMusica(c,my);busy="";render();if(!ok)aviso("Terminó el sonido.")}quiet=0}}else quiet=0;
  }
  function pausa(){
    paused=!paused;
    try{
      if(curProd()==="healing"&&(SH_SONGS.tracks||[]).length){if(paused)SH_SONGS.pause();else void SH_SONGS.begin()}
      const M=ORB.M,c=M.ctx||ORB.ac(),t=c.currentTime;M.out.gain.cancelScheduledValues(t);M.out.gain.setTargetAtTime(paused?0:1,t,.15);
    }catch(e){console.warn("W30 pausa",e)}
    render();say(paused?"En pausa.":"Sigue la sesión.");
  }
  async function parar(){
    token++;clearInterval(timer);timer=null;
    try{const M=ORB.M,c=M.ctx||ORB.ac();M.out.gain.cancelScheduledValues(c.currentTime);M.out.gain.setTargetAtTime(0,c.currentTime,.8)}catch(e){}
    await wait(2600);
    try{if(typeof PLAY_IAH!=="undefined"&&PLAY_IAH.on)PLAY_IAH.stop()}catch(e){}
    try{if((SH_SONGS.tracks||[]).length&&SH_SONGS.playing)SH_SONGS.pause()}catch(e){}
    if(q("#pDeskSongPlay")?.classList.contains("on"))q("#pDeskSongPlay").click();
    q("#pStopB")?.click();
    try{const M=ORB.M,c=M.ctx||ORB.ac();M.out.gain.setTargetAtTime(1,c.currentTime+.3,.1)}catch(e){}
    paused=false;
  }
  async function terminar(manual){view="fin";render();await parar();say(manual?"Sesión terminada.":"Terminó tu sesión.")}
  async function inicio(){view="inicio";render();await parar();if(playVisible())q("#pClose")?.click()}
  function aviso(t){const n=q("#w30aviso");if(n){n.textContent=t;n.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(()=>{n.hidden=true},5000)}say(t)}

  /* ---------- IAH ---------- */
  function iahOn(){try{if(curProd()==="healing"&&(SH_SONGS.tracks||[]).length){const b=[...(q(".sh-songs")||document).querySelectorAll("button")].find(x=>x.textContent.trim()==="Auto");return b?b.getAttribute("aria-pressed")==="true":true}return !!PLAY_IAH.on}catch(e){return false}}
  function iahToggle(){
    try{
      if(curProd()==="healing"&&(SH_SONGS.tracks||[]).length){const want=iahOn()?"Manual":"Auto";const b=[...(q(".sh-songs")||document).querySelectorAll("button")].find(x=>x.textContent.trim()===want);if(b)b.click();else SH_SONGS.setMotion(want==="Auto"?"auto":"manual")}
      else if(PLAY_IAH.on)PLAY_IAH.stop();else PLAY_IAH.start();
    }catch(e){console.warn("W30 IAH",e)}
    setTimeout(render,120);
  }
  function aManual(){if(curProd()==="healing"&&iahOn()){const b=[...(q(".sh-songs")||document).querySelectorAll("button")].find(x=>x.textContent.trim()==="Manual");if(b)b.click();else try{SH_SONGS.setMotion("manual")}catch(e){}}}

  /* ---------- movimientos ---------- */
  function moverDesk(f,id){
    const s=f.ref,m=MOVES.find(x=>x[0]===id);if(!m)return;
    s._w30m=id;
    if(m[2]<0){const P=s._P||[s.path?.az0||0,s.path?.el||0,s.dist||1.3];
      Object.assign(s,{path:{type:"still",az0:P[0],el:clamp(s._w30alt??P[1],-40,70),swing:0,dir:1},live:null,_P:null,_dirty:true});try{s._mo=ORB.mkMotion?ORB.mkMotion(s):s._mo}catch(e){}}
    else{PLAY_DESK.applyMotion(s,m[2]);const off=s._w30alt||0;if(off&&s.path&&s.path.pts){s.path.pts.forEach(p=>{p[2]=clamp(p[2]+off,-45,80)});try{s._mo=ORB.mkMotion(s)}catch(e){}s._dirty=true}}
    try{PLAY_DESK.save()}catch(e){}
  }
  function colocar(f,az,dist,el){
    dist=clamp(dist,.4,3);
    if(f.tipo==="stem"){aManual();try{SH_SONGS.moveInCircle(f.id,[az,el??(f.P?.[1]||0),dist])}catch(e){}}
    else{const s=f.ref;s.dist=dist;Object.assign(s,{path:{type:"still",az0:az,el:clamp(el??s._w30alt??0,-40,70),swing:0,dir:1},live:null,_P:null,_dirty:true});s._w30m="quieto";try{s._mo=ORB.mkMotion(s)}catch(e){}try{PLAY_DESK.save()}catch(e){}}
  }

  /* ---------- cajones: + sonido, música, fondo, canción, frecuencias ---------- */
  let drawer=null,drawerKind="",drawerTab="",drawerPick="";
  function abrirCajon(kind){drawerKind=kind;drawerPick="";drawerTab="";pintarCajon();drawer.hidden=false}
  function cerrarCajon(){if(drawer)drawer.hidden=true;try{SOUND_LIBRARY.stopPreview()}catch(e){}}
  function freeChannel(){for(let i=3;i<=(ORB.DECK_CHANNELS||18);i++)if(!(ORB.S.sources||[]).some(s=>s.deckChannel===i))return i;return 0}
  async function agregarSonido(id,famId){
    const ch=freeChannel();if(!ch){aviso("El círculo está lleno. Quita un sonido primero.");return}
    const fam=q("#pDeskFamily"),snd=q("#pDeskSound"),chan=q("#pDeskChannel"),load=q("#pDeskLoad");
    if(!fam||!snd||!chan||!load){aviso("No encontré la Mesa de sonidos.");return}
    try{SOUND_LIBRARY.stopPreview()}catch(e){}
    if(famId&&[...fam.options].some(o=>o.value===famId)){fam.value=famId;fam.dispatchEvent(new Event("change",{bubbles:true}));await wait(120)}
    if(![...snd.options].some(o=>o.value===id)){aviso("Ese sonido no está disponible aquí.");return}
    snd.value=id;chan.value=String(ch);chan.dispatchEvent(new Event("change",{bubbles:true}));load.click();await wait(250);
    const s=(ORB.S.sources||[]).find(x=>x.deckChannel===ch);
    if(!s){aviso("No se pudo cargar el sonido.");return}
    s.vol_db=-14;try{ORB.applyMix()}catch(e){}
    moverDesk({ref:s},"halo");
    if(!paused)transporte(true);
    sel="d:"+s.id;cerrarCajon();render();say("Sonido agregado al círculo.");
  }
  function pintarCajon(){
    if(!drawer){drawer=h("div",{class:"w3-drw",hidden:true,role:"dialog","aria-modal":"true",onclick:e=>{if(e.target===drawer)cerrarCajon()}});root.append(drawer)}
    const card=h("div",{class:"w3-panel w3-card"});
    const titulo={sonido:"Agregar un sonido al círculo",musica:"Elegir música",fondo:"Elegir fondo",cancion:"Elegir canción de Sound Healing",frecuencia:"Agregar una frecuencia"}[drawerKind];
    card.append(h("div",{style:"display:flex;justify-content:space-between;align-items:center;gap:10px"},h("span",{class:"w3-serif",style:"font-size:28px;color:#f2f8fa"},titulo),h("button",{type:"button",class:"w3-k w3-hk",onclick:cerrarCajon},"CERRAR")));
    const grid=h("div",{class:"w3-grid"});
    const item=(id,title,photo,onPick,on)=>h("button",{type:"button",class:"w3-k w3-it"+(on?" on":""),onclick:onPick},h("span",{class:"ph",style:photo?"background-image:url('"+photo+"')":""}),h("b",{},title));
    let accion=null;
    if(drawerKind==="sonido"){
      let groups=[];try{groups=SOUND_LIBRARY.sourceGroups({library:true}).filter(g=>g.sources.length&&g.category!=="fondos")}catch(e){}
      const cats=[...new Set(groups.map(g=>g.categoryName))];
      if(!drawerTab)drawerTab=groups[0]?.id||"";
      const tabs=h("div",{class:"w3-tabs"},groups.map(g=>h("button",{type:"button",class:"w3-k w3-tab"+(g.id===drawerTab?" on":""),onclick:()=>{drawerTab=g.id;drawerPick="";pintarCajon()}},g.familyName)));
      card.append(h("p",{class:"w3-note",style:"margin:0"},"Toca una foto para escucharla. Si te gusta, toca ",h("b",{},"AGREGAR AL CÍRCULO"),". "+cats.join(" · ")),tabs);
      const g=groups.find(x=>x.id===drawerTab);
      (g?g.sources:[]).forEach(s=>grid.append(item(s.id,limpio(s.title),(()=>{try{return SOUND_LIBRARY.photoFor(s.id)}catch(e){return ""}})(),()=>{drawerPick=s.id;try{SOUND_LIBRARY.previewSample(s.id)}catch(e){}pintarCajon()},drawerPick===s.id)));
      accion=h("button",{type:"button",class:"w3-go",disabled:!drawerPick,onclick:()=>agregarSonido(drawerPick,drawerTab)},"AGREGAR AL CÍRCULO");
    }else if(drawerKind==="musica"){
      let L=[];try{L=SOUND_LIBRARY.musicTracks()}catch(e){}
      const sonando=q("#pDeskSongPlay")?.classList.contains("on")?q("#pDeskSong")?.value:"";
      L.forEach(t=>grid.append(item(t.id,t.t||t.id,t.photo||"",async()=>{cerrarCajon();const my=++token;busy="Cargando música…";render();const ok=await cargarMusica(null,my,t.id);busy="";render();if(!ok)aviso("No se pudo cargar la música.")},sonando===t.id)));
      if(sonando)accion=h("button",{type:"button",class:"w3-k w3-hk",style:"height:52px;justify-content:center",onclick:()=>{q("#pDeskSongPlay")?.click();cerrarCajon();setTimeout(render,200)}},"QUITAR LA MÚSICA");
    }else if(drawerKind==="fondo"){
      let G=[];try{G=SOUND_LIBRARY.backgroundGroups()}catch(e){}
      if(!drawerTab)drawerTab=G[0]?.name||"";
      card.append(h("div",{class:"w3-tabs"},G.map(g=>h("button",{type:"button",class:"w3-k w3-tab"+(g.name===drawerTab?" on":""),onclick:()=>{drawerTab=g.name;pintarCajon()}},g.name))));
      const bg=q("#pBackground"),onId=q("#pBackgroundPlay")?.classList.contains("on")?bg?.value:"";
      (G.find(g=>g.name===drawerTab)?.tracks||[]).forEach(t=>grid.append(item(t.id,t.title,t.photo,async()=>{
        if(!bg)return;if(q("#pBackgroundPlay")?.classList.contains("on"))q("#pBackgroundPlay").click();await wait(200);
        bg.value=t.id;bg.dispatchEvent(new Event("change",{bubbles:true}));await wait(150);if(!q("#pBackgroundPlay")?.classList.contains("on"))q("#pBackgroundPlay")?.click();
        if(!sonando()&&!paused)transporte(true);cerrarCajon();setTimeout(render,200);say("Fondo: "+t.title)},onId===t.id)));
      if(onId)accion=h("button",{type:"button",class:"w3-k w3-hk",style:"height:52px;justify-content:center",onclick:()=>{q("#pBackgroundPlay")?.click();cerrarCajon();setTimeout(render,200)}},"QUITAR EL FONDO");
    }else if(drawerKind==="cancion"){
      const s=q('select[aria-label="Canciones guardadas de Sound Healing"]');
      [...(s?.options||[])].filter(o=>o.value).forEach(o=>grid.append(item(o.value,o.textContent.trim(),fotoStem(o.textContent,""),async()=>{cerrarCajon();const my=++token;busy="Cargando canción…";render();const ok=await cargarHealing({},my,o.value);busy="";render();if(!ok)aviso("No se pudo cargar la canción.")},o.value===s.value)));
    }else if(drawerKind==="frecuencia"){
      const P=[[174,"Tradición wellness"],[285,"Tradición wellness"],[396,"Solfeggio"],[417,"Solfeggio"],[432,"Afinación alternativa"],[528,"Solfeggio"],[639,"Solfeggio"],[741,"Solfeggio"],[852,"Solfeggio"],[963,"Solfeggio"],[85,"Grave, cuerpo"],[136.1,"Om"]];
      card.append(h("p",{class:"w3-note",style:"margin:0"},"Las frecuencias son una tradición de bienestar, no un tratamiento médico. Empieza con el volumen bajo."));
      P.forEach(([hz,t])=>grid.append(h("button",{type:"button",class:"w3-k w3-it",onclick:()=>{cargarFrecuencias([hz]);cerrarCajon();setTimeout(render,300);say(hz+" hercios agregados.")}},h("span",{class:"w3-mono",style:"font-size:30px;color:#7fe9f0;text-shadow:0 0 10px #47dbe4"},String(hz).replace(".",",")),h("b",{},"Hz · "+t))));
    }
    card.append(grid);if(accion)card.append(accion);
    drawer.replaceChildren(card);
  }

  /* ---------- pantallas ---------- */
  const hdr=(extra)=>h("header",{class:"w3-hdr"},h("div",{class:"w3-logo"},h("i"),h("b",{},"ORBITAL"),h("span",{class:"w3-lbl w3-hide-m",style:"color:#5f7782"},view==="inicio"?"WELLNESS":(PRODN[prod]||"WELLNESS").toUpperCase())),h("div",{style:"display:flex;gap:8px;align-items:center"},extra));
  function render(){
    if(!root)return;
    const keep=drawer;
    const scr=view==="inicio"?pInicio():view==="fin"?pFin():pSesion();
    root.replaceChildren(h("div",{class:"w3-ch"},scr),h("div",{id:"w30live",class:"w3-sr","aria-live":"polite",style:"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"}),
      h("div",{id:"w30aviso",hidden:true,class:"w3-panel",style:"position:fixed;left:50%;top:76px;transform:translateX(-50%);padding:12px 16px;z-index:9;border-color:#47dbe4;max-width:90vw"}));
    if(keep){root.append(keep)}
    listSig="";
  }
  function pInicio(){
    const hora=new Date().getHours();
    const ints=h("div",{class:"w3-ints",role:"radiogroup","aria-label":"¿Cómo quieres sentirte?"},INT.map(c=>h("button",{type:"button",role:"radio","aria-checked":String(intent===c.id),class:"w3-k w3-int"+(intent===c.id?" on":""),onclick:()=>{intent=c.id;if(c.dur)dur=c.dur;render()}},svg(IC[c.id],36),h("span",{},h("b",{},c.t),h("small",{},c.d)))));
    const durs=h("div",{class:"w3-durs",role:"radiogroup","aria-label":"Duración"},DURS.map(d=>h("button",{type:"button",role:"radio","aria-checked":String(dur===d),class:"w3-k w3-dur"+(dur===d?" on":""),onclick:()=>{dur=d;render()}},d+" MIN")));
    const c=INT.find(x=>x.id===intent);
    return h("div",{},hdr(h("span",{class:"w3-note w3-hide-m",style:"display:flex;align-items:center;gap:8px"},svg("M6 21v-4a11 11 0 0 1 22 0v4M5 20h4v8H5zM25 20h4v8h-4z",20),"Usa audífonos")),
      h("div",{class:"w3-ini"},
        h("div",{},h("div",{class:"w3-oled w3-greet"},h("span",{class:"w3-mono",style:"font-size:12px;letter-spacing:.16em;color:#7fe9f0;text-shadow:0 0 8px #47dbe4"},hora<12?"BUENOS DÍAS":hora<20?"BUENAS TARDES":"BUENAS NOCHES"),
          h("h1",{},"¿Cómo quieres sentirte hoy?"),h("p",{},"Elige una intención y el tiempo. ORBITAL e IAH arman los sonidos y los mueven a tu alrededor.")),ints),
        h("div",{class:"w3-panel w3-side"},
          h("div",{class:"w3-oled",style:"padding:14px 16px"},h("span",{class:"w3-lbl",style:"color:#7fe9f0"},PRODN[c.prod].toUpperCase()),h("div",{class:"w3-serif",style:"font-size:26px;color:#f2f8fa;margin-top:4px"},c.t),h("div",{class:"w3-note"},c.d)),
          h("div",{},h("div",{class:"w3-lbl",style:"margin-bottom:10px"},"DURACIÓN"),durs),
          h("button",{type:"button",class:"w3-go",onclick:()=>comenzar(false)},"COMENZAR"),
          h("button",{type:"button",class:"w3-link",onclick:()=>comenzar(true)},"Armarla a mi manera"),
          h("p",{class:"w3-note",style:"margin:0;text-align:center"},"Es una experiencia de relajación, no un tratamiento médico."))));
  }
  function pFin(){
    const guardar=t=>{try{const L=JSON.parse(LS.get("w30_sentir","[]"));L.unshift({i:intent,t,f:new Date().toISOString()});LS.set("w30_sentir",JSON.stringify(L.slice(0,50)))}catch(e){}say("Gracias.");view="inicio";render();if(playVisible())q("#pClose")?.click()};
    return h("div",{},hdr(),h("div",{style:"max-width:560px;margin:8vh auto;padding:0 16px"},h("div",{class:"w3-panel",style:"padding:28px;display:flex;flex-direction:column;gap:14px;text-align:center"},
      h("img",{src:"visuales/ser/orbital_ser_identidad.png",alt:"",style:"width:110px;margin:0 auto;filter:drop-shadow(0 0 22px #47dbe488)"}),
      h("h2",{class:"w3-serif",style:"font-weight:400;font-size:38px;margin:0"},"Sesión completa"),h("p",{class:"w3-note"},"El sonido se apagó despacio. Quédate un momento en silencio."),
      h("div",{class:"w3-lbl"},"¿CÓMO TE SIENTES?"),h("div",{class:"w3-durs",style:"grid-template-columns:repeat(3,1fr)"},["Mejor","Igual","Peor"].map(t=>h("button",{type:"button",class:"w3-k w3-dur",onclick:()=>guardar(t)},t))),
      h("button",{type:"button",class:"w3-go",onclick:()=>comenzar(false)},"REPETIR"),h("button",{type:"button",class:"w3-link",onclick:inicio},"Volver al inicio"))));
  }
  let circEl=null,orbsEl=null,progEl=null,timeEl=null,statusEl=null,chsEl=null,rightEl=null,playBtn=null;
  function pSesion(){
    const m=innerWidth<900,iah=iahOn();
    const head=hdr([
      h("button",{type:"button",class:"w3-k w3-hk"+(iah?" on":""),"aria-pressed":String(iah),onclick:iahToggle,title:"IAH mueve los sonidos por ti"},h("span",{style:"width:8px;height:8px;border-radius:50%;background:"+(iah?"#47dbe4;box-shadow:0 0 10px #47dbe4":"#3a4d57")}),"AUTO · IAH"),
      h("button",{type:"button",class:"w3-k w3-hk",onclick:irPro,title:"Consola completa: cues, pistas, rutas"},"PRO"),
      h("button",{type:"button",class:"w3-k w3-hk",onclick:inicio},"INICIO")]);
    chsEl=h("section",{class:"w3-panel w3-chs","aria-label":"Mezcla"});
    orbsEl=h("div",{style:"position:absolute;inset:0"});
    const plato=h("div",{class:"w3-plato",id:"w3plato"},h("img",{class:"w3-ser",id:"w3ser",src:"visuales/ser/orbital_ser_identidad.png",alt:""}),orbsEl,
      h("span",{class:"w3-fb",style:"top:-10%"},"FRENTE"),h("span",{class:"w3-fb",style:"bottom:-10%"},"ATRÁS"),
      busy?h("div",{class:"w3-busy"},h("span",{class:"w3-serif",style:"font-size:26px"},busy),h("span",{class:"w3-note"},"IAH está preparando el sonido. Tarda unos segundos.")):null);
    circEl=h("section",{class:"w3-circ","aria-label":"Círculo"},plato);
    rightEl=h("section",{class:"w3-panel w3-right","aria-label":"Sonido elegido"});
    progEl=h("i");timeEl=h("span",{class:"w3-mono",style:"font-size:22px"},"00:00");statusEl=h("span",{class:"w3-status"},"");
    playBtn=h("button",{type:"button",class:"w3-k w3-play","aria-label":paused?"Seguir":"Pausar",onclick:pausa},paused?svg("M11 7v20l16-10z",26,"#e6eef2"):svg("M11 8v18M23 8v18",26,"#7fe9f0"));
    const foot=h("footer",{class:"w3-foot"},playBtn,h("div",{class:"w3-oled w3-tbar"},timeEl,h("div",{class:"w3-prog"},progEl),h("span",{class:"w3-mono",style:"font-size:13px;color:#5f7782"},dur?String(dur).padStart(2,"0")+":00":"—"),statusEl),
      h("button",{type:"button",class:"w3-k w3-hk",style:"height:56px",onclick:()=>terminar(true)},"TERMINAR"));
    const ses=h("div",{class:"w3-ses"},chsEl,circEl,rightEl);
    requestAnimationFrame(()=>{const sz=Math.min(circEl.clientWidth-70,circEl.clientHeight-70,m?innerWidth*.9:620);plato.style.width=Math.max(220,sz)+"px";plato.style.setProperty("--pz",Math.max(220,sz)+"px");listSig="";});
    return h("div",{},head,ses,foot);
  }
  function pintarLista(L){
    const m=innerWidth<900;
    // canales
    chsEl.replaceChildren();faders=new Map();
    if(!L.length)chsEl.append(h("p",{class:"w3-note",style:"padding:8px"},busy?"Cargando…":"Aún no hay sonidos. Toca «+ SONIDO» para agregar el primero."));
    L.forEach(f=>{const on=sel===f.key;
      const plate=h("button",{type:"button",class:"w3-plate",style:on?"color:#041015;background:"+f.color+";border-color:"+f.color+";box-shadow:0 0 16px "+f.color+"88":"color:"+f.color,onclick:()=>{sel=f.key;pintarLado(fuentes())}},f.label.toUpperCase());
      const fd=Fader({value:volOf(f),h:m?200:Math.max(260,Math.min(520,(chsEl.clientHeight||560)-110)),w:62,fmt:v=>fmtDb(f,v),onInput:v=>{setVol(f,v);if(sel!==f.key){sel=f.key;pintarLado(fuentes())}}});
      faders.set(f.key,fd);chsEl.append(h("div",{class:"w3-strip"},plate,fd.el))});
    // esferas
    orbsEl.replaceChildren(...L.map(f=>{
      const b=h("button",{type:"button",class:"w3-orb","data-k":f.key,"aria-label":f.label,style:"--o:"+(m?50:(L.length>7?62:76))+"px;--c:"+f.color},h("span",{class:"ph",style:f.photo?"background-image:url('"+f.photo+"')":""}),h("span",{class:"gl"}),h("em",{},f.label));
      let drag=false,moved=false;
      b.addEventListener("pointerdown",e=>{b.setPointerCapture(e.pointerId);drag=true;moved=false;if(sel!==f.key){sel=f.key;pintarLado(fuentes())}});
      b.addEventListener("pointermove",e=>{if(!drag)return;const r=q("#w3plato").getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,rn=Math.min(.46,Math.hypot(x,y));if(rn<.04)return;moved=true;
        const az=Math.atan2(x,-y)*180/Math.PI,dist=clamp(rn/.42,.3,1)*2.6;f._drag=[az,f.P?.[1]||0,dist];b.style.left=(50+x*100)+"%";b.style.top=(50+y*100)+"%"});
      const up=()=>{if(!drag)return;drag=false;if(moved&&f._drag){colocar(f,f._drag[0],f._drag[2]);f._drag=null;setTimeout(()=>pintarLado(fuentes()),60)}};
      b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b._f=f;return b}));
    pintarLado(L);
  }
  function pintarLado(L){
    if(!rightEl)return;
    const f=L.find(x=>x.key===sel)||L[0];if(f&&!sel)sel=f.key;
    const kids=[];
    if(f){
      const S=f.ref,m=innerWidth<900;
      kids.push(h("div",{class:"w3-oled",style:"padding:13px 15px;display:flex;flex-direction:column;gap:4px"},
        h("span",{class:"w3-mono",style:"font-size:11px;letter-spacing:.14em;color:"+f.color+";text-shadow:0 0 8px "+f.color},(f.tipo==="stem"?"PISTA DE LA CANCIÓN":"SONIDO DEL CÍRCULO")),
        h("span",{class:"w3-serif",style:"font-size:26px;line-height:1.05;color:#f2f8fa"},f.label),
        h("span",{class:"w3-mono",style:"font-size:12px;color:#7fe9f0"},"▸ "+(f.tipo==="stem"?(iahOn()?"IAH lo mueve":"Quieto donde lo dejes"):(MOVES.find(x=>x[0]===(S._w30m||"halo"))||MOVES[1])[1]))));
      kids.push(h("span",{class:"w3-lbl"},"MOVIMIENTO"));
      if(f.tipo==="stem"){
        const iah=iahOn();
        kids.push(h("div",{class:"w3-moves",style:"grid-template-columns:1fr 1fr"},
          h("button",{type:"button",class:"w3-k w3-mv"+(iah?" on":""),style:"--c:"+f.color,onclick:()=>{if(!iah)iahToggle()}},svg("M5 15c0-6 8-10 18-10s18 4 18 10-8 10-18 10S5 21 5 15z",38),h("span",{},"IAH LO MUEVE")),
          h("button",{type:"button",class:"w3-k w3-mv"+(!iah?" on":""),style:"--c:"+f.color,onclick:()=>{if(iah)iahToggle()}},svg(MOVES[0][3],38),h("span",{},"QUIETO · ARRÁSTRALO"))),
          h("p",{class:"w3-note",style:"margin:0"},"En las canciones, IAH mueve todas las pistas juntas. Para dejar una pista donde quieras, arrástrala en el círculo."));
      }else{
        const cur=S._w30m||"halo";
        kids.push(h("div",{class:"w3-moves"},MOVES.slice(0,6).concat(MOVES.slice(6)).map(([id,name,,d])=>h("button",{type:"button",class:"w3-k w3-mv"+(cur===id?" on":""),"aria-pressed":String(cur===id),style:"--c:"+f.color,onclick:()=>{moverDesk(f,id);pintarLado(fuentes())}},svg(d,38),h("span",{},name.toUpperCase())))));
      }
      const W=m?Math.min(70,Math.floor((innerWidth-70)/4)):72,H=m?150:150;
      const k=h("div",{class:"w3-knobs"});
      k.append(Fader({label:"VOLUMEN",value:volOf(f),w:W,h:H,fmt:v=>fmtDb(f,v),onInput:v=>{setVol(f,v);faders.get(f.key)?.set(v)}}).el);
      if(f.tipo==="desk"){
        k.append(Fader({label:"VELOCIDAD",value:clamp(((S.speed||.12)-.03)/.47,0,1),w:W,h:H,fmt:v=>v<.15?"MUY LENTO":v<.4?"LENTO":v<.7?"MEDIO":"ÁGIL",onInput:v=>{S.speed=.03+v*.47}}).el);
        k.append(Fader({label:"DISTANCIA",value:clamp(((S.dist||1.3)-.6)/2.2,0,1),w:W,h:H,fmt:v=>(.6+v*2.2).toFixed(1).replace(".",",")+" m",onInput:v=>{S.dist=.6+v*2.2},onEnd:()=>moverDesk(f,S._w30m||"halo")}).el);
        k.append(Fader({label:"ALTURA",value:clamp(((S._w30alt||0)+40)/100,0,1),w:W,h:H,fmt:v=>{const e=Math.round(-40+v*100);return (e>0?"+":"")+e+"°"},onInput:v=>{S._w30alt=Math.round(-40+v*100)},onEnd:()=>moverDesk(f,S._w30m||"halo")}).el);
      }else{
        const P=f.P||[0,0,1.5];
        k.append(Fader({label:"DISTANCIA",value:clamp(((P[2]||1.5)-.4)/2.6,0,1),w:W,h:H,fmt:v=>(.4+v*2.6).toFixed(1).replace(".",",")+" m",onEnd:v=>colocar(f,P[0],.4+v*2.6,P[1])}).el);
        k.append(Fader({label:"ALTURA",value:clamp(((P[1]||0)+40)/110,0,1),w:W,h:H,fmt:v=>{const e=Math.round(-40+v*110);return (e>0?"+":"")+e+"°"},onEnd:v=>colocar(f,P[0],P[2]||1.5,Math.round(-40+v*110))}).el);
      }
      kids.push(k);
      if(f.tipo==="desk")kids.push(h("button",{type:"button",class:"w3-k w3-add",style:"height:40px;color:#ffb3a6",onclick:()=>{try{PLAY_DESK.deleteTrack(S.deckChannel)}catch(e){}sel=null;setTimeout(()=>{listSig="";},50)}},"QUITAR ESTE SONIDO"));
    }else kids.push(h("p",{class:"w3-note"},"Elige un sonido del círculo o agrega uno nuevo."));
    const p=curProd();
    const add=(t,kind,ic)=>h("button",{type:"button",class:"w3-k w3-add",onclick:()=>abrirCajon(kind)},svg(ic,20),t);
    const adds=[add("SONIDO","sonido","M17 7v20M7 17h20"),add("MÚSICA","musica","M13 24V9l14-3v15M13 24a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM27 21a3 3 0 1 1-3-3 3 3 0 0 1 3 3z"),add("FONDO","fondo","M3 26l8-10 6 7 5-5 9 8zM24 10a3 3 0 1 0 0-.1z")];
    if(p==="healing")adds.push(add("CANCIÓN","cancion","M7 17c3-6 6-6 10 0s7 6 10 0"));
    adds.push(add("FRECUENCIA","frecuencia","M3 17c2-8 4-8 6 0s4 8 6 0 4-8 6 0 4 8 6 0 4-8 4-4"));
    kids.push(h("div",{style:"margin-top:auto;display:flex;flex-direction:column;gap:8px"},h("span",{class:"w3-lbl"},"AGREGAR"),h("div",{class:"w3-adds"},adds)));
    rightEl.replaceChildren(...kids);
    // marcar placa elegida
    qa("#w30 .w3-plate").forEach((b,i)=>{const g=L[i];if(!g)return;const on=g.key===sel;b.style.cssText=on?"color:#041015;background:"+g.color+";border-color:"+g.color+";box-shadow:0 0 16px "+g.color+"88":"color:"+g.color});
  }
  function frame(){
    frameId=requestAnimationFrame(frame);
    if(!root||root.hidden||view!=="sesion"||!orbsEl)return;
    const L=fuentes(),sig=L.map(f=>f.key).join("|")+"#"+(busy?1:0);
    if(sig!==listSig){listSig=sig;pintarLista(L)}
    const m=innerWidth<900;
    for(const b of orbsEl.children){const f=L.find(x=>x.key===b.dataset.k);if(!f||f._drag)continue;
      const P=f.P||[0,0,1.5],az=(+P[0]||0)*Math.PI/180,el=(+P[1]||0)*Math.PI/180,rn=clamp((+P[2]||1.3)/2.6,.3,1)*.42*Math.max(.35,Math.cos(el));
      b.style.left=(50+Math.sin(az)*rn*100)+"%";b.style.top=(50-Math.cos(az)*rn*100)+"%";
      b.classList.toggle("lit",lit(f));b.classList.toggle("sel",f.key===sel);b.style.setProperty("--k",((f.key===sel?1.1:1)*(1+clamp(+P[1]||0,-40,80)/220)).toFixed(3));
      const fd=faders.get(f.key);if(fd&&!fd.dragging)fd.set(volOf(f));}
    if(timeEl){const t=dur?dur*60-left:0,mm=x=>String(Math.floor(x/60)).padStart(2,"0")+":"+String(Math.floor(x%60)).padStart(2,"0");timeEl.textContent=dur?mm(t):"♪";progEl.style.width=(dur?Math.min(100,t/(dur*60)*100):0)+"%"}
    if(statusEl){const c=INT.find(x=>x.id===intent);let st=(c?c.t.toUpperCase():"")+(iahOn()?" · IAH":"");try{if(curProd()==="healing"&&SH_SONGS.titulo)st+=" · "+SH_SONGS.titulo.toUpperCase()}catch(e){}statusEl.textContent=st}
  }

  /* ---------- PRO: consola completa ---------- */
  function irPro(){pro=true;root.hidden=true;if(!pill){pill=h("button",{type:"button",class:"w3-pill",onclick:volverPro},"◀ VOLVER A WELLNESS")}document.body.append(pill)}
  function volverPro(){pro=false;pill?.remove();root.hidden=false;listSig="";render()}

  /* ---------- arranque ---------- */
  function init(){
    if(root)return;
    const st=document.createElement("style");st.id="w30css";st.textContent=CSS;document.head.append(st);
    if(!qa('link[href*="Cormorant+Garamond"]').length){const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=JetBrains+Mono:wght@500;600&family=Cormorant+Garamond:wght@400;500&display=swap";document.head.append(l)}
    root=h("div",{id:"w30",role:"application","aria-label":"ORBITAL Wellness",lang:"es"});document.body.append(root);
    // el Modo fácil anterior queda oculto: esta capa lo reemplaza
    try{if(typeof MODO_SIMPLE!=="undefined"&&MODO_SIMPLE.hide)MODO_SIMPLE.hide()}catch(e){}
    const st2=document.createElement("style");st2.textContent="#msimple,#msVolverSimple{display:none!important}";document.head.append(st2);
    let lastW=innerWidth,rt=0;addEventListener("resize",()=>{if(Math.abs(innerWidth-lastW)<40)return;lastW=innerWidth;clearTimeout(rt);rt=setTimeout(()=>{if(!root.hidden&&!(drawer&&!drawer.hidden))render()},250)});
    render();frame();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(init,300));else setTimeout(init,300);
  return {on:true,get view(){return view},init,render,comenzar,inicio,terminar,fuentes,irPro,volverPro};
})();
