/* AMV – Home: destaque do número da contagem e paginação das edições. */
(function () {
  'use strict';

  // 1) Contagem: site.js escreve "Faltam N dias"; aqui o número ganha destaque.
  //    Roda depois de site.js (DOMContentLoaded vem após todos os scripts defer).
  document.addEventListener('DOMContentLoaded', function () {
    var alvo = document.querySelector('.home-hero [data-contagem-texto]');
    if (!alvo) return;
    var m = /^Faltam (\d+) dias$/.exec(alvo.textContent.trim());
    if (!m) return;
    alvo.textContent = 'Faltam ';
    var num = document.createElement('span');
    num.className = 'contagem-num';
    num.textContent = m[1];
    alvo.appendChild(num);
    alvo.appendChild(document.createTextNode(' dias'));
  });

  // 2) Festas anteriores: no desktop, 5 edições por vez com "Mais recentes" / "Mais antigas".
  //    No celular, o CSS mostra só as 4 primeiras e o botão "Ver todas as edições".
  var lista = document.getElementById('lista-edicoes');
  var nav = document.querySelector('[data-edicoes-nav]');
  if (!lista || !nav || !window.matchMedia) return;

  var itens = Array.prototype.slice.call(lista.children);
  var status = nav.querySelector('[data-edicoes-status]');
  var voltar = nav.querySelector('[data-edicoes="voltar"]');
  var avancar = nav.querySelector('[data-edicoes="avancar"]');
  var porPagina = 5;
  var total = Math.ceil(itens.length / porPagina);
  var pagina = 0;
  var desktop = window.matchMedia('(min-width: 900px)');

  function desenhar(anunciar) {
    if (!desktop.matches) {
      nav.hidden = true;
      itens.forEach(function (li) { li.hidden = false; });
      return;
    }
    nav.hidden = false;
    var inicio = pagina * porPagina;
    var fim = Math.min(inicio + porPagina, itens.length);
    itens.forEach(function (li, i) { li.hidden = i < inicio || i >= fim; });
    voltar.setAttribute('aria-disabled', pagina === 0 ? 'true' : 'false');
    avancar.setAttribute('aria-disabled', pagina >= total - 1 ? 'true' : 'false');
    var texto = 'Edições ' + (inicio + 1) + ' a ' + fim + ' de ' + itens.length;
    if (anunciar || status.textContent !== texto) status.textContent = texto;
  }

  voltar.addEventListener('click', function () {
    if (pagina > 0) { pagina--; desenhar(true); }
  });
  avancar.addEventListener('click', function () {
    if (pagina < total - 1) { pagina++; desenhar(true); }
  });
  if (desktop.addEventListener) desktop.addEventListener('change', function () { desenhar(false); });
  else if (desktop.addListener) desktop.addListener(function () { desenhar(false); });

  desenhar(false);
})();
