/* DogWeb - Lead capture reusable para /herramientas/ (sin dependencias).
   API: window.DWLead.init(config?) / window.DWLead.setResult({score,total,bullets,scoreLabel})
   Config: window.DW_LEAD_CONFIG = { endpoint, herramienta, nombreHerramienta, versionAviso }
*/
(function () {
  'use strict';
  if (window.DWLead && window.DWLead.__ready) return;

  var CFG = function () { return window.DW_LEAD_CONFIG || {}; };
  var state = {
    score: null,
    total: null,
    bullets: [],
    scoreLabel: '',
    openedAt: 0,
    mounted: false,
    sent: false,
    resultSeen: false
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }

  function getWA() {
    return (window.DW_TOOLS && window.DW_TOOLS.WA) || '573337450634';
  }

  function track(event, params) {
    try {
      var payload = Object.assign({ event: event }, params || {});
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(payload);
      if (typeof window.gtag === 'function') window.gtag('event', event, params || {});
      if (typeof window.fbq === 'function') {
        var map = { lead_submit: 'Lead', whatsapp_click: 'Contact' };
        var fbEvent = map[event] || 'CustomEvent';
        if (fbEvent === 'CustomEvent') window.fbq('trackCustom', event, params || {});
        else window.fbq('track', fbEvent, params || {});
      }
    } catch (e) { /* no romper */ }
  }

  function getUTM() {
    var key = 'dw_lead_utm';
    var out = { utm_source: '', utm_medium: '', utm_campaign: '', ref: '', origen: 'directo' };
    try {
      var sp = new URLSearchParams(window.location.search || '');
      var src = (sp.get('utm_source') || '').trim();
      var med = (sp.get('utm_medium') || '').trim();
      var cam = (sp.get('utm_campaign') || '').trim();
      var ref = (document.referrer || '').trim();
      if (src || med || cam || ref) {
        out.utm_source = src; out.utm_medium = med; out.utm_campaign = cam; out.ref = ref;
        out.origen = src ? (src + (med ? '/' + med : '') + (cam ? '/' + cam : '')) : (ref ? 'referral' : 'directo');
        sessionStorage.setItem(key, JSON.stringify(out));
        return out;
      }
      var saved = sessionStorage.getItem(key);
      if (saved) {
        var parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return out;
  }

  function normalizePhone(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (/^3\d{9}$/.test(digits)) return '57' + digits;
    if (/^57\d{10}$/.test(digits)) return digits;
    return digits;
  }
  function isValidCOPhone(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    return /^3\d{9}$/.test(digits) || /^573\d{9}$/.test(digits);
  }

  function parseScoreTotal(obj) {
    var s = obj && obj.score != null ? String(obj.score) : '';
    var t = obj && obj.total != null ? String(obj.total) : '';
    var m = s.match(/(\d+)\s*(?:\/|de)\s*(\d+)/i);
    if (m) return { score: m[1], total: t || m[2] };
    var m2 = s.match(/(\d+)/);
    if (m2) return { score: m2[1], total: t || '' };
    return { score: s, total: t };
  }

  function getScoreDisplay() {
    var st = parseScoreTotal(state);
    if (st.score !== '' && st.total) return st.score + ' de ' + st.total;
    if (st.score !== '') return st.score;
    return '';
  }

  function pickSteps() {
    var bullets = Array.isArray(state.bullets) ? state.bullets : [];
    var gaps = bullets.filter(function (b) { return b && b.gap; });
    var oks = bullets.filter(function (b) { return b && !b.gap; });
    var picked = gaps.slice(0, 3);
    if (picked.length < 3) picked = picked.concat(oks.slice(0, 3 - picked.length));
    // Fallback genérico
    var fallback = [
      { t: 'Revisar la señal más débil de tu diagnóstico.' },
      { t: 'Corregir la información clave de tu perfil y canales.' },
      { t: 'Medir resultados y ajustar con datos reales.' }
    ];
    while (picked.length < 3) picked.push(fallback[picked.length]);
    return picked.slice(0, 3).map(function (b) { return b.t || b.text || String(b); });
  }

  function buildWAMessage(fields, utm) {
    var nombre = fields.nombre;
    var negocio = fields.negocio;
    var ciudad = fields.ciudad;
    var nombreHerramienta = (CFG().nombreHerramienta || 'diagnóstico');
    var scoreDisplay = getScoreDisplay();
    var origen = (utm && utm.origen) || 'directo';
    var msg = 'Hola, soy ' + nombre + ' de ' + negocio + ' (' + ciudad + '). Hice el ' + nombreHerramienta + ' de DogWeb';
    if (scoreDisplay) msg += ' y saqué ' + scoreDisplay;
    msg += '. Quiero mi diagnóstico gratuito. (origen: ' + origen + ')';
    return msg;
  }

  function ensureStyles() {
    if (document.getElementById('dw-lead-capture-styles')) return;
    var st = document.createElement('style');
    st.id = 'dw-lead-capture-styles';
    st.textContent = '' +
      '.dw-leadcap{margin-top:18px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:14px;padding:20px 18px;box-shadow:0 8px 24px rgba(15,44,89,.05)}' +
      '.dw-leadcap-title{margin:0 0 6px;font:800 20px/1.2 "Plus Jakarta Sans","Inter",system-ui,sans-serif;color:#0F172A}' +
      '.dw-leadcap-sub{margin:0 0 14px;font:400 14px/1.65 "Inter","Plus Jakarta Sans",system-ui,sans-serif;color:#5B6472}' +
      '.dw-leadcap-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '.dw-leadcap-field{display:flex;flex-direction:column;gap:6px}' +
      '.dw-leadcap-field label{font:700 11px/1 Consolas,"Courier New",monospace;letter-spacing:.05em;text-transform:uppercase;color:#5B6472}' +
      '.dw-leadcap-field input[type="text"],.dw-leadcap-field input[type="tel"]{min-height:44px;border:1px solid #D7DFEA;border-radius:10px;padding:10px 12px;font:500 14px/1.2 "Inter","Plus Jakarta Sans",system-ui,sans-serif;color:#0F172A;background:#FAFAF8}' +
      '.dw-leadcap-field input:focus{outline:2px solid #25D366;outline-offset:1px;border-color:#25D366}' +
      '.dw-leadcap-checks{display:flex;flex-direction:column;gap:10px;margin-top:14px}' +
      '.dw-leadcap-check{display:flex;gap:10px;align-items:flex-start;font:400 13px/1.6 "Inter","Plus Jakarta Sans",system-ui,sans-serif;color:#5B6472}' +
      '.dw-leadcap-check input{margin-top:3px;min-width:16px;min-height:16px;accent-color:#25D366}' +
      '.dw-leadcap-check a{color:#0F2C59;text-decoration:underline;text-underline-offset:2px}' +
      '.dw-leadcap-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;align-items:center}' +
      '.dw-leadcap-submit{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:12px 20px;border-radius:10px;border:1px solid #1fb855;background:#25D366;color:#FFFFFF;font:800 14px/1 "Plus Jakarta Sans","Inter",system-ui,sans-serif;cursor:pointer;transition:transform 160ms cubic-bezier(0.23,1,0.32,1),opacity 160ms cubic-bezier(0.23,1,0.32,1);box-shadow:0 8px 20px rgba(37,211,102,.18)}' +
      '@media (hover:hover) and (pointer:fine){.dw-leadcap-submit:hover{background:#1fb855;transform:translateY(-1px)}}' +
      '.dw-leadcap-submit:active{transform:scale(0.97)}' +
      '.dw-leadcap-submit:focus-visible,.dw-leadcap-wa:focus-visible{outline:2px solid #0F2C59;outline-offset:2px}' +
      '.dw-leadcap-submit[disabled]{opacity:.65;cursor:not-allowed;transform:none}' +
      '.dw-leadcap-wa{display:none;align-items:center;justify-content:center;min-height:46px;padding:12px 18px;border-radius:10px;border:1px solid #0F2C59;background:#FFFFFF;color:#0F2C59;font:700 14px/1 "Plus Jakarta Sans","Inter",system-ui,sans-serif;text-decoration:none}' +
      '.dw-leadcap-wa.is-show{display:inline-flex}' +
      '.dw-leadcap-status{margin-top:10px;min-height:1.2em;font:500 13px/1.5 "Inter","Plus Jakarta Sans",system-ui,sans-serif;color:#5B6472}' +
      '.dw-leadcap-status.is-error{color:#B91C1C}' +
      '.dw-leadcap-status.is-ok{color:#166534}' +
      '.dw-leadcap-steps{display:none;margin-top:16px;padding:14px 14px 6px;background:#FAFAF8;border:1px solid #E5E7EB;border-radius:10px}' +
      '.dw-leadcap-steps.is-show{display:block}' +
      '.dw-leadcap-steps h4{margin:0 0 10px;font:800 12px/1 Consolas,"Courier New",monospace;letter-spacing:.06em;text-transform:uppercase;color:#0F2C59}' +
      '.dw-leadcap-steps ol{margin:0;padding-left:18px;color:#0F172A;font:500 14px/1.6 "Inter","Plus Jakarta Sans",system-ui,sans-serif}' +
      '.dw-leadcap-steps li{margin:0 0 8px}' +
      '.dw-leadcap-hp{position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden}' +
      '@media (max-width:640px){.dw-leadcap-grid{grid-template-columns:1fr}}' +
      '@media (prefers-reduced-motion: reduce){.dw-leadcap-submit{transition:none!important;transform:none!important}}';
    document.head.appendChild(st);
  }

  function renderSteps(container) {
    var box = qs('.dw-leadcap-steps', container);
    if (!box) return;
    var steps = pickSteps();
    box.innerHTML = '<h4>Tus 3 primeros pasos</h4><ol>' + steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';
    box.classList.add('is-show');
  }

  function mount() {
    if (state.mounted) return;
    var cfg = CFG();
    var host = qs(cfg.mountSelector || '#dw-lead-capture');
    if (!host) {
      // Fallback: after result
      var result = qs('#tp-result') || qs('.dw-tool-result') || qs('[aria-live="polite"]');
      if (result && result.parentNode) {
        host = document.createElement('div');
        host.id = 'dw-lead-capture';
        result.parentNode.insertBefore(host, result.nextSibling);
      }
    }
    if (!host) return;
    ensureStyles();

    // En página 01: desmontar el bloque viejo #tp-lead si existe.
    var oldLead = document.getElementById('tp-lead');
    if (oldLead && oldLead.parentNode) {
      oldLead.parentNode.removeChild(oldLead);
    }

    host.innerHTML = '' +
      '<div class="dw-leadcap" aria-labelledby="dw-leadcap-title">' +
        '<h3 class="dw-leadcap-title" id="dw-leadcap-title">Recibe tu informe y los 3 primeros pasos</h3>' +
        '<p class="dw-leadcap-sub">Te mostramos tus 3 primeros pasos aquí mismo y, si quieres, te los enviamos por WhatsApp para revisarlos juntos.</p>' +
        '<form class="dw-leadcap-form" novalidate>' +
          '<div class="dw-leadcap-hp" aria-hidden="true"><label>Deja este campo vacío<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
          '<div class="dw-leadcap-grid">' +
            '<div class="dw-leadcap-field"><label for="dwlc-nombre">Nombre</label><input id="dwlc-nombre" name="nombre" type="text" autocomplete="name" required maxlength="120" placeholder="Tu nombre"></div>' +
            '<div class="dw-leadcap-field"><label for="dwlc-whatsapp">WhatsApp</label><input id="dwlc-whatsapp" name="whatsapp" type="tel" autocomplete="tel" inputmode="numeric" required maxlength="20" placeholder="3001234567"></div>' +
            '<div class="dw-leadcap-field"><label for="dwlc-negocio">Nombre del negocio</label><input id="dwlc-negocio" name="negocio" type="text" autocomplete="organization" required maxlength="160" placeholder="Nombre de tu negocio"></div>' +
            '<div class="dw-leadcap-field"><label for="dwlc-ciudad">Ciudad</label><input id="dwlc-ciudad" name="ciudad" type="text" autocomplete="address-level2" required maxlength="120" placeholder="Bogotá"></div>' +
          '</div>' +
          '<div class="dw-leadcap-checks">' +
            '<label class="dw-leadcap-check"><input type="checkbox" name="consentimiento" required> <span>Autorizo a DogWeb para tratar mis datos personales (nombre, WhatsApp, negocio, ciudad y resultado del checklist) para enviarme mi resultado y contactarme para el diagnóstico gratuito, conforme a la Ley 1581 de 2012. Conozco mis derechos y el <a href="/privacidad.html" target="_blank" rel="noopener">aviso de privacidad</a>.</span></label>' +
            '<label class="dw-leadcap-check"><input type="checkbox" name="consentimiento_marketing"> <span>Quiero recibir ocasionalmente consejos y ofertas de DogWeb por WhatsApp.</span></label>' +
          '</div>' +
          '<div class="dw-leadcap-actions">' +
            '<button type="submit" class="dw-leadcap-submit">Recibir mi informe</button>' +
            '<a class="dw-leadcap-wa" href="#" target="_blank" rel="noopener noreferrer">Seguir por WhatsApp</a>' +
          '</div>' +
          '<p class="dw-leadcap-status" role="status" aria-live="polite"></p>' +
          '<div class="dw-leadcap-steps" aria-live="polite"></div>' +
        '</form>' +
      '</div>';

    state.mounted = true;
    state.openedAt = Date.now();
    state.sent = false;

    var form = qs('.dw-leadcap-form', host);
    var status = qs('.dw-leadcap-status', host);
    var waBtn = qs('.dw-leadcap-wa', host);

    function setStatus(msg, kind) {
      status.textContent = msg || '';
      status.className = 'dw-leadcap-status' + (kind ? ' is-' + kind : '');
    }

    function getFields() {
      return {
        nombre: (qs('#dwlc-nombre', host).value || '').trim(),
        whatsapp: (qs('#dwlc-whatsapp', host).value || '').trim(),
        negocio: (qs('#dwlc-negocio', host).value || '').trim(),
        ciudad: (qs('#dwlc-ciudad', host).value || '').trim(),
        website: (qs('input[name="website"]', host).value || '').trim(),
        consentimiento: qs('input[name="consentimiento"]', host).checked,
        consentimiento_marketing: qs('input[name="consentimiento_marketing"]', host).checked
      };
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      setStatus('', '');
      var f = getFields();
      if (!f.nombre) { setStatus('Escribe tu nombre.', 'error'); qs('#dwlc-nombre', host).focus(); return; }
      if (!isValidCOPhone(f.whatsapp)) { setStatus('Escribe un WhatsApp colombiano de 10 dígitos que empiece por 3.', 'error'); qs('#dwlc-whatsapp', host).focus(); return; }
      if (!f.negocio) { setStatus('Escribe el nombre de tu negocio.', 'error'); qs('#dwlc-negocio', host).focus(); return; }
      if (!f.ciudad) { setStatus('Escribe tu ciudad.', 'error'); qs('#dwlc-ciudad', host).focus(); return; }
      if (!f.consentimiento) { setStatus('Debes autorizar el tratamiento de datos para continuar.', 'error'); qs('input[name="consentimiento"]', host).focus(); return; }

      // Honeypot / tiempo mínimo.
      if (f.website) { setStatus('No pudimos enviar el formulario.', 'error'); return; }
      if (Date.now() - state.openedAt < 3000) { setStatus('Revisa tus datos y vuelve a intentarlo en un momento.', 'error'); return; }
      if (state.sent) { setStatus('Ya recibimos tus datos. Si quieres, continúa por WhatsApp.', 'ok'); return; }

      var utm = getUTM();
      var stScore = parseScoreTotal(state);
      var waMsg = buildWAMessage(f, utm);
      var waUrl = 'https://wa.me/' + getWA() + '?text=' + encodeURIComponent(waMsg);
      waBtn.href = waUrl;

      var payload = {
        herramienta: cfg.herramienta || '',
        nombreHerramienta: cfg.nombreHerramienta || '',
        nombre: f.nombre,
        whatsapp: normalizePhone(f.whatsapp),
        negocio: f.negocio,
        ciudad: f.ciudad,
        puntaje: stScore.score || '',
        total: stScore.total || '',
        origen: utm.origen || 'directo',
        medio: utm.utm_medium || '',
        campana: utm.utm_campaign || '',
        pagina: window.location.href,
        consentimiento: 'SI',
        consentimiento_marketing: f.consentimiento_marketing ? 'SI' : 'NO',
        version_aviso: cfg.versionAviso || 'v1',
        sector: (window.DWLead && window.DWLead._extra && window.DWLead._extra.sector) || cfg.sector || '',
        link_ficha: (window.DWLead && window.DWLead._extra && window.DWLead._extra.link_ficha) || cfg.link_ficha || '',
        respuestas: (window.DWLead && window.DWLead._extra && window.DWLead._extra.respuestas) || cfg.respuestas || ''
      };

      var body = Object.keys(payload).map(function (k) {
        return encodeURIComponent(k) + '=' + encodeURIComponent(payload[k] == null ? '' : payload[k]);
      }).join('&');

      var btn = qs('.dw-leadcap-submit', host);
      btn.disabled = true;
      btn.textContent = 'Enviando...';
      setStatus('Enviando tus datos...', '');

      var endpoint = cfg.endpoint || '';
      var done = function (ok) {
        state.sent = true;
        btn.disabled = false;
        btn.textContent = 'Recibir mi informe';
        renderSteps(host);
        waBtn.classList.add('is-show');
        if (ok) {
          setStatus('Listo. Ya tienes tus 3 primeros pasos. Si quieres, continúa por WhatsApp.', 'ok');
        } else {
          setStatus('Tus 3 primeros pasos están listos. Si el registro no se confirmó, puedes continuar por WhatsApp.', 'ok');
        }
        track('lead_submit', {
          tool_id: cfg.herramienta || '',
          tool_name: cfg.nombreHerramienta || '',
          puntaje: stScore.score || '',
          total: stScore.total || '',
          origen: utm.origen || 'directo'
        });
      };

      if (!endpoint) {
        // Modo prueba local sin endpoint: muestra pasos + WA.
        done(true);
        return;
      }

      try {
        fetch(endpoint, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: body,
          keepalive: true
        }).then(function () {
          done(true);
        }).catch(function () {
          done(false);
        });
      } catch (e) {
        done(false);
      }
    });

    waBtn.addEventListener('click', function () {
      var utm = getUTM();
      var stScore = parseScoreTotal(state);
      // Asegura href actualizado con datos actuales
      var f = getFields();
      if (f.nombre && f.negocio && f.ciudad) {
        waBtn.href = 'https://wa.me/' + getWA() + '?text=' + encodeURIComponent(buildWAMessage(f, utm));
      } else if (!waBtn.getAttribute('href') || waBtn.getAttribute('href') === '#') {
        waBtn.href = 'https://wa.me/' + getWA() + '?text=' + encodeURIComponent('Hola, hice el ' + (CFG().nombreHerramienta || 'diagnóstico') + ' de DogWeb y quiero mi diagnóstico gratuito.');
      }
      track('whatsapp_click', {
        tool_id: CFG().herramienta || '',
        tool_name: CFG().nombreHerramienta || '',
        puntaje: stScore.score || '',
        total: stScore.total || '',
        origen: utm.origen || 'directo'
      });
    });

    // Evento de vista
    track('lead_form_view', {
      tool_id: cfg.herramienta || '',
      tool_name: cfg.nombreHerramienta || '',
      puntaje: parseScoreTotal(state).score || '',
      total: parseScoreTotal(state).total || '',
      origen: getUTM().origen || 'directo'
    });
  }

  function observeResult() {
    var target = qs('#tp-result') || qs('.dw-tool-result');
    if (!target || !window.MutationObserver) return;
    var obs = new MutationObserver(function () {
      var visible = !target.hidden && target.style.display !== 'none';
      var text = (target.textContent || '').trim();
      if (visible && text && !state.resultSeen) {
        state.resultSeen = true;
        // Intentar extraer score "N/6" o "N de 6"
        if (state.score == null) {
          var m = text.match(/(\d+)\s*(?:\/|de)\s*(\d+)/i);
          if (m) { state.score = m[1]; state.total = m[2]; }
        }
        // Extraer bullets visibles
        if (!state.bullets.length) {
          var items = qsa('li', target);
          if (items.length) {
            state.bullets = items.map(function (li) {
              var t = (li.textContent || '').trim();
              var gap = /brecha|falta|sin /i.test(t);
              var ok = /\bok\b|definid|detectad|listo|correct|actualizad|respondes/i.test(t);
              return { t: t, gap: gap ? true : (ok ? false : false) };
            });
          }
        }
        mount();
      }
    });
    obs.observe(target, { attributes: true, childList: true, subtree: true, characterData: true });
  }

  function setResult(obj) {
    obj = obj || {};
    var st = parseScoreTotal(obj);
    if (st.score !== '') state.score = st.score;
    if (st.total !== '') state.total = st.total;
    if (Array.isArray(obj.bullets)) state.bullets = obj.bullets;
    if (obj.scoreLabel) state.scoreLabel = obj.scoreLabel;
    state.resultSeen = true;
    mount();
    // Actualizar puntaje visible en evento ya no necesario; se envía al submit.
  }

  function setExtra(obj) {
    window.DWLead._extra = Object.assign({}, window.DWLead._extra || {}, obj || {});
  }

  function init(config) {
    if (config) window.DW_LEAD_CONFIG = Object.assign({}, window.DW_LEAD_CONFIG || {}, config);
    // Si el resultado ya está visible, montar ya.
    var target = qs('#tp-result') || qs('.dw-tool-result');
    if (target && !target.hidden && (target.textContent || '').trim()) {
      state.resultSeen = true;
      if (state.score == null) {
        var m = (target.textContent || '').match(/(\d+)\s*(?:\/|de)\s*(\d+)/i);
        if (m) { state.score = m[1]; state.total = m[2]; }
      }
      mount();
    }
    observeResult();
  }

  window.DWLead = {
    __ready: true,
    init: init,
    setResult: setResult,
    setExtra: setExtra,
    _extra: {}
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }
})();
