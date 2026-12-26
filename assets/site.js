/* Agro TVXP - site estático (GitHub Pages). Sem dependências externas. */
(function () {
  "use strict";
  var WHATS = "5585997127121";
  var DESTINO = "593b7bb490629ddfa98e533618f72f52";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- rastreamento (UTM, landing, referrer) ---------- */
  var KEY = "agrotvxp_utm";
  var UTMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  function vazio() { var o = { landing_url: "", referrer: "" }; UTMS.forEach(function (k) { o[k] = ""; }); return o; }
  function lerCookie() {
    var c = document.cookie.split("; ").filter(function (x) { return x.indexOf(KEY + "=") === 0; })[0];
    if (!c) { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
    return decodeURIComponent(c.slice(KEY.length + 1));
  }
  function capturar() {
    var atual = vazio(), bruto = lerCookie();
    if (bruto) { try { atual = Object.assign(vazio(), JSON.parse(bruto)); } catch (e) {} }
    var p = new URLSearchParams(location.search);
    var temUtm = UTMS.some(function (k) { return (p.get(k) || "").trim() !== ""; });
    var s = Object.assign({}, atual, { landing_url: atual.landing_url || location.href, referrer: atual.referrer || document.referrer || "" });
    if (temUtm) UTMS.forEach(function (k) { s[k] = (p.get(k) || "").trim(); });
    var txt = JSON.stringify(s);
    document.cookie = KEY + "=" + encodeURIComponent(txt) + "; path=/; max-age=7776000; SameSite=Lax; Secure";
    try { localStorage.setItem(KEY, txt); } catch (e) {}
    return s;
  }
  function lerRastreio() { var b = lerCookie(); if (!b) return capturar(); try { return Object.assign(vazio(), JSON.parse(b)); } catch (e) { return capturar(); } }
  function horarioFortaleza() {
    return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Fortaleza", dateStyle: "short", timeStyle: "medium" }).format(new Date()) + " (Fortaleza/Brasília, UTC-3)";
  }
  capturar();

  /* ---------- menu do celular ---------- */
  var menuBtn = $(".menu-btn"), mobileNav = $(".mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var aberto = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", aberto ? "false" : "true");
      mobileNav.hidden = aberto;
    });
  }

  /* ---------- conta da área ---------- */
  var areaNum = $("#area-ha");
  if (areaNum) {
    var sec = areaNum.closest("section");
    var rows = $$(".range-row", sec);
    var areaRange = $('input[type="range"]', rows[0]);
    var taxaNum = $("#taxa"), taxaRange = $('input[type="range"]', rows[1]);
    var TANQUES = { T100: 100, T70P: 70, T55: 50, T25P: 20 };
    var FAIXA = { T70P: 11 };
    var radios = $$('input[name="tanque"]', sec);
    var escolhido = "T70P";
    radios.forEach(function (r) {
      var nome = $("b", r.closest("label")).textContent.trim();
      r.value = nome;
      if (r.checked) escolhido = nome;
      r.addEventListener("change", function () { if (r.checked) { escolhido = nome; atualizar(); } });
    });
    var resumo = $$("p", sec).filter(function (p) { return /litros de calda/.test(p.textContent); })[0];
    var botao = $$("a.btn", sec).filter(function (a) { return /Pedir proposta/.test(a.textContent); })[0];
    var fig = $("figure svg", sec), figTxt = $("figcaption b", sec);
    var contatoBase = botao ? botao.getAttribute("href").split("?")[0] : "contato/";
    var fmt = function (n) { return n.toLocaleString("pt-BR"); };
    var clamp = function (v, a, b, d) { v = Math.round(+v); return isFinite(v) && v > 0 ? Math.min(b, Math.max(a, v)) : d; };
    function atualizar(origem) {
      var area = clamp(areaNum.value, 1, 2000, 50), taxa = clamp(taxaNum.value, 5, 60, 10);
      if (origem !== areaNum) areaNum.value = area;
      if (origem !== taxaNum) taxaNum.value = taxa;
      areaRange.value = area; taxaRange.value = taxa;
      var litros = area * taxa, contas = {};
      Object.keys(TANQUES).forEach(function (k) { contas[k] = Math.ceil(litros / TANQUES[k]); });
      var maior = Math.max.apply(null, Object.keys(contas).map(function (k) { return contas[k]; }));
      $$(".tank", sec).forEach(function (l) {
        var nome = $("b", l).textContent.trim();
        $("span", l).textContent = fmt(contas[nome]);
        $("i", l).style.width = Math.max(4, Math.round(contas[nome] / maior * 100)) + "%";
      });
      var n = contas[escolhido];
      if (resumo) resumo.textContent = fmt(area) + " ha a " + fmt(taxa) + " L/ha pedem " + fmt(litros) + " litros de calda. Com o " + escolhido + ", " + (n === 1 ? "é 1 tanque" : "são " + fmt(n) + " tanques") + ".";
      if (botao) {
        var interesse = escolhido === "T70P" ? "DJI Agras T70P" : "DJI Agras " + escolhido;
        botao.textContent = "Pedir proposta do " + escolhido;
        botao.setAttribute("href", contatoBase + "?interesse=" + encodeURIComponent(interesse) + "#formulario");
      }
      if (fig && FAIXA[escolhido]) {
        var passadas = Math.ceil(100 / FAIXA[escolhido]);
        $$("path", fig).filter(function (p) { return p.getAttribute("opacity"); }).forEach(function (p, i) { p.style.display = i < passadas ? "" : "none"; });
        if (figTxt) figTxt.textContent = "1 hectare visto de cima: " + passadas + " passadas do " + escolhido;
      }
    }
    [[areaNum, areaRange], [taxaNum, taxaRange]].forEach(function (par) {
      par[0].addEventListener("input", function () { if (par[0].value !== "") { par[1].value = par[0].value; } });
      par[0].addEventListener("change", function () { atualizar(); });
      par[1].addEventListener("input", function () { par[0].value = par[1].value; atualizar(); });
    });
    atualizar();
  }

  /* ---------- filtros do portfólio ---------- */
  var filtros = $(".filters");
  if (filtros) {
    var mapa = { "Todos": null, "Grandes áreas": "Grandes áreas", "Médias e grandes": "Médias e grandes lavouras", "Relevo e plantio fechado": "Relevo e plantio fechado", "Pequenas áreas": "Pequenas áreas e pomares", "Mapeamento": "Enxergar a lavoura" };
    $$("button", filtros).forEach(function (b) {
      b.addEventListener("click", function () {
        $$("button", filtros).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        var alvo = mapa[b.textContent.trim()];
        $$(".portfolio-card").forEach(function (c) {
          var k = $(".kicker", c);
          c.hidden = !(alvo === null || alvo === undefined || (k && k.textContent.trim() === alvo));
        });
      });
    });
  }

  /* ---------- formulário de cotação (FormSubmit) ---------- */
  var form = $("#pedido-form");
  if (form) {
    var f = {
      name: $("#name"), email: $("#email"), phone: $("#phone"), interest: $("#interest"),
      farm: $("#farm"), area: $("#area"), message: $("#message"), website: $("#website")
    };
    var bilhete = $(".bilhete pre");
    var zapBilhete = $(".bilhete a.btn");
    var zapDireto = $(".bilhete .note a");
    var botaoEnviar = $('button[type="submit"]', form);
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    var interesseUrl = new URLSearchParams(location.search).get("interesse");
    if (interesseUrl && f.interest) {
      $$("option", f.interest).forEach(function (o) { if (o.value === interesseUrl) f.interest.value = interesseUrl; });
    }

    function digitos(s) { return (s || "").replace(/\D/g, ""); }
    function mascara(s) {
      var d = digitos(s).slice(0, 11);
      if (d.length <= 2) return d.length ? "(" + d : "";
      if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
      if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
      return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
    }
    function textoPedido() {
      var L = ["Olá, vim pelo site Agro TVXP e quero uma proposta.", "",
        "Nome: " + (f.name.value.trim() || "não informado"),
        "E-mail: " + (f.email.value.trim() || "não informado"),
        "Celular/WhatsApp: " + (f.phone.value.trim() || "não informado"),
        "Interesse: " + (f.interest.value || "orçamento")];
      if (f.farm && f.farm.value.trim()) L.push("Fazenda / empresa: " + f.farm.value.trim());
      if (f.area && f.area.value.trim()) L.push("Área: " + f.area.value.trim() + " ha");
      if (f.message && f.message.value.trim()) L.push("Mensagem: " + f.message.value.trim());
      return L.join("\n");
    }
    function linkZap() { return "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(textoPedido()); }
    function atualizarBilhete() {
      if (bilhete) bilhete.textContent = textoPedido();
      var l = linkZap();
      if (zapBilhete) zapBilhete.href = l;
      if (zapDireto) zapDireto.href = l;
    }
    form.addEventListener("input", function (e) {
      if (e.target === f.phone) f.phone.value = mascara(f.phone.value);
      atualizarBilhete();
    });
    form.addEventListener("change", atualizarBilhete);
    atualizarBilhete();

    var erro = $(".error", form);
    if (!erro) { erro = document.createElement("p"); erro.className = "error"; erro.hidden = true; botaoEnviar.parentNode.insertBefore(erro, botaoEnviar); }
    function mostrarErro(t) { erro.textContent = t; erro.hidden = !t; }

    if (zapBilhete) zapBilhete.addEventListener("click", function (e) {
      if (!EMAIL_RE.test(f.email.value.trim())) { e.preventDefault(); mostrarErro("Informe um e-mail válido para pedir a cotação."); f.email.focus(); return; }
      if (!form.reportValidity()) e.preventDefault();
    });

    function validar() {
      if (f.website && f.website.value.trim()) return "Não foi possível enviar o pedido.";
      var nome = f.name.value.trim();
      if (nome.length < 2 || nome.length > 120) return "Informe o nome.";
      if (!EMAIL_RE.test(f.email.value.trim()) || f.email.value.length > 160) return "Informe um e-mail válido.";
      var d = digitos(f.phone.value);
      if (d.length < 10 || d.length > 11) return "Informe o celular ou WhatsApp com DDD.";
      if (f.farm && f.farm.value.trim().length > 160) return "O nome da fazenda ou empresa está longo demais.";
      if (f.area && f.area.value.trim() && !/^\d{1,6}([.,]\d{1,2})?$/.test(f.area.value.trim())) return "Informe a área em hectares com números.";
      if (!f.interest.value) return "Selecione o interesse.";
      if (f.message && f.message.value.trim().length > 4000) return "A mensagem está longa demais.";
      return null;
    }

    function sucesso(enviado) {
      var grid = form.closest(".pedido-grid") || form.parentNode;
      var box = document.createElement("div");
      box.className = "success"; box.id = "formulario";
      var h = document.createElement("h2"); h.textContent = "Pedido recebido";
      var p = document.createElement("p");
      p.textContent = enviado
        ? "A Agro TVXP recebeu o seu pedido de orçamento. Se quiser adiantar a conversa, fale agora no WhatsApp com o pedido já preenchido."
        : "Não conseguimos confirmar o envio do e-mail agora. Continue no WhatsApp para a Agro TVXP receber o pedido na hora.";
      var a = document.createElement("a"); a.className = "btn gold"; a.href = linkZap(); a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = "Continuar no WhatsApp";
      box.appendChild(h); box.appendChild(p); box.appendChild(a);
      if (grid.classList.contains("pedido-grid")) { grid.innerHTML = ""; grid.appendChild(box); }
      else { form.replaceWith(box); }
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (!EMAIL_RE.test(f.email.value.trim())) { mostrarErro("Informe um e-mail válido para pedir a cotação."); f.email.focus(); return; }
      var v = validar();
      if (v) { mostrarErro(v); if (/fazenda|hectares|mensagem/.test(v)) { var det = $(".optional-details", form); if (det) det.open = true; } return; }
      mostrarErro("");
      botaoEnviar.disabled = true; botaoEnviar.textContent = "Enviando...";
      var t = lerRastreio();
      var dados = {
        nome: f.name.value.trim(),
        email: f.email.value.trim(),
        celular: f.phone.value,
        interesse: f.interest.value,
        fazenda: f.farm ? f.farm.value.trim() : "",
        area_ha: f.area ? f.area.value.trim() : "",
        mensagem: f.message ? f.message.value.trim() : "",
        enviado_em: horarioFortaleza(),
        url_atual: location.href,
        url_origem: t.landing_url,
        referrer: t.referrer,
        utm_source: t.utm_source, utm_medium: t.utm_medium, utm_campaign: t.utm_campaign, utm_term: t.utm_term, utm_content: t.utm_content,
        user_agent: navigator.userAgent,
        tela: screen.width + " x " + screen.height,
        viewport: innerWidth + " x " + innerHeight,
        contato_imediato: "E-mail: " + f.email.value.trim() + " | Celular/WhatsApp: " + f.phone.value,
        _subject: "URGENTE UMA VENDA - " + f.name.value.trim(),
        _template: "table",
        _captcha: "false",
        _replyto: f.email.value.trim()
      };
      fetch("https://formsubmit.co/ajax/" + DESTINO, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(dados)
      }).then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          var ok = res.ok && res.j && (res.j.success === true || res.j.success === "true");
          if (ok) { sucesso(true); return; }
          var msg = res.j && res.j.message ? String(res.j.message) : "";
          if (/activat|confirm/i.test(msg)) { sucesso(false); return; }
          throw new Error(msg || "falha");
        })
        .catch(function () {
          mostrarErro("Não foi possível enviar o e-mail agora. Confira a conexão ou fale no WhatsApp.");
          botaoEnviar.disabled = false; botaoEnviar.textContent = "Solicitar orçamento";
        });
    });
  }
})();
