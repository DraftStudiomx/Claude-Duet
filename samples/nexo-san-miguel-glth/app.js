/* BNI Nexo San Miguel · sample de venta de boletos.
   Todo es de prueba: no hay pago real, el correo es una vista previa y los datos viven en esta pestaña. */
(() => {
  "use strict";

  const PRICE = 500; // precio de ejemplo, se marca en pantalla como dato por confirmar
  const MAX = 10;
  const KEY = "nxsm-sample-v1";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ph = (t) => `<mark class="ph">${t}</mark>`;
  const mxn = (n) => new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n) + " MXN";
  const first = (name) => esc(String(name || "").trim().split(/\s+/)[0] || "");
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const EVENT_LINE = `${ph("[Nombre del evento]")} · ${ph("[Fecha]")}, ${ph("[hora]")} · ${ph("[Lugar]")}, San Miguel de Allende`;

  /* ---------- Estado (solo en esta pestaña) ---------- */
  const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } };
  let state = load();
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* modo privado */ } };

  const blankGuest = () => ({ name: "", email: "", member: "", chapter: "" });
  const draft = () => (state.draft ??= {
    buyer: { name: "", email: "", phone: "", member: "", chapter: "" },
    attends: true,
    guests: [],
    privacy: false,
  });
  const qtyOf = (d) => (d.attends ? 1 : 0) + d.guests.length;

  const randCode = () => {
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => abc[b % abc.length]).join("");
  };

  const buildOrder = (d) => {
    const code = randCode();
    const people = [
      ...(d.attends ? [{ name: d.buyer.name, email: d.buyer.email, member: d.buyer.member, chapter: d.buyer.chapter }] : []),
      ...d.guests,
    ];
    return {
      code,
      buyer: { ...d.buyer },
      tickets: people.map((p, i) => ({ ...p, n: i + 1, code: `NXSM-${code}-${String(i + 1).padStart(2, "0")}` })),
      total: people.length * PRICE,
    };
  };

  // Datos de ejemplo para abrir cualquier pantalla del recorrido sin comprar primero
  const demoOrder = () => ({
    code: "K7M2",
    buyer: { name: "Ana Torres", email: "ana.torres@ejemplo.com", phone: "415 123 4567", member: "miembro", chapter: "Nexo San Miguel" },
    tickets: [
      { n: 1, name: "Ana Torres", email: "ana.torres@ejemplo.com", member: "miembro", chapter: "Nexo San Miguel", code: "NXSM-K7M2-01" },
      { n: 2, name: "Luis Herrera", email: "luis.herrera@ejemplo.com", member: "invitado", chapter: "", code: "NXSM-K7M2-02" },
    ],
    total: 2 * PRICE,
    method: "card",
    paidAt: new Date().toISOString(),
    demo: true,
  });
  const currentOrder = () => state.order || demoOrder();
  const memberLine = (t) => (t.member === "miembro" ? `Miembro de BNI · ${esc(t.chapter || "capítulo")}` : "Invitado");

  /* ---------- QR ---------- */
  const qrSvg = (text, label) => {
    if (typeof qrcode !== "function") return `<p class="hint">QR no disponible</p>`;
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true, alt: label || "Código QR del boleto" });
  };
  const ticketUrl = (t) => {
    const base = location.href.split("#")[0];
    const q = new URLSearchParams({ c: t.code, n: t.name, m: t.member, ch: t.chapter || "" });
    return `${base}#/boleto/${t.n}?${q}`;
  };

  /* ---------- UI comunes ---------- */
  const toast = (msg) => {
    $(".toast")?.remove();
    const el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.textContent = msg;
    document.body.append(el);
    setTimeout(() => el.remove(), 3200);
  };
  const crumbs = (step) =>
    `<ol class="crumbs" aria-label="Pasos de la compra">${["Datos", "Pago", "Boletos"]
      .map((s, i) => `<li${i === step ? ' aria-current="step"' : ""}>${s}</li>`)
      .join("")}</ol>`;
  const field = ({ id, label, value = "", type = "text", error, optional, attrs = "" }) => `
    <div class="field"${error ? " data-invalid" : ""}>
      <label for="${id}">${label}${optional ? ' <span class="optional">(opcional)</span>' : '<span class="req" aria-hidden="true">*</span>'}</label>
      <input class="input" id="${id}" name="${id}" type="${type}" value="${esc(value)}" ${optional ? "" : "required"} ${error ? `aria-invalid="true" aria-describedby="${id}-e"` : ""} ${attrs}>
      ${error ? `<p class="error" id="${id}-e">${esc(error)}</p>` : ""}
    </div>`;
  const memberPicker = ({ name, value, error, legend, labels = ["Soy miembro", "No soy miembro"] }) => `
    <fieldset class="choice"${error ? " data-invalid" : ""}>
      <legend>${legend}<span class="req" aria-hidden="true">*</span></legend>
      <div class="options">
        ${[["miembro", labels[0]], ["invitado", labels[1]]]
          .map(([v, l]) => `<label class="option"><input type="radio" name="${name}" value="${v}" ${value === v ? "checked" : ""}><span>${l}</span></label>`)
          .join("")}
      </div>
      ${error ? `<p class="error">${esc(error)}</p>` : ""}
    </fieldset>`;

  /* ---------- Vista: comprar ---------- */
  let errors = {};

  const validate = (d) => {
    const e = {};
    const b = d.buyer;
    if (b.name.trim().length < 3) e["b-name"] = "Escribe tu nombre completo.";
    if (!EMAIL.test(b.email.trim())) e["b-email"] = "Revisa tu correo, ahí te llegan los boletos.";
    if (b.phone.replace(/\D/g, "").length < 10) e["b-phone"] = "Escribe tu WhatsApp a 10 dígitos.";
    if (!b.member) e["b-member"] = "Elige una opción.";
    if (b.member === "miembro" && !b.chapter.trim()) e["b-chapter"] = "¿De qué capítulo eres?";
    d.guests.forEach((g, i) => {
      if (g.name.trim().length < 3) e[`g${i}-name`] = "Escribe el nombre completo del asistente.";
      if (g.email.trim() && !EMAIL.test(g.email.trim())) e[`g${i}-email`] = "Este correo no se ve bien.";
      if (!g.member) e[`g${i}-member`] = "Elige una opción.";
      if (g.member === "miembro" && !g.chapter.trim()) e[`g${i}-chapter`] = "¿De qué capítulo es?";
    });
    if (!d.privacy) e.privacy = "Necesitamos que aceptes el aviso de privacidad.";
    return e;
  };

  const summaryHtml = (d) => {
    const q = qtyOf(d);
    return `
      <h2 class="panel__title">Resumen</h2>
      <dl class="summary__lines">
        <div><dt>Boletos</dt><dd>${q}</dd></div>
        <div><dt>Precio por boleto</dt><dd>${ph(mxn(PRICE))}</dd></div>
      </dl>
      <div class="summary__total"><span>Total</span><strong>${mxn(q * PRICE)}</strong></div>
      <button type="submit" class="btn btn--red btn--block">Continuar al pago</button>
      <p class="summary__event">${EVENT_LINE}</p>`;
  };

  const renderBuy = (root) => {
    const d = draft();
    const q = qtyOf(d);
    const b = d.buyer;
    const guestStart = d.attends ? 2 : 1;
    root.innerHTML = `
      <div class="page wrap">
        ${crumbs(0)}
        <div class="page__head">
          <h1 class="display page__title" tabindex="-1">Comprar boletos</h1>
          <p class="page__sub">Uno por persona. Cada boleto lleva el nombre de quien va a asistir.</p>
        </div>
        <form class="checkout" id="buy" novalidate>
          <div>
            ${errors._form ? `<p class="formerror" role="alert">${esc(errors._form)}</p>` : ""}
            <section class="panel" aria-labelledby="qty-t">
              <h2 class="panel__title" id="qty-t">¿Cuántos boletos?</h2>
              <div class="qtyrow">
                <div class="stepper">
                  <button type="button" id="qty-minus" data-qty="-1" ${q <= 1 ? "disabled" : ""} aria-label="Quitar un boleto">−</button>
                  <output aria-live="polite" aria-label="Boletos">${q}</output>
                  <button type="button" id="qty-plus" data-qty="1" ${q >= MAX ? "disabled" : ""} aria-label="Agregar un boleto">+</button>
                </div>
                <p class="hint">Hasta ${MAX} por compra · ${ph(mxn(PRICE))} cada uno</p>
              </div>
            </section>

            <section class="panel" aria-labelledby="buyer-t">
              <h2 class="panel__title" id="buyer-t">Tus datos</h2>
              ${field({ id: "b-name", label: "Nombre completo", value: b.name, error: errors["b-name"], attrs: 'autocomplete="name"' })}
              <div class="grid2">
                ${field({ id: "b-email", label: "Correo", type: "email", value: b.email, error: errors["b-email"], attrs: 'autocomplete="email" inputmode="email"' })}
                ${field({ id: "b-phone", label: "WhatsApp", type: "tel", value: b.phone, error: errors["b-phone"], attrs: 'autocomplete="tel-national" inputmode="tel" placeholder="415 123 4567"' })}
              </div>
              ${memberPicker({ name: "b-member", value: b.member, error: errors["b-member"], legend: "¿Eres miembro de BNI?" })}
              ${b.member === "miembro" ? field({ id: "b-chapter", label: "¿De qué capítulo?", value: b.chapter, error: errors["b-chapter"] }) : ""}
              <label class="switch"><input type="checkbox" id="attends" ${d.attends ? "checked" : ""}> Yo también voy al evento</label>
              <p class="hint">${d.attends ? "Tu boleto es el número 1." : "Compras para otras personas; tú no recibes boleto a tu nombre."}</p>
            </section>

            ${d.guests.length ? `
            <section class="panel" aria-labelledby="guests-t">
              <h2 class="panel__title" id="guests-t">${d.attends ? "Tus acompañantes" : "Asistentes"}</h2>
              ${d.guests.map((g, i) => `
                <div class="attendee">
                  <div class="attendee__head"><span class="attendee__n">Boleto ${guestStart + i}</span><span class="attendee__tag">Le llega su boleto si pones su correo</span></div>
                  ${field({ id: `g${i}-name`, label: "Nombre completo", value: g.name, error: errors[`g${i}-name`] })}
                  ${field({ id: `g${i}-email`, label: "Correo", type: "email", value: g.email, error: errors[`g${i}-email`], optional: true, attrs: 'inputmode="email"' })}
                  ${memberPicker({ name: `g${i}-member`, value: g.member, error: errors[`g${i}-member`], legend: "¿Es miembro de BNI?", labels: ["Es miembro", "No es miembro"] })}
                  ${g.member === "miembro" ? field({ id: `g${i}-chapter`, label: "¿De qué capítulo?", value: g.chapter, error: errors[`g${i}-chapter`] }) : ""}
                </div>`).join("")}
            </section>` : ""}

            <section class="panel">
              <div${errors.privacy ? " data-invalid" : ""}>
                <label class="check"><input type="checkbox" id="privacy" ${d.privacy ? "checked" : ""}> <span>Acepto el <span class="link-disabled">aviso de privacidad</span>.</span></label>
                ${errors.privacy ? `<p class="error">${esc(errors.privacy)}</p>` : ""}
              </div>
            </section>
          </div>
          <aside class="panel summary" aria-label="Resumen de la compra">${summaryHtml(d)}</aside>
        </form>
      </div>`;
  };

  const clearError = (input) => {
    const box = input.closest("[data-invalid]");
    if (!box) return;
    box.removeAttribute("data-invalid");
    input.removeAttribute("aria-invalid");
    box.querySelector(".error")?.remove();
  };

  const bindBuy = (root) => {
    const rerender = (focusId) => {
      renderBuy(root);
      if (focusId) document.getElementById(focusId)?.focus();
    };
    root.addEventListener("input", (e) => {
      const t = e.target;
      const d = draft();
      if (!t.id && t.type !== "radio") return;
      const [who, key] = t.type === "radio" ? t.name.split("-") : t.id.split("-");
      if (t.type === "radio") {
        const target = who === "b" ? d.buyer : d.guests[+who.slice(1)];
        target.member = t.value;
        if (t.value !== "miembro") target.chapter = "";
        delete errors[t.name];
        save();
        rerender();
        root.querySelector(`input[name="${t.name}"][value="${t.value}"]`)?.focus();
        return;
      }
      if (t.id === "attends") {
        d.attends = t.checked;
        // mantiene la misma cantidad de boletos al entrar o salir
        if (t.checked) d.guests = d.guests.slice(0, -1);
        else d.guests.push(blankGuest());
        save();
        return rerender("attends");
      }
      if (t.id === "privacy") { d.privacy = t.checked; delete errors.privacy; clearError(t); save(); return; }
      if (errors[t.id]) { delete errors[t.id]; clearError(t); }
      if (who === "b") {
        d.buyer[key] = key === "phone" ? formatPhone(t.value) : t.value;
        if (key === "phone" && t.value !== d.buyer.phone) t.value = d.buyer.phone;
      } else if (who?.startsWith("g")) {
        d.guests[+who.slice(1)][key] = t.value;
      }
      save();
    });
    root.addEventListener("focusout", (e) => {
      const t = e.target;
      if (t.type === "email") { t.value = t.value.trim().toLowerCase(); t.dispatchEvent(new Event("input", { bubbles: true })); }
    });
    root.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-qty]");
      if (!btn) return;
      const d = draft();
      const next = Math.min(MAX, Math.max(1, qtyOf(d) + +btn.dataset.qty));
      const guests = next - (d.attends ? 1 : 0);
      d.guests = guests > d.guests.length ? [...d.guests, ...Array.from({ length: guests - d.guests.length }, blankGuest)] : d.guests.slice(0, guests);
      save();
      rerender(btn.id);
      const again = document.getElementById(btn.id);
      if (again?.disabled) document.getElementById(btn.id === "qty-plus" ? "qty-minus" : "qty-plus")?.focus();
    });
    root.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = draft();
      errors = validate(d);
      if (Object.keys(errors).length) {
        errors._form = "Revisa los datos marcados.";
        rerender();
        root.querySelector("[data-invalid] input")?.focus();
        return;
      }
      errors = {};
      state.pending = buildOrder(d);
      save();
      location.hash = "#/pago";
    });
  };

  const formatPhone = (v) => {
    const d = v.replace(/\D/g, "").slice(-10);
    if (v.replace(/\D/g, "").length > 10) return v; // deja escribir +52 completo
    return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 10)].filter(Boolean).join(" ");
  };

  /* ---------- Vista: pago (simulado) ---------- */
  const renderPay = (root) => {
    // abre con el pedido en curso; si no hay, con la última compra o con datos de ejemplo
    if (!state.pending) {
      const base = state.order || demoOrder();
      state.pending = { code: base.code, buyer: base.buyer, tickets: base.tickets, total: base.total };
      save();
    }
    const o = state.pending;
    const method = state.payMethod || "card";
    root.innerHTML = `
      <div class="page wrap">
        ${crumbs(1)}
        <div class="page__head">
          <h1 class="display page__title" tabindex="-1">Pago</h1>
          <p class="page__sub">En el sitio real este paso lo hace Stripe. Aquí es una simulación: no se cobra nada.</p>
        </div>
        <div class="checkout">
          <div class="payframe">
            <div class="payframe__head">
              <span class="payframe__lock"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>Pago de prueba</span>
              <span>Pedido ${esc(o.code)}</span>
            </div>
            <div class="payframe__body" id="paybody">
              <fieldset class="choice">
                <legend>Forma de pago</legend>
                <div class="methods">
                  <label class="option"><input type="radio" name="method" value="card" ${method === "card" ? "checked" : ""}><span>Tarjeta</span></label>
                  <label class="option"><input type="radio" name="method" value="oxxo" ${method === "oxxo" ? "checked" : ""}><span>Efectivo en OXXO</span></label>
                </div>
              </fieldset>
              <div id="paymethod">${method === "card" ? cardForm(o) : oxxoStart(o)}</div>
            </div>
          </div>
          <aside class="panel summary" aria-label="Resumen">
            <h2 class="panel__title">Tu pedido</h2>
            <dl class="summary__lines">
              ${o.tickets.map((t) => `<div><dt>Boleto ${t.n}</dt><dd>${esc(t.name)}</dd></div>`).join("")}
            </dl>
            <div class="summary__total"><span>Total</span><strong>${mxn(o.total)}</strong></div>
            <a class="btn--text" href="#/comprar">Cambiar datos</a>
          </aside>
        </div>
      </div>`;
  };

  const cardForm = (o, err) => `
    <form id="cardform" novalidate>
      <div class="testcard"><span>Tarjeta de prueba: <strong class="mono">4242 4242 4242 4242</strong></span><button type="button" class="btn btn--small btn--line" data-fill>Llenar</button></div>
      ${err ? `<p class="formerror" role="alert">${esc(err)}</p>` : ""}
      ${field({ id: "cc-num", label: "Número de tarjeta", attrs: 'inputmode="numeric" autocomplete="off" placeholder="1234 1234 1234 1234"' })}
      <div class="grid2">
        ${field({ id: "cc-exp", label: "Vencimiento", attrs: 'inputmode="numeric" autocomplete="off" placeholder="MM/AA"' })}
        ${field({ id: "cc-cvc", label: "CVC", attrs: 'inputmode="numeric" autocomplete="off" placeholder="123"' })}
      </div>
      ${field({ id: "cc-name", label: "Nombre en la tarjeta", value: o.buyer.name, attrs: 'autocomplete="off"' })}
      <button type="submit" class="btn btn--red btn--block">Pagar ${mxn(o.total)}</button>
      <p class="hint" style="margin-top:12px">Para ver un rechazo, usa 4000 0000 0000 0002.</p>
    </form>`;

  const oxxoStart = (o) => `
    <div class="prose" style="gap:14px">
      <p>Te damos una ficha con una referencia. Pagas en cualquier OXXO en efectivo antes de que venza (24 horas) y tus boletos llegan por correo cuando se confirma el pago.</p>
      <button type="button" class="btn btn--red btn--block" data-oxxo>Generar ficha de pago</button>
    </div>`;

  const oxxoSlip = (o) => {
    const ref = (o.code.replace(/\D/g, "") + "93000418275536472").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
    const due = new Date(Date.now() + 864e5).toLocaleString("es-MX", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
    return `
      <div class="oxxo-slip">
        <p><strong>Ficha de pago OXXO</strong> (de prueba)</p>
        <div class="barcode" aria-hidden="true"></div>
        <p class="oxxo-slip__ref">${ref}</p>
        <p>Monto: <strong>${mxn(o.total)}</strong><br>Vence: ${esc(due)}</p>
      </div>
      <p class="hint" style="margin:14px 0">En el sitio real también te mandamos la ficha por correo. Los boletos llegan cuando OXXO confirma el pago, que puede tardar unas horas.</p>
      <button type="button" class="btn btn--red btn--block" data-oxxo-paid>Simular pago en OXXO</button>`;
  };

  const finishPayment = (method) => {
    const o = state.pending;
    state.order = { ...o, method, paidAt: new Date().toISOString() };
    delete state.pending;
    delete state.draft;
    delete state.payMethod;
    save();
    location.hash = "#/listo";
  };

  const bindPay = (root) => {
    root.addEventListener("change", (e) => {
      if (e.target.name !== "method") return;
      state.payMethod = e.target.value;
      save();
      $("#paymethod", root).innerHTML = state.payMethod === "card" ? cardForm(state.pending) : oxxoStart(state.pending);
    });
    root.addEventListener("input", (e) => {
      const t = e.target;
      if (t.id === "cc-num") t.value = t.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})(?=.)/g, "$1 ");
      if (t.id === "cc-exp") { const d = t.value.replace(/\D/g, "").slice(0, 4); t.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; }
      if (t.id === "cc-cvc") t.value = t.value.replace(/\D/g, "").slice(0, 4);
    });
    root.addEventListener("click", (e) => {
      if (e.target.closest("[data-fill]")) {
        $("#cc-num", root).value = "4242 4242 4242 4242";
        $("#cc-exp", root).value = "12/30";
        $("#cc-cvc", root).value = "123";
        $("#cc-name", root).value ||= state.pending.buyer.name;
        $("#cc-name", root).focus();
      }
      if (e.target.closest("[data-oxxo]")) {
        $("#paymethod", root).innerHTML = oxxoSlip(state.pending);
        $("[data-oxxo-paid]", root)?.focus();
      }
      if (e.target.closest("[data-oxxo-paid]")) processing(root, "Confirmando el pago en OXXO…", () => finishPayment("oxxo"));
    });
    root.addEventListener("submit", (e) => {
      if (e.target.id !== "cardform") return;
      e.preventDefault();
      const num = $("#cc-num", root).value.replace(/\D/g, "");
      const exp = $("#cc-exp", root).value;
      const cvc = $("#cc-cvc", root).value;
      const name = $("#cc-name", root).value.trim();
      const bad = num.length !== 16 ? "Revisa el número de tarjeta." : !/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp) ? "Revisa el vencimiento (MM/AA)." : cvc.length < 3 ? "Revisa el CVC." : !name ? "Escribe el nombre como aparece en la tarjeta." : "";
      const again = (msg) => {
        $("#paymethod", root).innerHTML = cardForm(state.pending, msg);
        $("#cc-num", root).focus();
      };
      if (bad) return again(bad);
      processing(root, "Procesando el pago…", () => {
        if (num === "4000000000000002") return again("Tu banco rechazó la tarjeta. No se hizo ningún cargo; prueba con otra.");
        finishPayment("card");
      });
    });
  };

  const processing = (root, msg, done) => {
    const box = $("#paymethod", root);
    box.innerHTML = `<div class="processing" role="status"><span class="spinner" aria-hidden="true"></span>${esc(msg)}</div>`;
    $$(".methods input", root).forEach((i) => (i.disabled = true));
    setTimeout(() => {
      $$(".methods input", root).forEach((i) => (i.disabled = false));
      done();
    }, 1400);
  };

  /* ---------- Vista: confirmación ---------- */
  const renderDone = (root) => {
    const o = currentOrder();
    const others = o.tickets.filter((t) => t.email && t.email !== o.buyer.email).length;
    root.innerHTML = `
      <div class="page wrap">
        ${crumbs(2)}
        <div class="done">
          <div class="done__check" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
          <h1 class="display page__title" tabindex="-1">Listo, ${first(o.buyer.name)}. Ya tienes ${o.tickets.length === 1 ? "tu boleto" : "tus boletos"}.</h1>
          <p class="page__sub">Te enviamos ${plural(o.tickets.length, "boleto", "boletos")} a <strong>${esc(o.buyer.email)}</strong>${others ? `, y ${others === 1 ? "un acompañante recibe el suyo" : `${others} acompañantes reciben el suyo`} en su correo` : ""}.</p>
          <p class="done__meta">Pedido ${esc(o.code)} · ${mxn(o.total)} · ${o.method === "oxxo" ? "OXXO" : "Tarjeta"}</p>
          <div class="done__actions">
            <a class="btn btn--red" href="#/pedido">Ver mis boletos</a>
            <a class="btn btn--line" href="#/correo">Ver el correo que llega</a>
          </div>
        </div>
      </div>`;
  };

  /* ---------- Vista: correo (vista previa) ---------- */
  const renderMail = (root) => {
    const o = currentOrder();
    const n = o.tickets.length;
    root.innerHTML = `
      <div class="page wrap">
        <div class="page__head">
          <h1 class="display page__title" tabindex="-1">El correo que llega</h1>
          <p class="page__sub">Vista previa. En el sample no se envía nada.</p>
        </div>
        <article class="mail" aria-label="Vista previa del correo">
          <dl class="mail__meta">
            <div><dt>De</dt><dd>BNI Nexo San Miguel &lt;boletos@${ph("[dominio]")}&gt;</dd></div>
            <div><dt>Para</dt><dd>${esc(o.buyer.email)}</dd></div>
            <div><dt>Asunto</dt><dd class="mail__subject">${n === 1 ? "Tu boleto" : `Tus ${n} boletos`} · ${ph("[Nombre del evento]")}</dd></div>
          </dl>
          <div class="mail__attach"><span class="chip"><span class="chip__pdf">PDF</span>boletos-nexo-san-miguel.pdf</span></div>
          <div class="mail__canvas">
            <div class="email">
              <div class="email__head">
                <span class="lockup"><svg class="lockup__mark" viewBox="120 165 885 366" aria-hidden="true"><use href="#bni"/></svg><span class="lockup__name">Nexo San Miguel</span></span>
              </div>
              <div class="email__body">
                <h2>${n === 1 ? "Aquí está tu boleto" : "Aquí están tus boletos"}</h2>
                <p>Hola, ${first(o.buyer.name)}:</p>
                <p>Tu pago está confirmado. Cada boleto tiene su propio código QR para la entrada; también van en el PDF adjunto.</p>
                <div class="email__tickets">
                  ${o.tickets.map((t) => `<div class="email__ticket"><div class="qr">${qrSvg(ticketUrl(t), `QR del boleto de ${t.name}`)}</div><div><strong>${esc(t.name)}</strong><span>${esc(t.code)}</span></div></div>`).join("")}
                </div>
                <div class="email__info">
                  <strong>${ph("[Nombre del evento]")}</strong><br>
                  ${ph("[Fecha]")}, ${ph("[hora]")}<br>
                  ${ph("[Lugar]")}, ${ph("[Dirección]")}, San Miguel de Allende
                </div>
                <p>Total pagado: ${mxn(o.total)}</p>
                <a class="btn btn--red email__btn" href="#/pedido">Ver mis boletos</a>
                <p class="hint">Desde ese enlace puedes cambiar el nombre de un asistente si ya no puede ir.</p>
              </div>
              <div class="email__foot">BNI Nexo San Miguel · ${ph("[contacto]")}<br>Recibiste este correo porque compraste boletos en ${ph("[dominio]")}.</div>
            </div>
          </div>
        </article>
        <p class="mail-note">Si pusiste el correo de un acompañante, a esa persona le llega un correo igual, solo con su boleto.</p>
      </div>`;
  };

  /* ---------- Vista: mis boletos ---------- */
  let renaming = null;
  const renderOrder = (root) => {
    const o = currentOrder();
    root.innerHTML = `
      <div class="page wrap" style="max-width:760px">
        <div class="page__head">
          <h1 class="display page__title" tabindex="-1">Mis boletos</h1>
          <p class="page__sub">Pedido de ${esc(o.buyer.name)} · ${plural(o.tickets.length, "boleto", "boletos")} · ${mxn(o.total)}</p>
        </div>
        <ol class="tickets">
          ${o.tickets.map((t, i) => `
            <li>
              <div class="tickets__head"><span class="tickets__name">${t.n}. ${esc(t.name)}</span><span class="tickets__code">${esc(t.code)}</span></div>
              <p class="tickets__meta">${memberLine(t)} · <span class="status">Pagado</span></p>
              ${renaming === i ? `
                <form class="rename" data-rename="${i}">
                  ${field({ id: "rn-name", label: "Nombre de quien va a ir", value: "" })}
                  ${field({ id: "rn-email", label: "Su correo", type: "email", optional: true, attrs: 'inputmode="email"' })}
                  <div class="tickets__actions"><button class="btn btn--small btn--red">Cambiar nombre</button><button type="button" class="btn btn--small btn--line" data-cancel>Cancelar</button></div>
                </form>` : `
                <div class="tickets__actions">
                  <a class="btn btn--small btn--red" href="#/boleto/${t.n}">Ver boleto</a>
                  <button type="button" class="btn btn--small btn--line" data-edit="${i}">Cambiar nombre</button>
                </div>`}
            </li>`).join("")}
        </ol>
        <p class="hint" style="margin-top:18px">Al cambiar el nombre, el boleto anterior deja de servir y se genera uno nuevo para la otra persona.</p>
      </div>`;
  };
  const bindOrder = (root) => {
    root.addEventListener("click", (e) => {
      const edit = e.target.closest("[data-edit]");
      if (edit) { renaming = +edit.dataset.edit; renderOrder(root); $("#rn-name", root)?.focus(); }
      if (e.target.closest("[data-cancel]")) { renaming = null; renderOrder(root); }
    });
    root.addEventListener("submit", (e) => {
      const f = e.target.closest("[data-rename]");
      if (!f) return;
      e.preventDefault();
      const name = $("#rn-name", root).value.trim();
      const email = $("#rn-email", root).value.trim().toLowerCase();
      if (name.length < 3 || (email && !EMAIL.test(email))) {
        f.querySelector(".field").setAttribute("data-invalid", "");
        $("#rn-name", root).focus();
        return toast(name.length < 3 ? "Escribe el nombre completo." : "Revisa el correo.");
      }
      if (!state.order) state.order = demoOrder();
      const t = state.order.tickets[+f.dataset.rename];
      t.name = name; t.email = email; t.member = "invitado"; t.chapter = "";
      t.code = t.code.replace(/-(\d+)(?:R\d+)?$/, (m, d) => `-${d}R${(Number((m.match(/R(\d+)/) || [])[1]) || 0) + 1}`);
      renaming = null;
      save();
      renderOrder(root);
      toast(email ? `Listo. Le enviamos el boleto a ${name}.` : `Listo. El boleto ahora es de ${name}.`);
    });
  };

  /* ---------- Vista: boleto ---------- */
  const renderTicket = (root, n, params) => {
    const o = currentOrder();
    let t = o.tickets.find((x) => x.n === n);
    const scanned = params.get("c");
    if (scanned) t = { n, code: scanned, name: params.get("n") || "", member: params.get("m") || "", chapter: params.get("ch") || "" };
    if (!t) t = o.tickets[0];
    root.innerHTML = `
      <div class="page wrap ticketpage">
        <h1 class="display page__title" tabindex="-1" style="text-align:center">${scanned ? "Boleto" : "Tu boleto"}</h1>
        ${scanned ? `<p class="valid">Boleto válido (sample)</p>` : ""}
        <article class="ticket" aria-label="Boleto de ${esc(t.name)}">
          <div class="ticket__top">
            <span class="ticket__brand"><svg viewBox="120 165 885 366" aria-hidden="true"><use href="#bni"/></svg><span>Nexo San Miguel</span></span>
            <span class="ticket__adm">Admite 1</span>
          </div>
          <p class="ticket__event display">${ph("[Nombre del evento]")}</p>
          <div class="ticket__details">
            <div><span class="ticket__label">Asistente</span><span class="ticket__value">${esc(t.name)}</span></div>
            <div class="ticket__row">
              <div><span class="ticket__label">Cuándo</span><span class="ticket__value">${ph("[Fecha]")}, ${ph("[hora]")}</span></div>
              <div><span class="ticket__label">Boleto</span><span class="ticket__value">${t.n} de ${scanned ? "—" : o.tickets.length}</span></div>
            </div>
            <div><span class="ticket__label">Dónde</span><span class="ticket__value">${ph("[Lugar]")}, San Miguel de Allende</span></div>
            <div><span class="ticket__label">Tipo</span><span class="ticket__value">${memberLine(t)}</span></div>
          </div>
          <div class="ticket__tear"></div>
          <div class="ticket__qr">${qrSvg(ticketUrl(t), `Código QR del boleto de ${t.name}`)}</div>
          <p class="ticket__value mono" style="text-align:center;margin-top:10px">${esc(t.code)}</p>
          <p class="ticket__foot">Enséñalo en la entrada, en el celular o impreso.</p>
        </article>
        <div class="ticketpage__actions">
          <button type="button" class="btn btn--small btn--line" data-print>Guardar o imprimir</button>
          <a class="btn btn--small btn--red" href="#/pedido">Mis boletos</a>
        </div>
        <p class="hint" style="text-align:center;max-width:46ch">Prueba: escanea el QR con otro celular y se abre este mismo boleto.</p>
      </div>`;
    $("[data-print]", root)?.addEventListener("click", () => window.print());
  };

  /* ---------- Router ---------- */
  const app = $("#app");
  const landing = $('[data-view="inicio"]');
  let view = document.createElement("div");
  app.append(view);

  const routes = {
    comprar: (r) => { renderBuy(r); bindBuy(r); },
    pago: (r) => { renderPay(r); bindPay(r); },
    listo: renderDone,
    correo: renderMail,
    pedido: (r) => { renaming = null; renderOrder(r); bindOrder(r); },
    boleto: null,
  };

  const route = () => {
    const raw = location.hash;
    if (!raw.startsWith("#/") || raw === "#/") {
      view.remove();
      landing.hidden = false;
      document.body.dataset.view = "inicio";
      $$("[data-hide-on]").forEach((el) => (el.hidden = false));
      if (raw.length > 1 && !raw.startsWith("#/")) document.getElementById(raw.slice(1))?.scrollIntoView();
      else if (raw === "#/") window.scrollTo(0, 0);
      return;
    }
    const [path, query = ""] = raw.slice(2).split("?");
    const [name, arg] = path.split("/");
    landing.hidden = true;
    const fresh = document.createElement("div");
    fresh.className = "view-enter";
    view.replaceWith(fresh);
    view = fresh;
    if (!view.isConnected) app.append(view);
    document.body.dataset.view = name;
    if (name === "boleto") renderTicket(view, Number(arg) || 1, new URLSearchParams(query));
    else if (routes[name]) routes[name](view);
    else { location.replace("#/"); return; }
    window.scrollTo(0, 0);
    $("h1", view)?.focus({ preventScroll: true });
    $$("[data-hide-on]").forEach((el) => (el.hidden = el.dataset.hideOn.split(" ").includes(name)));
  };
  window.addEventListener("hashchange", route);

  // landing: QR de muestra en el boleto de la portada
  $$("[data-qr]").forEach((el) => (el.innerHTML = qrSvg(el.dataset.qr)));

  /* ---------- Recorrido ---------- */
  const tour = $("#tour");
  $("[data-open-tour]").addEventListener("click", () => (tour.showModal ? tour.showModal() : tour.setAttribute("open", "")));
  tour.addEventListener("click", (e) => {
    if (e.target === tour) tour.close();
    if (e.target.closest("a")) tour.close();
    if (e.target.closest("[data-reset]")) {
      state = {};
      save();
      errors = {};
      tour.close();
      location.hash = "#/";
      toast("Listo, el sample empieza de cero.");
    }
  });

  route();
})();
