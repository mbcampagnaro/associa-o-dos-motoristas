/* AMV – página "A Festa 2027": cartaz ampliado e link de compartilhar. */
(function () {
  'use strict';

  // Cartaz ampliado: sem JS (ou sem <dialog>), o link abre a imagem grande.
  var dialogo = document.getElementById('cartaz-ampliado');
  var gatilho = document.querySelector('[data-ampliar]');
  if (dialogo && gatilho && typeof dialogo.showModal === 'function') {
    gatilho.addEventListener('click', function (e) {
      e.preventDefault();
      dialogo.showModal();
      var fechar = dialogo.querySelector('[data-fechar]');
      if (fechar) fechar.focus();
    });
    dialogo.querySelector('[data-fechar]').addEventListener('click', function () {
      dialogo.close();
    });
    // toque fora do conteúdo (no fundo) fecha
    dialogo.addEventListener('click', function (e) {
      if (e.target === dialogo) dialogo.close();
    });
    dialogo.addEventListener('close', function () {
      gatilho.focus();
    });
  }

  // "Enviar no WhatsApp": usa o endereço desta página (canonical), seja em /novo/ ou na raiz.
  var canonical = document.querySelector('link[rel="canonical"]');
  var endereco = canonical ? canonical.href : location.href.split('#')[0];
  document.querySelectorAll('[data-compartilhar]').forEach(function (a) {
    a.href = 'https://wa.me/?text=' + encodeURIComponent(a.getAttribute('data-compartilhar') + ' ' + endereco);
  });
})();
