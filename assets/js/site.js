/* =========================================================
   WIDEN E-COMMERCE · site.js
   JavaScript puro. Única dependência: Lenis (rolagem suave).
   ========================================================= */

/* ---------- CONFIGURAÇÃO (preencher aqui) ---------- */
// URL que recebe o POST em JSON do formulário. Enquanto não for uma URL http(s), o envio cai direto no WhatsApp.
const WEBHOOK_URL = "[INSERIR WEBHOOK]";
// Número usado em todos os links de WhatsApp do site
const WHATSAPP = "5527996971809";
// Rastreamento: deixe vazio o que ainda não existe; nada é carregado sem ID.
const GA4_ID = "";                 // ex.: "G-XXXXXXXXXX"
const ADS_ID = "";                 // ex.: "AW-123456789"
const ADS_ROTULO_FORM = "";        // rótulo de conversão do Google Ads para o formulário
const ADS_ROTULO_WHATS = "";       // rótulo de conversão do Google Ads para o clique no WhatsApp
const META_PIXEL_ID = "102687726169223"; // Pixel da Meta (o mesmo do site atual)

(function () {
  "use strict";

  // avisa o script do <head> que o JS carregou (senão ele desliga o movimento)
  window.__ok = true;

  const html = document.documentElement;
  const temMovimento = () => html.classList.contains("motion");
  const ponteiroFino = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* =======================================================
     RASTREAMENTO (Google Tag + Pixel da Meta)
     ======================================================= */
  function carregarScript(src) {
    const s = document.createElement("script");
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  if (GA4_ID || ADS_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    if (GA4_ID) window.gtag("config", GA4_ID);
    if (ADS_ID) window.gtag("config", ADS_ID);
    carregarScript("https://www.googletagmanager.com/gtag/js?id=" + (GA4_ID || ADS_ID));
  }

  if (META_PIXEL_ID) {
    /* código-padrão do Pixel da Meta */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");
  }

  // dispara conversões: tipo "lead" (formulário) ou "whatsapp" (clique)
  function rastrear(tipo, extra) {
    try {
      if (window.gtag) {
        if (tipo === "lead") {
          window.gtag("event", "generate_lead", extra || {});
          if (ADS_ID && ADS_ROTULO_FORM) window.gtag("event", "conversion", { send_to: ADS_ID + "/" + ADS_ROTULO_FORM });
        } else {
          window.gtag("event", "contact", { method: "whatsapp" });
          if (ADS_ID && ADS_ROTULO_WHATS) window.gtag("event", "conversion", { send_to: ADS_ID + "/" + ADS_ROTULO_WHATS });
        }
      }
      if (window.fbq) window.fbq("track", tipo === "lead" ? "Lead" : "Contact");
    } catch (e) { /* rastreamento nunca pode quebrar o site */ }
  }

  document.addEventListener("click", (ev) => {
    const a = ev.target.closest('[data-conversao="whatsapp"]');
    if (a) rastrear("whatsapp");
  });

  /* =======================================================
     ROLAGEM SUAVE (Lenis) + ÂNCORAS
     ======================================================= */
  let lenis = null;
  if (temMovimento() && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.12, smoothWheel: true, syncTouch: false });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  const TOPO = 84; // altura do cabeçalho fixo

  // Para o formulário: centraliza na área visível abaixo do cabeçalho.
  // Se ele for mais alto que a tela, alinha o topo dele logo abaixo do cabeçalho.
  function offsetCentralizado(el) {
    const livre = window.innerHeight - TOPO;
    const sobra = livre - el.offsetHeight;
    return -(TOPO + Math.max(16, sobra / 2));
  }

  function irPara(alvo, offset = -TOPO) {
    if (lenis) lenis.scrollTo(alvo, { offset, duration: 1.3 });
    else {
      const y = alvo === 0 ? 0 : alvo.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: y, behavior: temMovimento() ? "smooth" : "auto" });
    }
  }

  document.addEventListener("click", (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id === "#" || id.length < 2) return;
    let alvo = id === "#inicio" ? 0 : document.getElementById(id.slice(1));
    if (alvo === null) return;
    ev.preventDefault();
    fecharMenu();
    // os CTAs de "#contato" vão direto ao formulário, e não ao topo da seção
    const form = id === "#contato" && document.getElementById("form-contato");
    if (form) alvo = form;
    irPara(alvo, form ? offsetCentralizado(form) : -TOPO);
    history.pushState(null, "", id);
    // leva o foco junto, para quem navega por teclado
    if (alvo !== 0) {
      alvo.setAttribute("tabindex", "-1");
      alvo.focus({ preventScroll: true });
    }
  });

  /* =======================================================
     CABEÇALHO + MENU
     ======================================================= */
  const topo = $("[data-topo]");
  const menu = $("#menu");
  const botaoMenu = $(".hamburguer");

  function atualizarTopo() {
    topo.classList.toggle("compacto", window.scrollY > 40);
  }
  atualizarTopo();
  window.addEventListener("scroll", atualizarTopo, { passive: true });

  function fecharMenu() {
    if (!menu.classList.contains("aberto")) return;
    menu.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
    botaoMenu.setAttribute("aria-label", "Abrir menu");
    if (lenis) lenis.start();
  }
  botaoMenu.addEventListener("click", () => {
    const abrir = !menu.classList.contains("aberto");
    menu.classList.toggle("aberto", abrir);
    botaoMenu.setAttribute("aria-expanded", String(abrir));
    botaoMenu.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
    if (lenis) abrir ? lenis.stop() : lenis.start();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && menu.classList.contains("aberto")) {
      fecharMenu();
      botaoMenu.focus();
    }
  });

  /* =======================================================
     ABERTURA
     ======================================================= */
  if (html.classList.contains("com-abertura") && temMovimento()) {
    if (lenis) lenis.stop();
    setTimeout(() => { if (lenis) lenis.start(); }, 1300);
    setTimeout(() => {
      const ab = $(".abertura");
      if (ab) ab.remove();
    }, 2400);
  }
  // libera a entrada do cabeçalho no próximo quadro
  requestAnimationFrame(() => html.classList.add("pronto"));

  /* =======================================================
     DIVISÃO DE TEXTO
     ======================================================= */
  // Títulos [data-split]: cada palavra numa máscara; preserva <em>, <mark> e <br>
  function dividirPalavras(el) {
    let i = 0;
    const percorrer = (no) => {
      Array.from(no.childNodes).forEach((filho) => {
        if (filho.nodeType === 3) {
          const partes = filho.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          partes.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "w";
            const wi = document.createElement("span");
            wi.className = "wi";
            wi.style.setProperty("--i", i++);
            wi.textContent = p;
            w.appendChild(wi);
            frag.appendChild(w);
          });
          no.replaceChild(frag, filho);
        } else if (filho.nodeType === 1 && filho.tagName !== "BR") {
          percorrer(filho);
        }
      });
    };
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    percorrer(el);
    // leitores de tela leem o aria-label, não as palavras soltas
    $$(".w", el).forEach((w) => w.setAttribute("aria-hidden", "true"));
  }
  $$("[data-split]").forEach(dividirPalavras);

  // Parágrafo [data-acender]: palavras acendem em cascata
  $$("[data-acender]").forEach((el) => {
    const palavras = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    palavras.forEach((p, i) => {
      const s = document.createElement("span");
      s.className = "ac";
      s.style.setProperty("--i", i);
      s.textContent = p;
      el.appendChild(s);
      if (i < palavras.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  // índices para cascatas
  $$('[data-anim="lista"]').forEach((ul) => $$("li", ul).forEach((li, i) => li.style.setProperty("--i", i)));
  $$('[data-anim="form"]').forEach((f) => $$(":scope > .campo, :scope > .btn-enviar, :scope > .form-aviso", f).forEach((c, i) => c.style.setProperty("--i", i)));
  $$('[data-anim="chips"]').forEach((ul) => $$(":scope > li", ul).forEach((li, i) => li.style.setProperty("--i", i)));
  $$('[data-anim="case"]').forEach((c, i) => c.style.setProperty("--d", (i % 3) * 0.1 + "s"));
  $$('[data-anim="duvida"]').forEach((d, i) => d.style.setProperty("--d", (i % 2) * 0.14 + Math.floor(i / 2) * 0.08 + "s"));

  /* =======================================================
     FAIXAS DE LOGOS (plataformas e clientes): duplica para o loop infinito
     ======================================================= */
  $$(".trilho-logos").forEach((trilho) => {
    Array.from(trilho.children).forEach((img) => {
      const c = img.cloneNode(true);
      c.alt = "";
      c.setAttribute("aria-hidden", "true");
      trilho.appendChild(c);
    });
  });

  /* =======================================================
     MAPA DO BRASIL EM PONTOS
     ======================================================= */
  // contorno aproximado do Brasil (0–100); os pontos dentro dele formam o mapa
  const contorno = [[30,6],[38,3],[46,4],[52,9],[58,8],[63,13],[70,14],[76,18],[84,21],[92,26],[98,32],[97,38],[91,44],[88,52],[86,60],[80,66],[74,70],[70,77],[64,82],[60,88],[55,94],[50,99],[46,95],[49,88],[45,82],[42,76],[40,70],[35,64],[30,60],[24,57],[19,52],[12,50],[5,45],[2,38],[6,31],[11,27],[16,22],[21,16],[26,12]];
  function dentro(x, y) {
    let d = false;
    for (let i = 0, j = contorno.length - 1; i < contorno.length; j = i++) {
      const [xi, yi] = contorno[i], [xj, yj] = contorno[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
    }
    return d;
  }
  // posições aproximadas das 26 capitais + DF
  const capitais = [[20,20],[33,12],[46,10],[56,14],[63,18],[70,20],[80,24],[90,30],[94,35],[93,40],[90,46],[86,52],[82,58],[76,64],[70,69],[62,74],[56,82],[50,90],[60,60],[54,50],[44,46],[36,40],[26,36],[14,36],[40,60],[64,40],[48,30]];
  const mapa = $("[data-mapa]");
  if (mapa) {
    const ns = "http://www.w3.org/2000/svg";
    const passo = 3.6;
    for (let y = 2; y < 100; y += passo) {
      for (let x = 1; x < 100; x += passo) {
        if (!dentro(x, y)) continue;
        const c = document.createElementNS(ns, "circle");
        c.setAttribute("cx", x.toFixed(1));
        c.setAttribute("cy", y.toFixed(1));
        c.setAttribute("r", "1.15");
        mapa.appendChild(c);
      }
    }
    capitais.forEach(([x, y]) => {
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", x);
      c.setAttribute("cy", y);
      c.setAttribute("r", "1.9");
      c.setAttribute("class", "capital");
      c.style.opacity = temMovimento() ? "0" : "1";
      mapa.appendChild(c);
    });
  }
  function acenderMapa() {
    if (!mapa) return;
    const pontos = $$("circle:not(.capital)", mapa);
    const caps = $$("circle.capital", mapa);
    caps.forEach((c, i) => {
      setTimeout(() => {
        c.style.transition = "opacity .4s";
        c.style.opacity = "1";
        // acende os pontos vizinhos da capital
        const cx = +c.getAttribute("cx"), cy = +c.getAttribute("cy");
        pontos.forEach((p) => {
          const dx = +p.getAttribute("cx") - cx, dy = +p.getAttribute("cy") - cy;
          if (dx * dx + dy * dy < 40) p.classList.add("aceso");
        });
      }, temMovimento() ? 500 + i * 90 : 0);
    });
  }

  /* =======================================================
     CONTADORES
     ======================================================= */
  function contar(el) {
    const fim = parseInt(el.dataset.contar, 10);
    const pre = el.dataset.prefixo || "";
    if (!temMovimento()) { el.textContent = pre + fim; return; }
    const dur = 1600;
    const t0 = performance.now();
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = pre + Math.round(fim * e);
      if (p < 1) requestAnimationFrame(passo);
    };
    el.textContent = pre + "0";
    requestAnimationFrame(passo);
  }

  /* =======================================================
     OBSERVADOR DE ENTRADA (uma vez por elemento)
     ======================================================= */
  // as peças do hero começam fora da tela (não dá para observar): entram junto com o hero
  const alvos = $$('[data-anim], [data-split], [data-acender], mark[data-marca], [data-contar], .cta-final').filter((el) => el.dataset.anim !== "hero");

  function entrar(el) {
    el.classList.add("is-in");
    if (el.hasAttribute("data-contar")) contar(el);
    if (el.classList.contains("b-mapa")) acenderMapa();
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        entrar(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -6% 0px" });
    alvos.forEach((el) => io.observe(el));
  } else {
    alvos.forEach(entrar);
  }

  // hero: grade de fundo e peças do visual
  const hero = $("[data-hero]");
  requestAnimationFrame(() => {
    if (!hero) return;
    hero.classList.add("is-ready");
    $$('[data-anim="hero"]', hero).forEach((el) => el.classList.add("is-in"));
  });

  /* =======================================================
     PARALLAX DO PONTEIRO NO HERO
     ======================================================= */
  if (hero && ponteiroFino && temMovimento()) {
    const camadas = $$(".camada[data-depth]", hero).map((el) => ({ el, d: parseFloat(el.dataset.depth) || 0 }));
    let alvoX = 0, alvoY = 0, x = 0, y = 0, rodando = false;
    const loop = () => {
      x += (alvoX - x) * 0.08;
      y += (alvoY - y) * 0.08;
      camadas.forEach(({ el, d }) => {
        el.style.transform = `translate3d(${(x * -22 * d).toFixed(2)}px, ${(y * -16 * d).toFixed(2)}px, 0)`;
      });
      if (Math.abs(alvoX - x) > 0.001 || Math.abs(alvoY - y) > 0.001) requestAnimationFrame(loop);
      else rodando = false;
    };
    const iniciar = () => { if (!rodando) { rodando = true; requestAnimationFrame(loop); } };
    hero.addEventListener("pointermove", (ev) => {
      const r = hero.getBoundingClientRect();
      alvoX = ((ev.clientX - r.left) / r.width) * 2 - 1;
      alvoY = ((ev.clientY - r.top) / r.height) * 2 - 1;
      iniciar();
    });
    hero.addEventListener("pointerleave", () => { alvoX = 0; alvoY = 0; iniciar(); });
  }

  /* =======================================================
     WHATSAPP FLUTUANTE: só depois que o hero sai da tela
     ======================================================= */
  const flutuante = $(".whats-flutuante");
  if (hero && flutuante && "IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => {
      flutuante.classList.toggle("visivel", !en.isIntersecting);
    }, { threshold: 0 }).observe(hero);
  } else if (flutuante) {
    flutuante.classList.add("visivel");
  }

  /* =======================================================
     CARROSSÉIS (equipe e cases): setas, pontos e avanço automático
     (pausa no hover/toque/foco e fora da tela; sem avanço com movimento reduzido)
     ======================================================= */
  $$(".carrossel").forEach((carrossel) => {
    const trilha = $("[data-trilha]", carrossel);
    if (!trilha) return;
    const cards = Array.from(trilha.children);
    const pontos = $(".carrossel-pontos", carrossel);
    const intervalo = Number(carrossel.dataset.intervalo) || 3500;
    const passo = () => cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : trilha.clientWidth;
    const maximo = () => trilha.scrollWidth - trilha.clientWidth;
    const total = () => Math.max(1, Math.round(maximo() / passo()) + 1);
    const atual = () => Math.round(trilha.scrollLeft / passo());

    const marcar = () => $$("i", pontos).forEach((p, k) => p.classList.toggle("ativo", k === Math.min(atual(), total() - 1)));
    const montarPontos = () => {
      pontos.innerHTML = "<i></i>".repeat(total());
      marcar();
    };
    const ir = (k) => {
      const n = total();
      k = ((k % n) + n) % n; // volta ao início depois do último
      trilha.scrollTo({ left: Math.min(k * passo(), maximo()), behavior: "smooth" });
    };

    // avanço automático
    let timer = null, pausado = false, visivel = false;
    const parar = () => { clearInterval(timer); timer = null; };
    const reiniciar = () => {
      parar();
      if (temMovimento() && visivel && !pausado) timer = setInterval(() => ir(atual() + 1), intervalo);
    };

    $$(".carrossel-btn", carrossel).forEach((b) => b.addEventListener("click", () => { ir(atual() + Number(b.dataset.dir)); reiniciar(); }));
    trilha.addEventListener("scroll", marcar, { passive: true });
    trilha.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); ir(atual() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); ir(atual() - 1); }
    });
    window.addEventListener("resize", montarPontos);
    montarPontos();

    carrossel.addEventListener("pointerenter", () => { pausado = true; parar(); });
    carrossel.addEventListener("pointerleave", () => { pausado = false; reiniciar(); });
    carrossel.addEventListener("focusin", () => { pausado = true; parar(); });
    carrossel.addEventListener("focusout", () => { pausado = false; reiniciar(); });
    trilha.addEventListener("touchstart", () => { pausado = true; parar(); }, { passive: true });
    trilha.addEventListener("touchend", () => { pausado = false; setTimeout(reiniciar, 2500); }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { visivel = en.isIntersecting; reiniciar(); }, { threshold: .3 }).observe(carrossel);
    }
  });

  /* =======================================================
     IMAGENS QUE AINDA NÃO EXISTEM → placeholder com o nome
     ======================================================= */
  $$(".ph img").forEach((img) => {
    const marcar = () => img.parentElement.classList.add("ph-vazio");
    if (img.complete && img.naturalWidth === 0) marcar();
    else img.addEventListener("error", marcar, { once: true });
  });

  /* =======================================================
     ANO NO RODAPÉ
     ======================================================= */
  $$("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* =======================================================
     FORMULÁRIO DE QUALIFICAÇÃO
     ======================================================= */
  const form = $("#form-contato");
  if (form) {
    const campoWhats = $("#f-whats", form);

    // máscara (27) 99999-9999
    campoWhats.addEventListener("input", () => {
      const d = campoWhats.value.replace(/\D/g, "").slice(0, 11);
      let v = d;
      if (d.length > 0) v = "(" + d.slice(0, 2);
      if (d.length >= 3) v += ") " + d.slice(2, d.length > 10 ? 7 : 6);
      if (d.length > 6) v += "-" + d.slice(d.length > 10 ? 7 : 6);
      campoWhats.value = v;
    });

    const regras = {
      nome: (v) => v.trim().length >= 2 || "Digite seu nome.",
      empresa: (v) => v.trim().length >= 2 || "Digite o nome da empresa.",
      whatsapp: (v) => v.replace(/\D/g, "").length >= 10 || "Digite o DDD + número completo.",
      segmento: (v) => !!v || "Escolha o segmento.",
      faturamento: (v) => !!v || "Escolha a faixa de faturamento.",
    };
    const ids = { nome: "e-nome", empresa: "e-empresa", whatsapp: "e-whats", segmento: "e-segmento", faturamento: "e-faturamento" };

    function valor(nome) {
      if (nome === "faturamento") {
        const r = $('input[name="faturamento"]:checked', form);
        return r ? r.value : "";
      }
      return form.elements[nome].value;
    }
    function validar(nome) {
      const r = regras[nome](valor(nome));
      const erro = document.getElementById(ids[nome]);
      const campo = erro.closest(".campo");
      const ok = r === true;
      erro.textContent = ok ? "" : r;
      campo.classList.toggle("invalido", !ok);
      const input = nome === "faturamento" ? null : form.elements[nome];
      if (input) {
        input.setAttribute("aria-invalid", String(!ok));
        input.setAttribute("aria-describedby", ids[nome]);
      }
      return ok;
    }
    // valida ao sair do campo e limpa o erro enquanto corrige
    Object.keys(regras).forEach((nome) => {
      if (nome === "faturamento") {
        $$('input[name="faturamento"]', form).forEach((r) => r.addEventListener("change", () => validar(nome)));
        return;
      }
      const el = form.elements[nome];
      el.addEventListener("blur", () => { if (el.value) validar(nome); });
      el.addEventListener(el.tagName === "SELECT" ? "change" : "input", () => {
        if (el.closest(".campo").classList.contains("invalido")) validar(nome);
      });
    });

    function utms() {
      const p = new URLSearchParams(location.search);
      const o = {};
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"].forEach((k) => {
        if (p.get(k)) o[k] = p.get(k);
      });
      return o;
    }

    function linkWhats(d) {
      const msg = `Olá, Widen! Sou ${d.nome}, da ${d.empresa}. Segmento: ${d.segmento}. Faturamento mensal: ${d.faturamento}. Quero acelerar as vendas do meu e-commerce.`;
      return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    }

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const todos = Object.keys(regras).map(validar);
      if (todos.includes(false)) {
        const primeiro = $(".campo.invalido input, .campo.invalido select", form);
        if (primeiro) primeiro.focus();
        return;
      }

      const dados = {
        nome: valor("nome").trim(),
        empresa: valor("empresa").trim(),
        whatsapp: valor("whatsapp"),
        segmento: valor("segmento"),
        faturamento: valor("faturamento"),
        origem: "ecommerce",
        pagina: location.href,
        ...utms(),
        enviado_em: new Date().toISOString(),
      };
      const wa = linkWhats(dados);
      const webhookOk = /^https?:\/\//i.test(WEBHOOK_URL);

      // sem webhook configurado: vai direto para o WhatsApp
      if (!webhookOk) {
        rastrear("lead", { segmento: dados.segmento, faturamento: dados.faturamento });
        window.open(wa, "_blank", "noopener");
        mostrarSucesso(wa);
        return;
      }

      form.classList.add("enviando");
      try {
        const r = await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dados),
        });
        if (!r.ok) throw new Error("HTTP " + r.status);
        rastrear("lead", { segmento: dados.segmento, faturamento: dados.faturamento });
        mostrarSucesso(wa);
      } catch (e) {
        // se o webhook falhar, o lead não se perde: segue pelo WhatsApp
        rastrear("lead", { segmento: dados.segmento, faturamento: dados.faturamento, falha_webhook: true });
        window.open(wa, "_blank", "noopener");
        mostrarSucesso(wa);
      } finally {
        form.classList.remove("enviando");
      }
    });

    function mostrarSucesso(wa) {
      const ok = $(".form-sucesso", form);
      $("[data-whats-sucesso]", ok).href = wa;
      ok.hidden = false;
      $("h3", ok).setAttribute("tabindex", "-1");
      $("h3", ok).focus();
    }
  }
})();
