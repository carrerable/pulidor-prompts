/*
 * Pulidor de prompts: lógica de la página. Sin dependencias; no guarda nada en el navegador.
 * Modo demo: abre la página con ?demo=1 para ver un resultado de ejemplo sin llamar al backend
 * (sirve para revisar el diseño con un servidor estático). ?demo=error simula un error del servidor.
 */
(function () {
  'use strict';

  var EJEMPLOS = {
    negocio: 'kiero q me ayude a aser un post para vender mis pasteles en insta, son pasteles de cumple y tengo promo esta semana',
    estudiante: 'nesesito entender la fotosintesis para mi examen de biologia de maniana, explicamelo facil y con ejemplos',
    oficina: 'tengo q mandarle un correo a mi jefe pa pedirle q me cambie el horario porq entro muy temprano, q no suene grosero'
  };
  var MAX = 2000;

  var form = document.getElementById('formulario');
  var campo = document.getElementById('texto');
  var cuenta = document.getElementById('cuenta');
  var btnPulir = document.getElementById('pulir');
  var errorEl = document.getElementById('error');
  var resultado = document.getElementById('resultado');
  var promptEl = document.getElementById('prompt');
  var insignia = document.getElementById('insignia');
  var btnCopiar = document.getElementById('copiar');
  var params = new URLSearchParams(window.location.search);
  var demo = params.get('demo');
  var timerCopiar = null;

  function actualizarCuenta() {
    cuenta.textContent = String(campo.value.length);
  }

  function mostrarError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
  }

  function limpiarError() {
    errorEl.hidden = true;
    errorEl.textContent = '';
  }

  function ocupado(si) {
    btnPulir.disabled = si;
    btnPulir.textContent = si ? 'Puliendo…' : 'Pulir mi prompt';
    if (si) { btnPulir.setAttribute('aria-busy', 'true'); } else { btnPulir.removeAttribute('aria-busy'); }
  }

  function formatoSegundos(ms) {
    return (ms / 1000).toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }

  function mostrarResultado(datos) {
    promptEl.textContent = datos.prompt;
    insignia.textContent = 'Modelo: ' + datos.modelo + ' · ' + formatoSegundos(datos.ms) + ' s';
    resultado.hidden = false;
    btnCopiar.textContent = 'Copiar';
    btnCopiar.classList.remove('copiado');
    resultado.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  }

  // Devuelve una promesa con {prompt, modelo, ms}; rechaza con Error cuyo message ya está listo para mostrar.
  function pedirPrompt(texto) {
    if (demo === '1') {
      return new Promise(function (ok) {
        setTimeout(function () {
          ok({
            prompt: 'Actúa como un experto en marketing para redes sociales.\n\nObjetivo: crear una publicación de Instagram para vender pasteles de cumpleaños.\n\nContexto: soy dueño de un negocio pequeño de pasteles y tengo una promoción esta semana.\n\nTareas:\n1. Escribe 3 opciones de texto para la publicación.\n2. Sugiere 5 hashtags relevantes.\n3. Propone una idea de foto o video.\n\nRestricciones: tono cercano y alegre, máximo 80 palabras por opción.\n\nResultado esperado: tres textos listos para copiar y pegar, con los hashtags y la idea visual.',
            modelo: 'meta-llama/Meta-Llama-3.1-8B-Instruct',
            ms: 1840
          });
        }, 700);
      });
    }
    if (demo === 'error') {
      return new Promise(function (_, no) {
        setTimeout(function () { no(new Error('Estamos recibiendo muchas visitas. Intenta de nuevo en un minuto.')); }, 500);
      });
    }
    return fetch('/api/pulir', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto: texto })
    }).then(function (resp) {
      return resp.json().catch(function () { return null; }).then(function (datos) {
        if (resp.ok && datos && typeof datos.prompt === 'string') { return datos; }
        var msg = datos && typeof datos.error === 'string' && datos.error
          ? datos.error
          : 'Algo salió mal. Intenta de nuevo.';
        throw new Error(msg);
      });
    }, function () {
      throw new Error('No pudimos conectar. Intenta de nuevo.');
    });
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (btnPulir.disabled) { return; }
    var texto = campo.value.trim();
    limpiarError();
    if (!texto) {
      mostrarError('Escribe tu idea primero, aunque sea corta.');
      campo.focus();
      return;
    }
    if (texto.length > MAX) {
      mostrarError('Tu texto es muy largo. El máximo es de 2000 caracteres.');
      campo.focus();
      return;
    }
    ocupado(true);
    pedirPrompt(texto).then(mostrarResultado, function (err) {
      mostrarError(err.message);
    }).then(function () { ocupado(false); });
  });

  campo.addEventListener('input', actualizarCuenta);

  Array.prototype.forEach.call(document.querySelectorAll('[data-ejemplo]'), function (b) {
    b.addEventListener('click', function () {
      campo.value = EJEMPLOS[b.getAttribute('data-ejemplo')] || '';
      actualizarCuenta();
      limpiarError();
      campo.focus();
    });
  });

  btnCopiar.addEventListener('click', function () {
    var texto = promptEl.textContent;
    var listo = function () {
      btnCopiar.textContent = '¡Copiado!';
      btnCopiar.classList.add('copiado');
      clearTimeout(timerCopiar);
      timerCopiar = setTimeout(function () {
        btnCopiar.textContent = 'Copiar';
        btnCopiar.classList.remove('copiado');
      }, 2500);
    };
    var fallo = function () { mostrarError('No pudimos copiar. Selecciona el texto y cópialo a mano.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(listo, fallo);
    } else {
      fallo();
    }
  });

  actualizarCuenta();
})();
