// parked-landing client runtime (2026-11-21). Spec: docs/superpowers/specs/2026-11-21-parked-landing-looks-design.md
// Served as /_l/runtime.js. Gives every look (looks/*.js) the helpers and ctx it was written against in the
// comparison artifacts, mounts the look the Worker picked into #stage, and keeps the visit counter
// (localStorage) that seeds the variation: a returning visitor meets a sibling, never the same drawing twice.
// No captcha yet (faeton 2026-11-21: "skip turnstile for now"): the address is assembled here on a click and never
// appears in the HTML, which stops the scrapers that read page source. Turnstile + an offer form come later.
(function () {
  "use strict";
  const MULTI = ["net.ua", "com.ua", "org.ua", "kiev.ua", "co.uk", "org.uk", "me.uk"];
  const TLDS = {
    nu: { place: "Niue", fact: "a coral island of about 1,700 people" }, se: { place: "Sweden", fact: "where IIS releases names at 04:00" },
    si: { place: "Slovenia", fact: "home of the early purge" }, ac: { place: "Ascension Island", fact: "a volcano in the South Atlantic" },
    is: { place: "Iceland", fact: "more sheep than people" }, md: { place: "Moldova", fact: "also read as 'markdown' by nerds" },
    uk: { place: "the United Kingdom", fact: "tea, queues and Nominet" }, ai: { place: "Anguilla", fact: "an island that got rich on two letters" },
    mt: { place: "Malta", fact: "three inhabited islands" }, cy: { place: "Cyprus", fact: "sunshine, mostly" }, it: { place: "Italy", fact: "pasta, then paperwork" },
    gg: { place: "Guernsey", fact: "a Channel Island adopted by gamers" }, com: { place: "commerce", fact: "the default since 1985" },
    org: { place: "organisations", fact: "for people with a cause" }, rocks: { place: "geology", fact: "it rocks" }, ua: { place: "Ukraine", fact: "blue sky over a wheat field" },
    "net.ua": { place: "Ukraine", fact: "blue sky over a wheat field" }, "kiev.ua": { place: "Kyiv", fact: "a city on the Dnipro" },
    us: { place: "the United States", fact: "big names, bigger trucks" }, sh: { place: "Saint Helena", fact: "Napoleon's last address" },
    gl: { place: "Greenland", fact: "mostly ice" }, tg: { place: "Togo", fact: "and Telegram fans" }, net: { place: "networks", fact: "the plumbing" },
  };
  const fnv = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
  const prng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function split(d) { for (const m of MULTI) if (d.endsWith("." + m)) return { sld: d.slice(0, -m.length - 1), tld: m }; const i = d.lastIndexOf("."); return i < 0 ? { sld: d, tld: "com" } : { sld: d.slice(0, i), tld: d.slice(i + 1) }; }
  const tldInfo = (t) => TLDS[t] || TLDS[t.split(".").pop()] || { place: "." + t, fact: "a corner of the internet" };
  function binomial(sld, tld) { const g = (sld.replace(/[^a-z]/gi, "") || "nomen").toLowerCase(); const G = g[0].toUpperCase() + g.slice(1) + (/[aeiou]$/.test(g) ? "lia" : "ia"); const t = tld.split(".").pop().replace(/[^a-z]/g, ""); return G + " " + (t || "incerta") + "ensis"; }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function h(tag, attrs = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "style" && typeof v === "object") Object.assign(e.style, v);
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "html") e.innerHTML = v;
      else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(k));
    return e;
  }
  async function copyText(txt, btn) {
    try { await navigator.clipboard.writeText(txt); btn.textContent = "Copied"; }
    catch (e) { const c = btn.previousElementSibling; if (c) { const r = document.createRange(); r.selectNodeContents(c); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } btn.textContent = "Selected"; }
  }
  // The address is never in the page or here: POST /_reveal hands it over after a Turnstile check the Worker
  // verifies. The check runs in a small frame from the gate host (one widget for every name, 2026-11-23), which
  // posts its token here.
  let DOMAIN = "", GATE = "", ADDR = "";
  const address = () => ADDR;
  async function fetchAddress(token) {
    if (ADDR) return ADDR;
    const r = await fetch("/_reveal", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.address) throw new Error("check");
    return (ADDR = j.address);
  }

  // The gate the looks call ctx.turnstile(el, onPass): onPass runs once the address is in hand.
  function revealButton(el, onPass, dark) {
    const note = h("p", { class: "pl-note", hidden: true });
    const failed = (msg) => { note.textContent = msg; note.hidden = false; };
    if (ADDR) { onPass && onPass(); return () => {}; }
    // static copy (ezy.fi on GitHub Pages, 2026-12-18): no Worker to check the gate and no mail on the name, so the
    // contact is doms@unt1.com (unt1.com catch-all forward). Put together here so it isn't plain text in the files.
    { ADDR = ["doms", "unt1.com"].join("@"); onPass && onPass(); return () => {}; }
    const src = GATE + (GATE.includes("?") ? "&" : "?") + "d=" + encodeURIComponent(DOMAIN) + "&theme=" + (dark ? "dark" : "light");
    const fr = h("iframe", { class: "pl-ts", src, title: "Human check", loading: "eager", scrolling: "no" });
    const origin = new URL(GATE, location.href).origin;
    let done = false;
    const onMsg = async (e) => {
      if (done || e.origin !== origin || e.source !== fr.contentWindow || !e.data || e.data.pl !== "gate") return;
      if (e.data.error) return failed("The check couldn't load. Reload the page to try again.");
      if (e.data.expired) return;
      if (!e.data.token) return;
      try { await fetchAddress(String(e.data.token)); done = true; removeEventListener("message", onMsg); fr.remove(); note.hidden = true; onPass && onPass(); }
      catch (x) { failed("The check didn't go through. One more try."); fr.src = src; }
    };
    addEventListener("message", onMsg);
    el.append(fr, note);
    return () => removeEventListener("message", onMsg);
  }

  // Themed contact card used by the looks (same signature as in the artifacts).
  function contactPanel(root, ctx, t) {
    const st = `--cp-bg:${t.bg};--cp-fg:${t.fg};--cp-accent:${t.accent};--cp-on:${t.on || "#fff"};--cp-line:${t.line || "rgba(127,127,127,.4)"};--cp-soft:${t.soft || "rgba(127,127,127,.12)"};--cp-font:${t.font || "var(--body)"};--cp-head:${t.head || t.font || "var(--display)"};--cp-r:${t.r || "12px"};--cp-border:${t.border || "0"}`;
    const p = h("div", { class: "cp", style: st, hidden: true, role: "dialog", "aria-label": t.title });
    const close = h("button", { type: "button", class: "x", "aria-label": "Close" }, "×");
    const intents = t.intents || ["Buy", "Partner", "Just curious"];
    let intent = intents[0];
    const chips = h("div", { class: "chips" }, intents.map((n) => { const b = h("button", { type: "button", "aria-pressed": String(n === intent) }, n); b.onclick = () => { intent = n; chips.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }; return b; }));
    const gate = h("div"), after = h("div", { hidden: true, class: "after" });
    p.append(close, h("h3", {}, t.title), h("p", {}, t.sub), chips, gate, after);
    let opened = false;
    function pass() {
      const a = address(), code = h("code", {}, a), cb = h("button", { type: "button", class: "act" }, "Copy");
      cb.onclick = () => copyText(a, cb);
      const mail = h("a", { class: "act", href: `mailto:${a}?subject=${encodeURIComponent(ctx.domain + " · " + intent)}` }, "Write");
      after.append(h("div", { class: "mail" }, code, cb, mail), h("p", { class: "fine" }, "A human reads every message."));
      after.hidden = false; t.onPass && t.onPass(intent);
    }
    close.onclick = () => { p.hidden = true; };
    root.append(p);
    return { open() { p.hidden = false; if (!opened) { opened = true; revealButton(gate, pass, t.dark); } }, el: p, stop() {} };
  }

  // Species generators are pure art: give them a plate with the name, the line and the button.
  function specimenLook(gen) {
    return {
      id: gen.id, title: gen.title, credit: gen.credit, species: true,
      copy: [["Something rare is growing here.", "This name is reserved for a new project. Partners and buyers welcome."],
             ["A new species of website.", "Not open to the public yet. Open to partnership or sale."],
             ["Specimen on loan.", "Something will hatch here soon. Make an offer if you'd like to keep it."]],
      mount(root, ctx) {
        root.classList.add("specimen");
        const art = h("div", { class: "sp-art" }), bar = h("div", { class: "sp-bar" });
        const cta = h("button", { type: "button", class: "sp-cta" }, "Make an offer");
        bar.append(h("div", { class: "sp-txt" }, h("h1", {}, ctx.domain), h("p", { class: "sp-line" }, h("b", {}, ctx.copy[0]), " ", ctx.copy[1])), cta);
        root.append(art, bar);
        const panel = contactPanel(root, ctx, { bg: "#fff", fg: "#15181b", accent: "#15181b", on: "#fff", title: ctx.domain + " is available", sub: "For sale, or for a partner with a plan.", done: "A human reads every message." });
        cta.onclick = () => panel.open();
        let stop = null;
        try { stop = gen.mount(art, { ...ctx, seed: ctx.visit }); } catch (e) { console.error(e); }
        return () => { try { stop && stop(); } catch (e) {} panel.stop(); };
      },
    };
  }

  function loadScript(src) { return new Promise((res) => { const s = document.createElement("script"); s.src = src; s.onload = () => res(true); s.onerror = () => res(false); document.head.append(s); }); }

  function visitCount() {
    try { const n = (parseInt(localStorage.getItem("pl.visits") || "0", 10) || 0) + 1; localStorage.setItem("pl.visits", String(n)); return n; }
    catch (e) { return 1 + Math.floor(Math.random() * 50); }
  }

  async function boot(cfg) {
    DOMAIN = cfg.domain; GATE = cfg.gate || "";
    const stage = document.getElementById("stage");
    // One look script loads per page; the files keep the ids they had in the comparison pages (metro = "fable",
    // species-x = "x"), so take whichever registered rather than matching the Worker's id.
    const reg = cfg.kind === "species" ? window.SPECIES || [] : window.LANDING_CONCEPTS || [];
    const spec = reg[reg.length - 1];
    if (!spec) return;
    const look = cfg.kind === "species" ? specimenLook(spec) : spec;
    for (const l of spec.libs || []) await loadScript(l);
    const visit = cfg.seed != null ? cfg.seed : visitCount();
    const { sld, tld } = split(cfg.domain), hash = fnv(cfg.domain);
    const ctx = {
      domain: cfg.domain, sld, tld, visit, seed: visit, hash,
      rnd: prng(hash ^ Math.imul(visit, 0x9E3779B1)), stable: prng(hash),
      reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
      copy: look.copy[(visit - 1) % look.copy.length], get contact() { return address(); },
      turnstile: (el, cb, dark) => revealButton(el, cb, dark), tldInfo: tldInfo(tld), binomial: binomial(sld, tld),
    };
    // concept-fable/metro prints ctx.contact only after its gate passes; keep it out of the DOM until then.
    stage.textContent = "";
    try { look.mount(stage, ctx); } catch (e) { console.error(e); }
    const cr = document.getElementById("credit");
    if (cr) cr.textContent = `Look: ${look.title.toLowerCase()} · idea by ${look.credit} · variation ${visit}`;
    const sa = document.getElementById("show");
    if (sa) sa.addEventListener("click", () => {
      const slot = h("span", { class: "addr" });
      sa.replaceWith(slot);
      const show = () => { const a = address(); slot.textContent = ""; slot.append(h("code", {}, a), " ", h("a", { href: `mailto:${a}?subject=${encodeURIComponent(cfg.domain)}` }, "write")); };
      revealButton(slot, show);
    });
  }

  Object.assign(window, { LANDING_CONCEPTS: window.LANDING_CONCEPTS || [], SPECIES: window.SPECIES || [], h, esc, split, fnv, prng, contactPanel, mockTurnstile: revealButton, copyText, PL: { boot } });
})();
