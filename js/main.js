/* Alves & Leal Advocacia: interações e movimento. Sem build. */
(function () {
  'use strict';
  var html = document.documentElement, body = document.body;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var cfg = window.AL_CONFIG || {};
  var temGsap = !!(window.gsap && window.ScrollTrigger);
  var anima = html.classList.contains('anim') && temGsap;
  var fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!temGsap) html.classList.remove('anim');

  /* ---------- 1. Dados do escritório (config.js) ---------- */
  function valor(caminho) {
    return caminho.split('.').reduce(function (o, k) { return o && o[k]; }, cfg) || '';
  }
  $$('[data-cfg]').forEach(function (el) {
    var v = valor(el.dataset.cfg);
    if (!v) return;
    if (el.dataset.cfg === 'email') {
      var a = document.createElement('a'); a.href = 'mailto:' + v; a.textContent = v;
      el.textContent = ''; el.appendChild(a);
    } else el.textContent = v;
  });
  if (cfg.demo === false) html.classList.add('sem-demo');
  if (cfg.logo) {
    var marca = $('[data-marca]'), logo = new Image();
    logo.alt = ''; logo.src = cfg.logo; marca.textContent = ''; marca.appendChild(logo);
  }
  var redes = $('[data-redes]');
  [['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['facebook', 'Facebook']].forEach(function (r) {
    if (!cfg[r[0]]) return;
    var a = document.createElement('a');
    a.href = cfg[r[0]]; a.textContent = r[1]; a.target = '_blank'; a.rel = 'noopener';
    redes.appendChild(a); redes.hidden = false;
  });
  $('[data-ano]').textContent = new Date().getFullYear();

  /* Dados estruturados: só entram campos preenchidos e com a demonstração encerrada */
  if (cfg.demo === false) {
    var ld = { '@context': 'https://schema.org', '@type': 'LegalService', name: 'Alves & Leal Advocacia', knowsAbout: 'Direito imobiliário' };
    if (cfg.site) { ld.url = cfg.site; ld.image = cfg.site.replace(/\/$/, '') + '/assets/images/og-image.jpg'; }
    if (cfg.whatsapp) ld.telephone = '+' + cfg.whatsapp;
    if (cfg.email) ld.email = cfg.email;
    if (cfg.endereco) ld.address = { '@type': 'PostalAddress', streetAddress: cfg.endereco, addressLocality: cfg.cidade || undefined, addressRegion: cfg.uf || undefined, addressCountry: 'BR' };
    if (cfg.cidade) ld.areaServed = cfg.cidade;
    var perfis = [cfg.instagram, cfg.linkedin, cfg.facebook].filter(Boolean);
    if (perfis.length) ld.sameAs = perfis;
    var s = document.createElement('script'); s.type = 'application/ld+json';
    s.textContent = JSON.stringify(ld); document.head.appendChild(s);
  }

  /* ---------- 2. Rolagem suave ---------- */
  var lenis = null;
  if (temGsap) gsap.registerPlugin(ScrollTrigger);
  if (anima && fino && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function irPara(alvo) {
    var margem = parseFloat(getComputedStyle(alvo).scrollMarginTop) || 0;
    if (lenis) lenis.scrollTo(alvo, { offset: -margem, duration: 1.3 });
    else alvo.scrollIntoView({ behavior: anima ? 'smooth' : 'auto' });
  }

  /* ---------- 3. Menu, âncoras e WhatsApp ---------- */
  var botao = $('.abre-menu'), nav = $('#menu');
  function menu(abrir) {
    body.classList.toggle('menu-aberto', abrir);
    botao.setAttribute('aria-expanded', String(abrir));
    $('.abre-menu__txt').textContent = abrir ? 'Fechar' : 'Menu';
    body.style.overflow = abrir ? 'hidden' : '';
    $('main').inert = abrir; $('footer').inert = abrir;
    if (lenis) lenis[abrir ? 'stop' : 'start']();
  }
  botao.addEventListener('click', function () { menu(!body.classList.contains('menu-aberto')); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('menu-aberto')) { menu(false); botao.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', function () { menu(false); });

  var numero = String(cfg.whatsapp || '').replace(/\D/g, '');
  var aviso = $('[data-aviso]');
  $$('[data-whats]').forEach(function (a) {
    if (numero) {
      a.href = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(cfg.mensagem || '');
      a.target = '_blank'; a.rel = 'noopener';
    } else {
      a.addEventListener('click', function () {
        aviso.textContent = '';
        setTimeout(function () { aviso.textContent = 'Demonstração: este botão abrirá o WhatsApp assim que o número oficial for informado.'; }, 60);
      });
    }
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var alvo = document.getElementById(a.getAttribute('href').slice(1)); if (!alvo) return;
    e.preventDefault(); menu(false); irPara(alvo);
    history.replaceState(null, '', a.getAttribute('href'));
    if (a.classList.contains('skip')) { alvo.tabIndex = -1; alvo.focus({ preventScroll: true }); }
  });

  /* ---------- 4. Topo e botão flutuante ---------- */
  var topo = $('[data-topo]'), flutua = $('[data-flutua]'), antes = 0, contatoVisivel = false, dupla = $('.dupla'), abre = $('.hero');
  new IntersectionObserver(function (es) { contatoVisivel = es[0].isIntersecting; aoRolar(); }, { threshold: 0.15 }).observe($('#contato'));
  function aoRolar() {
    var y = scrollY, h = innerHeight;
    var fimHero = $('.hero').offsetHeight - 80;
    topo.classList.toggle('solido', y > fimHero);
    if (Math.abs(y - antes) > 6) { topo.classList.toggle('some', y > antes && y > h * 0.5); antes = y; }
    var d = dupla.getBoundingClientRect(), naDupla = innerWidth >= 900 && d.top < h * 0.2 && d.bottom > h * 0.9;
    flutua.classList.toggle('on', y > abre.offsetHeight - h * 0.4 && !contatoVisivel && !naDupla);
  }
  addEventListener('scroll', aoRolar, { passive: true }); aoRolar();

  /* ---------- 5. Áreas: a linha ativa troca a fotografia ---------- */
  var linhas = $$('.area'), quadros = $$('[data-quadro] img');
  function ativa(i) {
    if (linhas[i].classList.contains('on')) return;
    linhas.forEach(function (l, k) { l.classList.toggle('on', k === i); });
    quadros.forEach(function (q, k) { q.classList.toggle('on', k === i); });
  }
  if (fino) linhas.forEach(function (l, i) { l.addEventListener('pointerenter', function () { ativa(i); }); });
  var olho = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) ativa(linhas.indexOf(e.target)); });
  }, { rootMargin: '-46% 0px -46% 0px' });
  linhas.forEach(function (l) { olho.observe(l); });

  if (!anima) return;

  /* =====================================================================
     MOVIMENTO
     O corte inclinado usa sempre o ângulo da haste do A do monograma.
     ===================================================================== */
  var INCL = 0.36;                       // deslocamento horizontal por pixel de altura
  var mm = gsap.matchMedia();

  /* ---------- 6. Abertura: a rolagem entra pela varanda iluminada ---------- */
  gsap.set('.hero h1 .ln>span', { y: 0, yPercent: 118 });
  gsap.set('[data-entra]', { autoAlpha: 0, y: 26 });
  gsap.set('[data-etq]', { autoAlpha: 0, scale: 0.92 });
  gsap.set('.hero__frase .ln>span', { y: 0, yPercent: 120 });
  body.classList.add('pronto');
  gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 })
    .fromTo('.hero__foto', { scale: 1.14 }, { scale: 1, duration: 2.2 }, 0)
    .to('.hero h1 .ln>span', { yPercent: 0, duration: 1.3, stagger: 0.1 }, 0.4)
    .to('[data-entra]', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.09 }, 0.7)
    .to('[data-etq]', { autoAlpha: 1, scale: 1, duration: 0.9, stagger: 0.14 }, 1.2);

  mm.add({ largo: '(min-width: 900px)', estreito: '(max-width: 899px)' }, function (c) {
    var largo = c.conditions.largo;
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } })
      .fromTo('[data-hero-img]', { scale: 1, x: 0 }, { scale: largo ? 2.7 : 2.3, x: function () { return largo ? -0.18 * innerWidth : 0; }, duration: 0.8, ease: 'power2.inOut' }, 0)
      .fromTo('[data-hero-texto]', { yPercent: 0, opacity: 1 }, { yPercent: -18, opacity: 0, duration: 0.24, ease: 'power1.in' }, 0.02)
      .fromTo('.etqs', { opacity: 1 }, { opacity: 0, duration: 0.14, ease: 'none' }, 0.02)
      .set(['[data-hero-texto]', '.etqs'], { visibility: 'hidden' }, 0.27)
      .fromTo('.hero__sombra', { opacity: 1 }, { opacity: 0, duration: 0.4, ease: 'none' }, 0.1)
      .fromTo('.hero__veu', { opacity: 0 }, { opacity: 1, duration: 0.36, ease: 'none' }, 0.36)
      .to('.hero__frase .ln>span', { yPercent: 0, duration: 0.26, stagger: 0.09, ease: 'power3.out' }, 0.52)
      .to({}, { duration: 0.1 });
  });

  /* ---------- 7. Títulos por linha ---------- */
  function porLinhas(el) {
    var ps = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = ps.map(function (p) { return '<span class="pal" style="display:inline-block">' + p + '</span>'; }).join(' ');
    var grupos = [], y = null;
    $$('.pal', el).forEach(function (p) {
      if (y === null || Math.abs(p.offsetTop - y) > 8) { grupos.push([]); y = p.offsetTop; }
      grupos[grupos.length - 1].push(p.textContent);
    });
    el.innerHTML = grupos.map(function (g) { return '<span class="ln" aria-hidden="true"><span>' + g.join(' ') + '</span></span>'; }).join('');
  }
  function movimentos() {
    $$('[data-linhas]').forEach(function (el) {
      var original = el.textContent; porLinhas(el);
      gsap.fromTo($$('.ln>span', el), { yPercent: 118 }, {
        yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 84%', once: true },
        onComplete: function () { el.textContent = original; el.removeAttribute('aria-label'); }
      });
    });

    /* texto que ganha tinta palavra a palavra */
    $$('[data-tinta]').forEach(function (el) {
      el.innerHTML = el.textContent.trim().split(/\s+/).map(function (p) { return '<span class="p">' + p.replace('&', '&amp;') + '</span>'; }).join(' ');
      gsap.fromTo($$('.p', el), { color: '#bda184' }, { color: '#2c1914', stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 62%', scrub: 0.4 } });
    });

    /* comparação: as duas colunas abrem a partir do centro */
    mm.add('(min-width: 900px)', function () {
      gsap.from('.lado--com', { xPercent: 50, scrollTrigger: { trigger: '.versus', start: 'top 95%', end: 'top 64%', scrub: 0.5 }, ease: 'none' });
      gsap.from('.lado--sem', { xPercent: -50, scrollTrigger: { trigger: '.versus', start: 'top 95%', end: 'top 64%', scrub: 0.5 }, ease: 'none' });
    });
    $$('.lado').forEach(function (l) {
      gsap.from($$('li', l), { opacity: 0, y: 22, duration: 0.8, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 58%', once: true } });
    });

    /* fotografias: máscara inclinada e profundidade */
    $$('[data-corte]').forEach(function (el, i) {
      var de = i % 2 ? 'polygon(100% 0%,100% 0%,140% 100%,140% 100%)' : 'polygon(0% 0%,0% 0%,-40% 100%,-40% 100%)';
      var ate = i % 2 ? 'polygon(-40% 0%,100% 0%,140% 100%,0% 100%)' : 'polygon(0% 0%,140% 0%,100% 100%,-40% 100%)';
      gsap.fromTo(el, { clipPath: de }, { clipPath: ate, duration: 1.15, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 80%', once: true }, onComplete: function () { el.style.clipPath = ''; } });
    });
    $$('[data-desliza]').forEach(function (el) {
      gsap.fromTo(el, { yPercent: 0 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('[data-sobe]').forEach(function (el) {
      gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    gsap.from('.rodape__nome .ln>span', { yPercent: 110, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.rodape', start: 'top 82%', once: true } });

    /* ---------- 8. Advogadas: o corte dá a cada uma o mesmo tempo de cena ---------- */
    mm.add('(min-width: 900px)', function () {
      var A = $('.adv--a'), L = $('.adv--l'), e = $('.dupla__e');
      var d = { x: 0.5 }, fA = $('.adv__foto', A), fL = $('.adv__foto', L);
      function corte() {
        var p = $('.dupla__palco'), w = p.offsetWidth, h = p.offsetHeight, s = INCL * h / 2, m = d.x * w;
        A.style.clipPath = 'polygon(0 0,' + (m + s) + 'px 0,' + (m - s) + 'px ' + h + 'px,0 ' + h + 'px)';
        gsap.set(e, { x: m - w / 2 });
        /* o retrato acompanha o corte e fica sempre no centro da própria área */
        gsap.set(fA, { x: w * (-0.24 + (d.x - 0.5) / 0.3 * 0.16) });
        gsap.set(fL, { x: w * (0.24 + (d.x - 0.5) / 0.3 * 0.16) });
      }
      corte();
      var nA = $('h3', A), nL = $('h3', L), bA = $('.adv__bio', A), bL = $('.adv__bio', L);
      var sobe = function () {           // o nome para logo acima da apresentação
        var base = parseFloat(getComputedStyle(bA).bottom) - parseFloat(getComputedStyle($('.adv__texto', A)).paddingBottom);
        return -(Math.max(bA.offsetHeight, bL.offsetHeight) + base + 20);
      };
      var tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: '.dupla', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true, onRefresh: corte } });
      tl.to(d, { x: 0.8, duration: 1, onUpdate: corte }, 0.35)
        .to(nL, { autoAlpha: 0, x: 80, duration: 0.45 }, 0.35)
        .to(e, { autoAlpha: 0, duration: 0.35 }, 0.35)
        .to(nA, { y: sobe, duration: 0.8 }, 0.55)
        .fromTo(bA, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.95)
        .to(bA, { autoAlpha: 0, y: -20, duration: 0.35 }, 2.2)
        .to(nA, { autoAlpha: 0, x: -80, duration: 0.45 }, 2.25)
        .to(d, { x: 0.2, duration: 1.3, onUpdate: corte }, 2.25)
        .set(nL, { y: sobe }, 2.4)
        .to(nL, { autoAlpha: 1, x: 0, duration: 0.6 }, 2.85)
        .fromTo(bL, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 3.2)
        .to({}, { duration: 0.75 }, 3.7);
      return function () { A.style.clipPath = ''; gsap.set([fA, fL], { clearProps: 'transform' }); };
    });
    mm.add('(max-width: 899px)', function () {
      gsap.to('.adv--a .adv__foto', { scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.adv--l', start: 'top bottom', end: 'top top', scrub: true } });
    });

    /* ---------- 9. Princípios: o & se preenche a cada par ---------- */
    var pares = $$('.par'), nivel = $('[data-nivel]'), n = pares.length;
    var tp = gsap.timeline({ defaults: { ease: 'power3.inOut' }, scrollTrigger: { trigger: '.pares', start: 'top top', end: 'bottom bottom', scrub: 0.5 } });
    tp.fromTo(nivel, { attr: { y: 18 } }, { attr: { y: -652 }, duration: n, ease: 'none' }, 0);
    pares.forEach(function (p, i) {
      var a = $('.par__a i', p), b = $('.par__b i', p), t = $('p', p);
      if (i) {
        tp.set(p, { visibility: 'visible' }, i - 0.17)
          .fromTo(a, { yPercent: 130 }, { yPercent: 0, duration: 0.34 }, i - 0.17)
          .fromTo(b, { yPercent: -130 }, { yPercent: 0, duration: 0.34 }, i - 0.17)
          .fromTo(t, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.2 }, i - 0.02);
      }
      if (i < n - 1) {
        tp.to(a, { yPercent: -130, duration: 0.34 }, i + 0.83)
          .to(b, { yPercent: 130, duration: 0.34 }, i + 0.83)
          .to(t, { autoAlpha: 0, y: -16, duration: 0.14 }, i + 0.83)
          .set(p, { visibility: 'hidden' }, i + 1.18);
      }
    });

    /* ---------- 10. Atendimento: a escada se desenha degrau a degrau ---------- */
    var degraus = $$('.escada li');
    var te = gsap.timeline({ scrollTrigger: { trigger: '.escada', start: 'top 74%', end: 'bottom 72%', scrub: 0.5 } });
    degraus.forEach(function (li, i) {
      gsap.set(li, { '--h': 0, '--v': 0 });
      te.to(li, { '--v': 1, duration: 0.35, ease: 'none' }, i)
        .to(li, { '--h': 1, duration: 0.65, ease: 'none' }, i + 0.35)
        .fromTo(li.children, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power2.out' }, i ? i + 0.1 : 0);
    });

    /* contato: a estante abre na diagonal */
    mm.add('(min-width: 900px)', function () {
      gsap.fromTo('[data-corte-diag]', { clipPath: 'polygon(0% 0%,0% 0%,-28% 100%,0% 100%)' }, { clipPath: 'polygon(0% 0%,100% 0%,72% 100%,0% 100%)', ease: 'power2.out', scrollTrigger: { trigger: '.contato', start: 'top 80%', end: 'top 10%', scrub: 0.5 } });
    });
    ScrollTrigger.refresh();
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(movimentos);

  /* ---------- 11. Botões com leve atração do cursor ---------- */
  if (fino) $$('[data-ima]').forEach(function (b) {
    var x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' }), y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.16); y((e.clientY - r.top - r.height / 2) * 0.22);
    });
    b.addEventListener('pointerleave', function () { x(0); y(0); });
  });
})();
