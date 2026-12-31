/* DOGWEB - Datos compartidos de las 5 herramientas gratuitas (fuente unica).
   Lo consumen las landings /herramientas/*.html a traves de assets/tool-page.js. */
window.DW_TOOLS = (function () {
  'use strict';
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(v, d) { var n = parseFloat(v); return isFinite(n) ? n : (d || 0); }
  function money(n) { return '$' + Math.round(n).toLocaleString('es-CO'); }

  var TOOLS = {
    visibilidad: {
      title: 'Checklist de Visibilidad Local y Google Maps',
      sub: '5 minutos para saber si su negocio aparece cuando lo buscan en su zona.',
      fields: [
        { name: 'negocio', label: 'Nombre del negocio', type: 'text', placeholder: 'Ej. Caf? La 85' },
        { name: 'zona', label: 'Zona o barrio', type: 'text', placeholder: 'Ej. Chapinero, Bogot?' },
        { name: 'sector', label: 'Sector (opcional)', type: 'select', options: ['Retail / comercio', 'Cl?nica / consultorio', 'Restaurante / cafeter?a', 'Gimnasio / spa', 'Servicios profesionales', 'Otro'] },
        { name: 'link_ficha', label: 'Enlace de tu ficha o perfil (opcional)', type: 'text', placeholder: 'Pega el enlace de Google Maps o tu perfil' },
        { name: 'p1', label: '?Tienes tu ficha de Google Business Profile reclamada y la administras?', type: 'select', options: ['No tengo ficha', 'Tengo ficha pero no la administro', 'S?, la administro'] },
        { name: 'p2', label: '?La categor?a principal y el nombre de la ficha describen tu negocio real (sin palabras de m?s)?', type: 'select', options: ['S?', 'No'] },
        { name: 'p3', label: '?Tu tel?fono, direcci?n y horarios est?n actualizados y son iguales a los de tu web y redes?', type: 'select', options: ['S?', 'No'] },
        { name: 'p4', label: '?Tienes fotos recientes (?ltimos 3 meses) de tu negocio o productos?', type: 'select', options: ['S?', 'No'] },
        { name: 'p5', label: '?Tienes al menos 10 rese?as y respondes las que recibes?', type: 'select', options: ['S?', 'No'] },
        { name: 'p6', label: '?Publicas novedades, ofertas o productos/servicios en tu ficha?', type: 'select', options: ['S?', 'No'] }
      ],
      calc: function (v) {
        var p1 = v.p1 || '';
        var noFicha = p1 === 'No tengo ficha';
        var p1ok = p1 === 'S?, la administro';
        var p2ok = !noFicha && v.p2 === 'S?';
        var p3ok = !noFicha && v.p3 === 'S?';
        var p4ok = !noFicha && v.p4 === 'S?';
        var p5ok = !noFicha && v.p5 === 'S?';
        var p6ok = !noFicha && v.p6 === 'S?';
        var pts = (p1ok ? 1 : 0) + (p2ok ? 1 : 0) + (p3ok ? 1 : 0) + (p4ok ? 1 : 0) + (p5ok ? 1 : 0) + (p6ok ? 1 : 0);
        var bullets = [];

        if (noFicha) {
          bullets.push({ t: 'Brecha: no tienes ficha de Google. Primer paso: crear y verificar tu ficha.', gap: true });
        } else if (p1ok) {
          bullets.push({ t: 'OK: ficha reclamada y administrada por ti.', gap: false });
        } else {
          bullets.push({ t: 'Brecha: tienes ficha pero no la administras. Recl?mala para controlar la informaci?n.', gap: true });
        }

        if (noFicha) {
          bullets.push({ t: 'Brecha: sin ficha, no hay categor?a ni nombre que revisar todav?a.', gap: true });
          bullets.push({ t: 'Brecha: sin ficha, no hay datos (tel?fono, direcci?n, horarios) para validar.', gap: true });
          bullets.push({ t: 'Brecha: sin ficha, no hay fotos recientes publicadas.', gap: true });
          bullets.push({ t: 'Brecha: sin ficha, no hay rese?as que gestionar.', gap: true });
          bullets.push({ t: 'Brecha: sin ficha, no hay novedades ni publicaciones activas.', gap: true });
        } else {
          bullets.push(p2ok
            ? { t: 'OK: categor?a y nombre alineados con tu negocio real.', gap: false }
            : { t: 'Brecha: revisa categor?a y nombre para que describan tu negocio real (sin palabras de m?s).', gap: true });
          bullets.push(p3ok
            ? { t: 'OK: tel?fono, direcci?n y horarios consistentes en tus canales.', gap: false }
            : { t: 'Brecha: tel?fono, direcci?n u horarios no est?n consistentes en todos tus canales.', gap: true });
          bullets.push(p4ok
            ? { t: 'OK: tienes fotos recientes de tu negocio o productos.', gap: false }
            : { t: 'Brecha: faltan fotos recientes (?ltimos 3 meses) de tu negocio o productos.', gap: true });
          bullets.push(p5ok
            ? { t: 'OK: tienes rese?as y respondes las que recibes.', gap: false }
            : { t: 'Brecha: faltan rese?as o respuestas a las rese?as recibidas.', gap: true });
          bullets.push(p6ok
            ? { t: 'OK: publicas novedades, ofertas o productos/servicios en tu ficha.', gap: false }
            : { t: 'Brecha: no publicas novedades, ofertas o productos/servicios en tu ficha.', gap: true });
        }

        var zona = (v.zona || 'tu zona').trim();
        var negocio = (v.negocio || 'tu negocio').trim();
        var finding;
        if (noFicha) {
          finding = 'Lectura seg?n tus respuestas: ' + negocio + ' a?n no tiene una ficha de Google para administrar. El primer paso es crearla y verificarla para empezar a aparecer en b?squedas locales de ' + zona + '.';
        } else if (pts <= 2) {
          finding = 'Lectura seg?n tus respuestas: hay se?ales locales importantes por completar para que ' + negocio + ' sea m?s f?cil de encontrar en ' + zona + '.';
        } else if (pts <= 4) {
          finding = 'Lectura seg?n tus respuestas: ya tienes una base, pero a?n hay se?ales locales por ajustar para que ' + negocio + ' gane claridad en b?squedas de ' + zona + '.';
        } else {
          finding = 'Lectura seg?n tus respuestas: tienes una base s?lida de se?ales locales. El siguiente paso es pulir detalles y mantener la ficha activa en ' + zona + '.';
        }

        return {
          score: pts + '/6',
          total: 6,
          scoreLabel: 'LECTURA SEG?N TUS RESPUESTAS',
          finding: finding,
          bullets: bullets,
          wa: 'Hola Alejandro, hice el Checklist de Visibilidad Local. Mi negocio es ' + (v.negocio || 'N/D') + ' (' + (v.sector || 'N/D') + ') en ' + (v.zona || 'N/D') + '. Saqu? ' + pts + ' de 6. ?Revisamos mi ficha 15 minutos?'
        };
      }
    },
    fuga: {
      title: 'Calculadora de Fuga por Demora en Respuesta',
      sub: 'Cuántos clientes potenciales se enfrían mientras su negocio tarda en contestar.',
      fields: [
        { name: 'consultas', label: 'Consultas recibidas al día', type: 'number', placeholder: 'Ej. 20' },
        { name: 'tiempo', label: 'Tiempo promedio de respuesta', type: 'select', options: ['Menos de 5 minutos', '5 a 30 minutos', '1 a 4 horas', 'Más de 4 horas'] },
        { name: 'canal', label: 'Canal principal', type: 'select', options: ['WhatsApp', 'Instagram / Facebook', 'Llamadas', 'Formulario web', 'Apps de delivery'] },
        { name: 'ticket', label: 'Ticket promedio (COP)', type: 'number', placeholder: 'Ej. 60000' }
      ],
      calc: function (v) {
        var rates = { 'Menos de 5 minutos': 0.05, '5 a 30 minutos': 0.20, '1 a 4 horas': 0.45, 'Más de 4 horas': 0.70 };
        var rate = rates[v.tiempo] || 0.2;
        var lost = num(v.consultas) * 30 * num(v.ticket) * rate;
        var lostMsgs = Math.round(num(v.consultas) * 30 * rate);
        return {
          score: money(lost) + '/mes', scoreLabel: 'FUGA ESTIMADA POR DEMORA',
          finding: 'Con ' + num(v.consultas) + ' consultas/día por ' + esc(v.canal || 'tu canal') + ' y una respuesta de ' + esc((v.tiempo || '').toLowerCase()) + ', alrededor de ' + lostMsgs + ' conversaciones al mes se enfrían antes de su respuesta.',
          bullets: [
            { t: 'Consultas/mes: ' + Math.round(num(v.consultas) * 30) },
            { t: 'Tasa de enfriamiento estimada: ' + Math.round(rate * 100) + '%' },
            { t: 'Ticket promedio: ' + money(num(v.ticket)) },
            { t: 'Oportunidad: responder en menos de 5 min reduce la fuga a ~5%', gap: true }
          ],
          wa: 'Hola Alejandro, usé la Calculadora de Fuga. Recibo ' + num(v.consultas) + ' consultas/día por ' + (v.canal || 'WhatsApp') + ', respondo en ' + (v.tiempo || 'N/D').toLowerCase() + ' y mi ticket es ' + money(num(v.ticket)) + '. La fuga estimada es ' + money(lost) + '/mes. ¿Me ayudan a automatizar la respuesta?'
        };
      }
    },
    web: {
      title: 'Evaluador: ¿Web, Landing o Catálogo?',
      sub: 'Un veredicto directo según cómo compran sus clientes hoy.',
      fields: [
        { name: 'tipo', label: 'Tipo de negocio', type: 'select', options: ['Restaurante / cafetería', 'Clínica / consultorio', 'Retail / tienda', 'Servicios profesionales', 'Gimnasio / spa', 'Otro'] },
        { name: 'canal', label: '¿Dónde vende hoy?', type: 'select', options: ['Solo redes sueltas', 'Envío de catálogo y precios a mano', 'Plataforma de pedidos / reservas', 'Sitio web propio'] },
        { name: 'objetivo', label: 'Objetivo principal', type: 'select', options: ['Más clientes nuevos', 'Más citas o pedidos', 'Subir el ticket promedio'] },
        { name: 'webactual', label: '¿Tiene web actualmente?', type: 'select', options: ['No tengo', 'Tengo, pero no me trae clientes', 'Tengo y funciona bien'] }
      ],
      calc: function (v) {
        var verdict = 'Landing de captación', reason = 'Necesita una página enfocada en una sola acción: solicitar información o agendar.';
        if (v.canal === 'Solo redes sueltas') { verdict = 'Catálogo + Landing'; reason = 'Sus clientes dependen de publicaciones sueltas; un catálogo ordenado con WhatsApp directo convierte mejor.'; }
        if (v.canal === 'Envío de catálogo y precios a mano') { verdict = 'Catálogo digital'; reason = 'Está perdiendo tiempo enviando precios uno por uno; un catálogo con precios claros trabaja por usted.'; }
        if (v.objetivo === 'Más citas o pedidos') { verdict = 'Landing con reserva'; reason = 'Su Prioridad es agendar o recibir pedidos: la web debe llevar a ese botón, no a un menú amplio.'; }
        if (v.webactual === 'Tengo, pero no me trae clientes') { verdict = 'Web optimizada + SEO local'; reason = 'Ya tiene el activo; lo que falta es velocidad, contenido local y un camino claro al WhatsApp.'; }
        return {
          score: verdict, scoreLabel: 'RECOMENDACIÓN',
          finding: reason,
          bullets: [
            { t: 'Negocio: ' + esc(v.tipo || 'N/D') },
            { t: 'Canal actual: ' + esc(v.canal || 'N/D') },
            { t: 'Objetivo: ' + esc(v.objetivo || 'N/D') },
            { t: 'Entrega sugerida: 72 horas (Sprint DogWeb)', gap: true }
          ],
          wa: 'Hola Alejandro, hice el Evaluador y me recomienda ' + verdict + '. Mi negocio es ' + (v.tipo || 'N/D') + ', vendo por ' + (v.canal || 'N/D') + ' y quiero ' + (v.objetivo || 'N/D').toLowerCase() + '. ¿Armamos la propuesta?'
        };
      }
    },
    vision: {
      title: 'Checklist de Operación con Visión IA (Hikvision / Dahua)',
      sub: 'Descubra si sus cámaras solo graban o si pueden entregar datos útiles a su operación.',
      fields: [
        { name: 'marca', label: 'Marca de cámaras', type: 'select', options: ['Hikvision', 'Dahua', 'Otra / no sé', 'No tengo cámaras'] },
        { name: 'operativas', label: '¿Están operativas?', type: 'select', options: ['Sí, todas', 'Sí, pero algunas fallan', 'No, están en almacén', 'No tengo'] },
        { name: 'problema', label: '¿Qué quiere ordenar u observar?', type: 'select', options: ['Conteo de personas', 'Arqueo / conciliación', 'Flujo horario', 'Detección de anomalías operativas', 'Aún no lo sé'] },
        { name: 'contacto', label: 'Teléfono / WhatsApp', type: 'tel', placeholder: '+57 3xx xxx xxxx' }
      ],
      calc: function (v) {
        var ready = (v.marca === 'Hikvision' || v.marca === 'Dahua') && (v.operativas === 'Sí, todas' || v.operativas === 'Sí, pero algunas fallan');
        var bullets = [
          { t: 'Equipo ' + esc(v.marca || 'N/D') + ': ' + (ready ? 'apto para visión IA' : 'requiere revisión previa'), gap: !ready },
          { t: 'Estado: ' + esc(v.operativas || 'N/D') },
          { t: 'Caso de uso: ' + esc(v.problema || 'N/D') },
          { t: ready ? 'Sin licencias costosas en prueba: se mide con datos reales' : 'Paso 1: inventario y puesta en marcha del equipo', gap: !ready }
        ];
        return {
          score: ready ? 'LISTO PARA MEDIR' : 'REQUIERE REVISIÓN', scoreLabel: 'ESTADO OPERATIVO',
          finding: ready ? 'Su equipo puede apoyar ' + esc((v.problema || 'su operación').toLowerCase()) + ' y convertir video en datos para un panel; sin depender de vigilancia ni licencias innecesarias.'
                         : 'Antes de medir, conviene revisar el estado del equipo y definir un solo problema operativo a observar.',
          bullets: bullets,
          wa: 'Hola Alejandro, hice el Checklist de Operación con Visión IA. Tengo ' + (v.marca || 'N/D') + ', estado: ' + (v.operativas || 'N/D') + ', y quiero observar ' + (v.problema || 'N/D').toLowerCase() + '. Resultado: ' + (ready ? 'listo para medir' : 'requiere revisión') + '. ¿Me muestran un panel con mis datos?'
        };
      }
    },
    ticket: {
      title: 'Simulador de Ticket Promedio',
      sub: 'Combos y adicionales para vender más sin bajar margen.',
      fields: [
        { name: 'producto', label: 'Producto o servicio principal', type: 'text', placeholder: 'Ej. Café + pastel' },
        { name: 'ticket', label: 'Ticket actual estimado (COP)', type: 'number', placeholder: 'Ej. 25000' },
        { name: 'zona', label: 'Zona', type: 'text', placeholder: 'Ej. Centro, Bogotá' },
        { name: 'adicionales', label: '¿Vende adicionales hoy?', type: 'select', options: ['No, solo el producto principal', 'Sí, pero sin estructura', 'Sí, combos definidos'] }
      ],
      calc: function (v) {
        var base = num(v.ticket), uplift = v.adicionales === 'Sí, combos definidos' ? 0.12 : 0.25;
        var target = base * (1 + uplift);
        var name = (v.producto || 'su producto').trim();
        return {
          score: money(target), scoreLabel: 'TICKET POTENCIAL',
          finding: 'Con ' + esc(name) + ' en ' + esc(v.zona || 'su zona') + ' y ' + esc((v.adicionales || '').toLowerCase()) + ', una estructura de 3 combos puede subir el ticket cerca de ' + Math.round(uplift * 100) + '% sin cambiar su precio base.',
          bullets: [
            { t: 'Combo 1: ' + name + ' + adicional dulce/salado' },
            { t: 'Combo 2: versión duo para compartir' },
            { t: 'Combo 3: promoción por hora valle' },
            { t: 'Ticket actual ' + money(base) + ' → potencial ' + money(target), gap: true }
          ],
          wa: 'Hola Alejandro, usé el Simulador de Ticket. Vendo ' + (v.producto || 'N/D') + ' en ' + (v.zona || 'N/D') + ', ticket actual ' + money(base) + ', potencial ' + money(target) + '. ¿Aplicamos un piloto con mi carta?'
        };
      }
    }
  };


  var WA = '573337450634';

  /* Envia el lead a web3forms (o al webhook n8n cuando se configure).
     opts = {key, tool, values, contact, accessKey, webhook, statusEl, origin} */
  function sendLead(opts) {
    opts = opts || {};
    var tool = opts.tool || {};
    var values = opts.values || {};
    var contact = opts.contact || '';
    var fd = new FormData();
    if (opts.accessKey) fd.append('access_key', opts.accessKey);
    fd.append('_subject', 'Lead Free - ' + (tool.title || opts.key || 'herramienta'));
    fd.append('_template', 'table');
    fd.append('_honey', '');
    fd.append('herramienta', tool.title || '');
    fd.append('origen', opts.origin || ('free-tool:' + (opts.key || '')));
    fd.append('sector', values.sector || values.tipo || values.marca || '');
    fd.append('zona', values.zona || '');
    fd.append('urgencia', values.tiempo || values.operativas || values.objetivo || 'media');
    fd.append('contacto', contact);
    Object.keys(values).forEach(function (k) { fd.append('dato_' + k, values[k]); });
    var st = opts.statusEl;
    return fetch(opts.webhook || 'https://api.web3forms.com/submit', { method: 'POST', body: fd, mode: 'cors' })
      .then(function () {
        if (st) st.textContent = 'Diagnostico registrado. Si no se abre WhatsApp, escribanos al ' + WA + '.';
        return true;
      })
      .catch(function () {
        if (st) st.textContent = 'Registro no disponible. Escribanos directamente al ' + WA + '.';
        return false;
      });
  }

  /* Tracking CSP-safe (GTM/GA4 + Meta Pixel si existen). No carga nada externo. */
  function track(event, params) {
    try {
      var payload = Object.assign({ event: event }, params || {});
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(payload);
      if (typeof window.gtag === 'function') window.gtag('event', event, params || {});
      if (typeof window.fbq === 'function') {
        var map = { ViewContent: 'ViewContent', tool_click: 'ViewContent', select_tool: 'ViewContent', tool_completed: 'Lead' };
        var fbEvent = map[event] || 'CustomEvent';
        if (fbEvent === 'CustomEvent') window.fbq('trackCustom', event, params || {});
        else window.fbq('track', fbEvent, params || {});
      }
    } catch (e) { /* no romper la herramienta si el pixel falla */ }
  }

  return { TOOLS: TOOLS, esc: esc, num: num, money: money, sendLead: sendLead, WA: WA, track: track };
})();
