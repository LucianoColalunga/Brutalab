/* Bruta lab. — interacciones de la landing (sin dependencias) */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------
     Menú móvil
     ------------------------------------------------------------------ */
  const toggle = $('.nav__toggle');
  const menu = $('#menu-principal');
  const desktop = window.matchMedia('(min-width: 1024px)');

  if (toggle && menu) {
    const toggleLabel = $('.sr-only', toggle);
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
    const setMenu = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
      if (toggleLabel) toggleLabel.textContent = open ? 'Cerrar menú' : 'Menú';
    };

    toggle.addEventListener('click', () => setMenu(!isOpen()));
    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', (e) => {
      if (isOpen() && !e.target.closest('.nav')) setMenu(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });
    desktop.addEventListener('change', () => setMenu(false));
  }

  /* ------------------------------------------------------------------
     Configurador
     Variantes reales disponibles (una imagen por combinación).
     null = la pieza no lleva hierro.
     ------------------------------------------------------------------ */
  const PRODUCTOS = {
    mesita: {
      nombre: 'Mesita',
      variantes: { tiza: ['blanco', 'negro', 'bordo'], terracota: ['negro'], porfido: ['blanco', 'negro', 'bordo'], musgo: ['blanco', 'negro', 'bordo'] },
    },
    plato: {
      nombre: 'Plato decorativo',
      variantes: { tiza: null, basalto: null, terracota: null, porfido: null, musgo: null },
    },
    'estante-individual': { nombre: 'Estante individual', variantes: { tiza: ['negro'] } },
    'estante-doble': { nombre: 'Estante doble', variantes: { tiza: ['negro'] } },
    posavasos: { nombre: 'Posavasos x6', variantes: { tiza: ['negro'] } },
    mosaicos: { nombre: 'Mosaicos', variantes: { musgo: null } },
  };
  const MATERIALES = { tiza: 'Tiza', basalto: 'Basalto', terracota: 'Terracota', porfido: 'Pórfido', musgo: 'Musgo' };
  const HIERROS = { blanco: 'Blanco', negro: 'Negro', bordo: 'Bordó' };
  const WHATSAPP = 'https://wa.me/5493513428616';

  const form = $('#configurador-form');
  if (form) {
    const stage = $('#config-stage');
    const materialName = $('#material-nombre');
    const hierroName = $('#hierro-nombre');
    const grupoHierro = $('#grupo-hierro');
    const buy = $('#config-comprar');
    const status = $('#config-estado');
    const radios = (name) => $$(`input[name="${name}"]`, form);
    const checked = (name) => {
      const r = form.querySelector(`input[name="${name}"]:checked`);
      return r ? r.value : null;
    };
    const check = (name, value) => {
      radios(name).forEach((r) => { r.checked = r.value === value; });
    };

    const state = { producto: 'mesita', material: 'tiza', hierro: 'negro' };
    let renderToken = 0;

    const descripcion = ({ producto, material, hierro }) => {
      const p = PRODUCTOS[producto];
      let txt = `${p.nombre} de terrazo ${MATERIALES[material]}`;
      if (hierro) txt += ` con hierro ${HIERROS[hierro]}`;
      return txt;
    };

    const slug = ({ producto, material, hierro }) =>
      ['config', producto, material, hierro].filter(Boolean).join('-');

    // Ajusta la selección a una combinación existente y marca lo no disponible
    const normalizar = (origen) => {
      const p = PRODUCTOS[state.producto];
      const materiales = Object.keys(p.variantes);
      if (!materiales.includes(state.material)) {
        state.material = materiales[0];
      }
      const hierros = p.variantes[state.material];
      if (hierros) {
        if (!hierros.includes(state.hierro)) {
          state.hierro = hierros.includes('negro') ? 'negro' : hierros[0];
        }
      }

      radios('material').forEach((r) => {
        const ok = materiales.includes(r.value);
        r.disabled = !ok;
        const lbl = form.querySelector(`label[for="${r.id}"]`);
        if (lbl) lbl.title = ok ? MATERIALES[r.value] : `${MATERIALES[r.value]} (no disponible para ${p.nombre})`;
      });
      check('material', state.material);

      const llevaHierro = Array.isArray(hierros);
      grupoHierro.hidden = !llevaHierro;
      radios('hierro').forEach((r) => {
        const ok = llevaHierro && hierros.includes(r.value);
        r.disabled = !ok;
        const lbl = form.querySelector(`label[for="${r.id}"]`);
        if (lbl) lbl.title = ok ? HIERROS[r.value] : `${HIERROS[r.value]} (no disponible para esta combinación)`;
      });
      if (llevaHierro) check('hierro', state.hierro);

      materialName.textContent = MATERIALES[state.material];
      hierroName.textContent = llevaHierro ? HIERROS[state.hierro] : '';
      return { producto: state.producto, material: state.material, hierro: llevaHierro ? state.hierro : null, origen };
    };

    const mostrar = (sel, anunciar) => {
      const texto = descripcion(sel);
      const nombre = slug(sel);
      const token = ++renderToken;

      const pic = document.createElement('picture');
      pic.className = 'config__pic';
      const source = document.createElement('source');
      source.type = 'image/avif';
      source.srcset = `assets/img/${nombre}.avif`;
      const img = document.createElement('img');
      img.width = 624;
      img.height = 416;
      img.alt = `${texto}.`;
      img.decoding = 'async';
      img.src = `assets/img/${nombre}.webp`;
      pic.append(source, img);
      stage.append(pic);

      // Solo la última selección se muestra; al activarse retira únicamente las imágenes anteriores
      const activar = () => {
        if (token !== renderToken) { pic.remove(); return; }
        requestAnimationFrame(() => {
          if (token !== renderToken || !pic.isConnected) { pic.remove(); return; }
          pic.classList.add('is-active');
          let old = pic.previousElementSibling;
          while (old) {
            const anterior = old;
            old = old.previousElementSibling;
            anterior.classList.remove('is-active');
            window.setTimeout(() => anterior.remove(), reduceMotion.matches ? 0 : 420);
          }
        });
      };
      if (typeof img.decode === 'function') img.decode().then(activar, activar);
      else img.addEventListener('load', activar, { once: true });

      const mensaje = `Hola Bruta lab.! Quiero comprar mi diseño: ${texto}.`;
      buy.href = `${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
      if (anunciar && status) status.textContent = `${texto}.`;
    };

    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('change', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLInputElement) || t.type !== 'radio') return;
      const valor = t.value;
      if (t.name === 'producto' && PRODUCTOS[valor]) state.producto = valor;
      else if (t.name === 'material' && MATERIALES[valor]) state.material = valor;
      else if (t.name === 'hierro' && HIERROS[valor]) state.hierro = valor;
      else return;
      mostrar(normalizar(t.name), true);
    });

    // Estado inicial (respeta lo que el navegador haya restaurado en el formulario)
    state.producto = PRODUCTOS[checked('producto')] ? checked('producto') : 'mesita';
    state.material = MATERIALES[checked('material')] ? checked('material') : 'tiza';
    state.hierro = HIERROS[checked('hierro')] ? checked('hierro') : 'negro';
    const inicial = normalizar('init');
    if (slug(inicial) !== 'config-mesita-tiza-negro') mostrar(inicial, false);

    // Precarga liviana de las variantes de la pieza elegida cuando el configurador se acerca
    const prefetch = () => {
      const activa = $('.config__pic.is-active img', stage);
      const ext = activa && activa.currentSrc && activa.currentSrc.endsWith('.webp') ? 'webp' : 'avif';
      const vistos = new Set();
      Object.keys(PRODUCTOS).forEach((producto) => {
        const v = PRODUCTOS[producto].variantes;
        Object.keys(v).forEach((material) => {
          (v[material] || [null]).forEach((hierro) => {
            const n = slug({ producto, material, hierro });
            if (vistos.has(n)) return;
            vistos.add(n);
            const im = new Image();
            im.decoding = 'async';
            im.src = `assets/img/${n}.${ext}`;
          });
        });
      });
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((en) => en.isIntersecting)) {
          io.disconnect();
          const run = () => prefetch();
          if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 2000 });
          else window.setTimeout(run, 300);
        }
      }, { rootMargin: '400px 0px' });
      io.observe(stage);
    }
  }

  /* ------------------------------------------------------------------
     Carrusel de la colección (avanza de a una imagen)
     ------------------------------------------------------------------ */
  const track = $('#carousel-track');
  if (track) {
    const [prev, next] = $$('.carousel__btn');
    const items = Array.from(track.children);

    const paso = () => (items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth);
    const actualizar = () => {
      const max = track.scrollWidth - track.clientWidth;
      const ultimo = items[items.length - 1];
      const finUltimo = ultimo ? ultimo.offsetLeft + ultimo.offsetWidth - track.scrollLeft : 0;
      const enInicio = track.scrollLeft <= 4;
      const enFin = track.scrollLeft >= max - 4 || finUltimo <= track.clientWidth + 1;
      prev.setAttribute('aria-disabled', String(enInicio));
      next.setAttribute('aria-disabled', String(enFin));
    };
    const mover = (dir) => {
      const disabled = (dir < 0 ? prev : next).getAttribute('aria-disabled') === 'true';
      if (disabled) return;
      track.scrollBy({ left: dir * paso(), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    };

    prev.addEventListener('click', () => mover(-1));
    next.addEventListener('click', () => mover(1));

    let ticking = false;
    track.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { actualizar(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', actualizar, { passive: true });

    // Las imágenes fuera de pantalla (a la derecha) se cargan apenas el carrusel se acerca
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((en) => en.isIntersecting)) {
          io.disconnect();
          $$('img[loading="lazy"]', track).forEach((img) => { img.loading = 'eager'; });
        }
      }, { rootMargin: '600px 0px' });
      io.observe(track);
    }

    actualizar();
  }
})();
