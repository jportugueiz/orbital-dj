/* ORBITAL DJ · versión celular (05-12-2026)
   Pantalla propia para el celular sobre el DJ real (no es una maqueta): usa el mismo motor y las mismas funciones
   que la versión de escritorio.
   · 8D: canciones de Orbital por pistas; IAH mueve cada pista alrededor tuyo (LAB_DJ_UI.songs, _posDe, setMixChannel).
   · DECKS: Deck A y Deck B con tus canciones (LAB_DJ_DECKS.pro: cargar, play, CUE, igualar BPM, tempo, volumen, crossfader).
   Se activa solo en el build de DJ (ORB_APP === "dj") con pantalla angosta (≤ 760 px) o con ?movil=1.
   LIVE no existe en el celular. */
(() => {
  "use strict";
  const Q = new URLSearchParams(location.search);
  const want = () => window.ORB_APP === "dj" && (Q.get("movil") === "1" || Math.min(innerWidth, screen.width || innerWidth) <= 760);
  if (Q.get("movil") === "0") return;

  const h = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a)) { if (v == null || v === false) continue; if (x.startsWith("on")) e[x] = v; else if (x === "class") e.className = v; else if (x === "style") e.style.cssText = v; else e.setAttribute(x, v === true ? "" : v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c))); return e; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mmss = s => { s = Math.max(0, s || 0); return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0"); };
  const L = () => { try { return LAB_DJ_UI.songs; } catch (_) { return null; } };
  const P = () => { try { return LAB_DJ_DECKS.pro; } catch (_) { return null; } };
  let root, tab = "8d", sheet = null, toastT = 0, raf = 0, loadingId = null, msg = "", iahOn = true;
  try { iahOn = localStorage.getItem("djm_iah") !== "0"; } catch (_) {}
  function applyIah() { try { const m = LAB_DJ_UI.S.movMode, want = iahOn ? "iah" : "libre"; if (m !== want || (iahOn && L() && L().tracks.some(t => t.ctl !== "iah"))) LAB_DJ_UI.setMovMode(want); } catch (_) {} }
  function setIah(on) { iahOn = !!on; try { localStorage.setItem("djm_iah", iahOn ? "1" : "0"); } catch (_) {} applyIah(); build(); }

  const CSS = `
body:has(#djm) #ldxSongToast,body:has(#djm) .ldx-menu{display:none!important}
#djm{position:fixed;inset:0;z-index:2147483600;background:radial-gradient(120% 70% at 50% 0%,#12232b,#070d11 70%);color:#e9f4f7;font:15px/1.35 Manrope,system-ui,sans-serif;display:flex;flex-direction:column;overflow:hidden;-webkit-tap-highlight-color:transparent;user-select:none}
#djm *{box-sizing:border-box}
#djm button{font:inherit;color:inherit;border:1px solid #2c434d;background:linear-gradient(#1a2a31,#101b20);border-radius:14px;min-height:46px;padding:0 14px;letter-spacing:.06em;font-weight:800;touch-action:manipulation}
#djm button:active{transform:translateY(1px)}
#djm button[aria-pressed=true],#djm button.on{border-color:#4fe3d1;color:#a8fff3;background:linear-gradient(#17463f,#0f2d2a)}
#djm button:disabled{opacity:.4}
.dm-hdr{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;border-bottom:1px solid #1d2f37;background:#0a1418ee}
.dm-logo{display:flex;align-items:center;gap:8px;flex:1}.dm-logo i{width:10px;height:10px;border-radius:50%;background:#4fe3d1;box-shadow:0 0 12px #4fe3d1}
.dm-logo b{letter-spacing:.28em;font-size:13px}.dm-logo small{color:#7fa1ab;font-size:11px;letter-spacing:.16em;font-weight:800}
.dm-bpm{font:800 13px ui-monospace,monospace;color:#ffd27a;border:1px solid #3a3424;border-radius:10px;padding:6px 9px;background:#16130b}
.dm-body{flex:1;overflow-y:auto;overflow-x:hidden;padding:12px 12px 110px;-webkit-overflow-scrolling:touch}
.dm-tabs{position:fixed;left:0;right:0;bottom:0;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#091216f2;border-top:1px solid #1d2f37;z-index:3}
.dm-tabs button{min-height:54px;font-size:14px}
.dm-card{border:1px solid #20343d;border-radius:18px;background:linear-gradient(180deg,#111f25,#0b1519);padding:12px;margin-bottom:12px}
.dm-row{display:flex;align-items:center;gap:10px}.dm-row>.grow{flex:1;min-width:0}
.dm-song{display:flex;align-items:center;gap:10px}.dm-song .t{flex:1;min-width:0}.dm-song .t b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dm-song .t small{color:#86a5ae}
.dm-circ{position:relative;width:min(100%,62vh);aspect-ratio:1;margin:6px auto 4px;border-radius:50%;background:radial-gradient(circle,#0f1d23 0 55%,#0a1418 56% 100%);border:2px solid #23414b;box-shadow:inset 0 0 40px #000a,0 0 30px #4fe3d114}
.dm-circ:before{content:"";position:absolute;inset:18%;border-radius:50%;border:1px dashed #23414b}
.dm-circ .me{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:radial-gradient(#cfe,#4fe3d1 60%,#1c6c64);box-shadow:0 0 18px #4fe3d199}
.dm-circ .lb{position:absolute;left:50%;transform:translateX(-50%);font:800 10px Manrope,system-ui;letter-spacing:.2em;color:#5d7f89}.dm-circ .lb.f{top:6px}.dm-circ .lb.b{bottom:6px}
.dm-orb{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;display:grid;place-items:center;font:900 12px Manrope,system-ui;color:#061014;background:var(--c);box-shadow:0 0 16px var(--c);transition:left .12s linear,top .12s linear,opacity .2s}
.dm-orb.off{opacity:.25;box-shadow:none}
.dm-circ.many .dm-orb em{display:none}
.dm-orb em{position:absolute;top:100%;margin-top:3px;font:800 9.5px Manrope,system-ui;color:#cfe4ea;white-space:nowrap;font-style:normal;text-shadow:0 1px 3px #000}
.dm-transport{display:flex;align-items:center;gap:8px;margin-top:8px}.dm-transport>button:not(.dm-play){min-height:44px;padding:0 10px;font-size:11px}
.dm-play{width:64px;height:64px;min-height:64px!important;border-radius:50%!important;padding:0!important;font-size:24px!important;display:grid;place-items:center}
.dm-time{font:800 18px ui-monospace,monospace;color:#bfeee8}
.dm-bar{position:relative;height:30px;border-radius:10px;background:#0a1317;border:1px solid #20343d;overflow:hidden;touch-action:none}
.dm-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#1b5f57,#4fe3d1);opacity:.55}
.dm-bar span{position:absolute;left:8px;top:50%;transform:translateY(-50%);font:800 12px ui-monospace,monospace;color:#dff}
.dm-mix{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px}
.dm-ch{flex:0 0 74px;display:flex;flex-direction:column;align-items:center;gap:6px;border:1px solid #1e313a;border-radius:14px;padding:8px 4px;background:#0b161a}
.dm-ch b{font-size:10.5px;letter-spacing:.06em;text-align:center;line-height:1.15;min-height:26px;color:var(--c)}
.dm-ch input{writing-mode:vertical-lr;direction:rtl;height:150px;width:34px;accent-color:var(--c)}
.dm-ch button{min-height:34px!important;padding:0 8px!important;font-size:11px!important}
.dm-ch button.on{border-color:#ff6a55!important;color:#ffb1a6!important;background:#3a1611!important}
.dm-h{font:800 11px Manrope,system-ui;letter-spacing:.2em;color:#7fa1ab;margin:4px 2px 8px}
.dm-deck .nm{font-size:16px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dm-deck .tag{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font:900 18px Manrope,system-ui,sans-serif;background:#0e2a2f;color:#4fe3d1;border:1px solid #2b5a5d;flex:none}
.dm-deck.B .tag{color:#ffb35c;background:#2d200f;border-color:#5d4526}
.dm-btns{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:8px;margin-top:10px}
.dm-btns button{min-height:54px}
.dm-sl{display:grid;grid-template-columns:72px 1fr 54px;align-items:center;gap:8px;margin-top:10px;font:800 11px Manrope,system-ui,sans-serif;letter-spacing:.12em;color:#86a5ae}
.dm-sl input{width:100%;accent-color:#4fe3d1;height:30px}
.dm-sl output{font:800 12px ui-monospace,monospace;color:#bfeee8;text-align:right}
.dm-x{margin-top:4px}.dm-x .lbl{display:flex;justify-content:space-between;font:900 13px Manrope,system-ui,sans-serif;color:#86a5ae}.dm-x input{width:100%;height:40px;accent-color:#ffd27a}
.dm-lib button.add{width:100%;min-height:54px;margin-bottom:10px;border-style:dashed}
.dm-it{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid #172a31}.dm-it span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dm-it button{min-height:40px!important;padding:0 14px!important}
.dm-sheet{position:fixed;inset:0;z-index:5;background:#000a;display:flex;align-items:flex-end}
.dm-sheet>div{width:100%;max-height:78vh;overflow:auto;background:#0d191e;border-top:1px solid #2c434d;border-radius:20px 20px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom))}
.dm-sheet h3{margin:0 0 10px;font-size:18px}
.dm-opt{width:100%;text-align:left;margin-bottom:8px;min-height:54px;letter-spacing:.02em!important;font-weight:700!important}
.dm-toast{position:fixed;left:14px;right:14px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:6;background:#0f2a2b;border:1px solid #2f6e68;border-radius:14px;padding:12px 14px;font-weight:700;color:#c9fff7}
.dm-note{color:#86a5ae;font-size:13px;margin:6px 2px 0}
`;

  function toast(t) { msg = t; clearTimeout(toastT); toastT = setTimeout(() => { msg = ""; paint(); }, 3200); paint(); }
  const viewBtn = name => [...document.querySelectorAll(".ldx-w-view-button")].find(b => b.textContent.trim() === name);
  function setTab(t) { if (t === tab) return; const p0 = P(); if (t === "8d" && p0 && p0.decks.some(d => d.audio)) toast("Los decks se detienen al pasar a 8D (son dos modos distintos)."); if (t === "decks") { try { const s0 = L(); if (s0 && s0.state === "playing") s0.pause(); } catch (_) {} } tab = t; const b = viewBtn(t === "8d" ? "DJ 8D" : "DJ"); try { b && b.click(); } catch (_) {} build(); }

  /* ---------- 8D ---------- */
  async function loadSong(id) {
    const s = L(); if (!s) return; sheet = null; loadingId = id; build();
    try { if (s.state === "playing") s.pause(); await s.load(id); applyIah(); toast("Lista: " + ((s.library().find(x => x.id === id) || {}).name || "canción")); }
    catch (e) { toast("No se pudo abrir la canción: " + (e.message || e)); }
    loadingId = null; build();
  }
  async function toggleSong() { const s = L(); if (!s) return; try { if (!s.hasTracks) { sheet = "songs"; build(); return; } if (s.state !== "playing") applyIah(); await s.toggle(); } catch (e) { toast(e.message || String(e)); } paint(); }
  function songName() { const s = L(); if (!s || !s.choice) return null; const it = s.library().find(x => x.id === s.choice); return it ? it.name.replace(/\s*\(demo\)$/, "") : null; }
  function view8d() {
    const s = L(), has = !!(s && s.hasTracks), circ = h("div", { class: "dm-circ" + (has && s.tracks.length > 6 ? " many" : ""), id: "dm-circ" }, h("span", { class: "lb f" }, "FRENTE"), h("span", { class: "lb b" }, "ATRÁS"), h("div", { class: "me" }));
    if (has) for (const t of s.tracks) circ.append(h("div", { class: "dm-orb", "data-id": t.id, style: "--c:" + (t.color || "#4fe3d1") }, (t.name || "?").slice(0, 2).toUpperCase(), h("em", {}, t.name)));
    const mix = h("div", { class: "dm-mix" });
    if (has) for (const t of s.tracks) {
      const r = h("input", { type: "range", min: 0, max: 1, step: 0.01, value: t.vol ?? 0.75, "aria-label": "Volumen de " + t.name, oninput: e => { try { LAB_DJ_UI.setMixChannel(t, "vol", +e.target.value); } catch (_) {} } });
      const m = h("button", { class: t.mute ? "on" : "", "aria-pressed": String(!!t.mute), onclick: () => { try { LAB_DJ_UI.setMixChannel(t, "mute", !t.mute); } catch (_) {} build(); } }, "MUTE");
      mix.append(h("div", { class: "dm-ch", style: "--c:" + (t.color || "#4fe3d1") }, h("b", {}, t.name), r, m));
    }
    return [
      h("div", { class: "dm-card" },
        h("div", { class: "dm-song" }, h("div", { class: "t" }, h("b", {}, loadingId ? "Cargando…" : songName() || "Elige una canción"), h("small", {}, has ? (iahOn ? "IAH mueve cada pista a tu alrededor" : "Pistas quietas en su lugar") : "Canciones de Orbital por pistas, en 8D")),
          h("button", { onclick: () => { sheet = "songs"; build(); } }, has ? "CAMBIAR" : "ELEGIR")),
        circ,
        h("div", { class: "dm-transport" }, h("button", { class: "dm-play", id: "dm-play8", onclick: toggleSong, "aria-label": "Reproducir o pausar" }, "▶"), h("div", { class: "grow" }, h("div", { class: "dm-time", id: "dm-t8" }, "0:00")),
          h("button", { "aria-pressed": String(iahOn), onclick: () => setIah(true) }, "IAH MUEVE"), h("button", { "aria-pressed": String(!iahOn), onclick: () => setIah(false) }, "QUIETO"))),
      has ? h("div", { class: "dm-card" }, h("div", { class: "dm-h" }, "PISTAS"), mix) : null];
  }

  /* ---------- DECKS ---------- */
  const deckOf = n => { const p = P(); return p && p.decks.find(d => d.name === n); };
  async function deckDo(n, fn) { const p = P(), d = deckOf(n); if (!p || !d) return; try { await fn(p, d); } catch (e) { toast(e.message || String(e)); } paint(); }
  function deckCard(n) {
    const d = deckOf(n), dur = d && d.buffer ? d.buffer.duration : 0;
    const bar = h("div", { class: "dm-bar", id: "dm-bar" + n, onpointerdown: e => { if (!dur) return; const r = e.currentTarget.getBoundingClientRect(); deckDo(n, (p, dd) => p.seek(dd, clamp((e.clientX - r.left) / r.width, 0, 1) * dur)); } }, h("i", { id: "dm-pr" + n }), h("span", { id: "dm-tt" + n }, "0:00 / " + mmss(dur)));
    const vol = h("input", { type: "range", min: 0, max: 1, step: 0.01, value: d ? d.gain : 1, "aria-label": "Volumen deck " + n, oninput: e => { const p = P(); p && p.setGain(deckOf(n), +e.target.value); } });
    const tempo = h("input", { type: "range", min: -8, max: 8, step: 0.1, value: d ? ((d.speed || 1) - 1) * 100 : 0, "aria-label": "Tempo deck " + n, onchange: e => deckDo(n, (p, dd) => p.setTempo(dd, 1 + (+e.target.value) / 100)) });
    return h("div", { class: "dm-card dm-deck " + n },
      h("div", { class: "dm-row" }, h("div", { class: "tag" }, n), h("div", { class: "grow" }, h("div", { class: "nm" }, d && d.track ? d.track.name : "Sin canción"), h("small", { style: "color:#86a5ae", id: "dm-bp" + n }, d && d.bpm ? (d.bpm * (d.speed || 1)).toFixed(1) + " BPM" : d && d.track ? "BPM sin marcar" : "Carga una canción abajo"))),
      h("div", { style: "margin-top:10px" }, bar),
      h("div", { class: "dm-btns" },
        h("button", { id: "dm-pl" + n, disabled: !(d && d.buffer), onclick: () => deckDo(n, (p, dd) => p.toggle(dd)) }, "▶ PLAY"),
        h("button", { disabled: !(d && d.buffer), onclick: () => deckDo(n, (p, dd) => p.cueDeck(dd)) }, "CUE"),
        h("button", { disabled: !(d && d.buffer), onclick: () => deckDo(n, async (p, dd) => { await p.match(dd); toast("Deck " + n + " igualado al otro deck"); }) }, "SYNC")),
      h("label", { class: "dm-sl" }, "VOLUMEN", vol, h("output", {}, "")),
      h("label", { class: "dm-sl" }, "TEMPO", tempo, h("output", { id: "dm-tp" + n }, ((d ? (d.speed || 1) - 1 : 0) * 100).toFixed(1) + "%")));
  }
  function viewDecks() {
    const p = P();
    if (!p) return [h("div", { class: "dm-card" }, "Los decks no están disponibles en este dispositivo.")];
    const x = h("input", { type: "range", min: 0, max: 1, step: 0.01, value: p.cross, "aria-label": "Crossfader", oninput: e => p.setCross(+e.target.value) });
    const file = h("input", { type: "file", accept: "audio/*", multiple: true, style: "display:none", onchange: e => { const list = [...e.target.files]; if (list.length) { const n = p.addFiles(list).length; toast(n ? n + " canción(es) agregada(s)" : "Esos archivos no son audio"); build(); } } });
    const lib = h("div", { class: "dm-card dm-lib" }, h("div", { class: "dm-h" }, "TUS CANCIONES"), file, h("button", { class: "add", onclick: () => file.click() }, "+ AGREGAR CANCIONES DEL CELULAR"));
    if (!p.files.length) lib.append(h("p", { class: "dm-note" }, "Elige canciones guardadas en tu celular. Quedan en tu biblioteca para la próxima vez."));
    for (const t of p.files) lib.append(h("div", { class: "dm-it" }, h("span", {}, t.name),
      h("button", { onclick: () => deckDo("A", async (pp, d) => { if (d.audio) throw Error("Pausa el deck A antes de cambiar la canción."); await pp.load(d, t); build(); }) }, "A"),
      h("button", { onclick: () => deckDo("B", async (pp, d) => { if (d.audio) throw Error("Pausa el deck B antes de cambiar la canción."); await pp.load(d, t); build(); }) }, "B")));
    return [deckCard("A"), deckCard("B"), h("div", { class: "dm-card dm-x" }, h("div", { class: "lbl" }, h("span", {}, "A"), h("span", {}, "CROSSFADER"), h("span", {}, "B")), x), lib];
  }

  /* ---------- armado y pintura ---------- */
  function build() {
    if (!root) return;
    const s = L(), bpm = (() => { try { return Math.round(LAB_DJ._k.deck.bpm); } catch (_) { return null; } })();
    const body = h("div", { class: "dm-body" }, tab === "8d" ? view8d() : viewDecks());
    const kids = [
      h("div", { class: "dm-hdr" }, h("div", { class: "dm-logo" }, h("i"), h("div", {}, h("b", {}, "ORBITAL"), h("br"), h("small", {}, tab === "8d" ? "DJ 8D" : "DJ · DECKS A/B"))), bpm ? h("span", { class: "dm-bpm", id: "dm-bpm" }, bpm + " BPM") : null),
      body,
      h("div", { class: "dm-tabs" }, h("button", { "aria-pressed": String(tab === "8d"), onclick: () => setTab("8d") }, "◎ 8D"), h("button", { "aria-pressed": String(tab === "decks"), onclick: () => setTab("decks") }, "▭ DECKS"))];
    if (sheet === "songs" && s) {
      const box = h("div", {}, h("h3", {}, "Canciones de Orbital"));
      for (const it of s.library()) box.append(h("button", { class: "dm-opt" + (s.choice === it.id ? " on" : ""), onclick: () => loadSong(it.id) }, it.name.replace(/\s*\(demo\)$/, "")));
      box.append(h("button", { class: "dm-opt", onclick: () => { sheet = null; build(); } }, "Cerrar"));
      kids.push(h("div", { class: "dm-sheet", onclick: e => { if (e.target === e.currentTarget) { sheet = null; build(); } } }, box));
    }
    if (msg) kids.push(h("div", { class: "dm-toast", role: "status" }, msg));
    const keep = root.querySelector(".dm-body")?.scrollTop || 0;
    root.replaceChildren(...kids);
    const nb = root.querySelector(".dm-body"); if (nb) nb.scrollTop = keep;
    paint();
  }
  function paint() {
    if (!root) return;
    const s = L();
    const toastEl = root.querySelector(".dm-toast");
    if (msg && !toastEl) root.append(h("div", { class: "dm-toast", role: "status" }, msg)); else if (!msg && toastEl) toastEl.remove(); else if (toastEl) toastEl.textContent = msg;
    if (tab === "8d" && s) {
      const pl = root.querySelector("#dm-play8"); if (pl) pl.textContent = s.state === "playing" ? "❚❚" : "▶";
      const t8 = root.querySelector("#dm-t8"); if (t8) { let c = 0; try { c = s.current() || 0; } catch (_) {} t8.textContent = mmss(c); }
      const circ = root.querySelector("#dm-circ");
      if (circ && s.hasTracks) for (const t of s.tracks) {
        const o = circ.querySelector('[data-id="' + t.id + '"]'); if (!o) continue;
        let p = null; try { p = LAB_DJ_UI._posDe(t); } catch (_) {}
        const az = (p && +p[0]) || 0, r = clamp((p && +p[2]) || 1.7, 0.3, 3.2) / 3.4, a = az * Math.PI / 180;
        o.style.left = (50 + 50 * r * Math.sin(a)) + "%"; o.style.top = (50 - 50 * r * Math.cos(a)) + "%";
        o.classList.toggle("off", !!t.mute || (t.vol ?? 1) < 0.02);
      }
    }
    if (tab === "decks") {
      const p = P(); if (p) for (const d of p.decks) {
        const dur = d.buffer ? d.buffer.duration : 0, at = d.buffer ? p.pos(d) : 0;
        const pr = root.querySelector("#dm-pr" + d.name); if (pr) pr.style.width = (dur ? 100 * at / dur : 0) + "%";
        const tt = root.querySelector("#dm-tt" + d.name); if (tt) tt.textContent = mmss(at) + " / " + mmss(dur);
        const pl = root.querySelector("#dm-pl" + d.name); if (pl) { pl.textContent = d.audio ? "❚❚ PAUSA" : "▶ PLAY"; pl.classList.toggle("on", !!d.audio); pl.disabled = !d.buffer || !!d.busy; }
        const bq = root.querySelector("#dm-bp" + d.name); if (bq) bq.textContent = d.bpm ? (d.bpm * (d.speed || 1)).toFixed(1) + " BPM" : d.track ? "Calculando BPM…" : "Carga una canción abajo";
        const tp = root.querySelector("#dm-tp" + d.name); if (tp) tp.textContent = (((d.speed || 1) - 1) * 100).toFixed(1) + "%";
      }
    }
    const bp = root.querySelector("#dm-bpm"); if (bp) { try { bp.textContent = Math.round(LAB_DJ._k.deck.bpm) + " BPM"; } catch (_) {} }
  }
  function loop() { paint(); raf = requestAnimationFrame(loop); }

  function mount() {
    if (root || !want()) return;
    const st = h("style", { id: "djm-css" }); st.textContent = CSS; document.head.append(st);
    root = h("div", { id: "djm", role: "application", "aria-label": "ORBITAL DJ" }); document.body.append(root);
    document.documentElement.style.overflow = "hidden";
    build(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    setInterval(() => { if (document.hidden) return; paint(); }, 250);   /* respaldo si el navegador frena las animaciones */
    const b = viewBtn("DJ 8D"); try { b && b.click(); } catch (_) {}
  }
  window.DJ_MOVIL = { mount, build, paint, setTab, get tab() { return tab; } };
  const go = () => { let n = 0; const t = setInterval(() => { n++; if (typeof LAB_DJ_UI !== "undefined" && typeof LAB_DJ_DECKS !== "undefined" && document.querySelector(".ldx-w-view-button")) { clearInterval(t); mount(); } else if (n > 120) clearInterval(t); }, 250); };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go();
})();
