/* AMV – Festas anteriores: parede de cartazes com ficha da edição e filtros.
   Sem JS, todas as fichas aparecem em sequência e os cartões levam até elas. */
(function () {
  'use strict';

  var parede = document.querySelector('[data-parede]');
  var painel = document.getElementById('detalhe');
  if (!parede || !painel) return;

  var cartoes = Array.prototype.slice.call(parede.querySelectorAll('a.ed[data-ed]'));
  var fichas = Array.prototype.slice.call(painel.querySelectorAll('.det'));
  var reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');
  var atual = null;

  function ajustarFixo() {
    // Fica "grudado" ao lado da parede só se couber inteiro na tela.
    painel.classList.toggle('fixo', painel.offsetHeight < window.innerHeight - 32);
  }

  function mostrar(id, focar) {
    var alvo = document.getElementById('ed-' + id);
    if (!alvo || fichas.indexOf(alvo) === -1) return false;
    atual = id;
    fichas.forEach(function (f) { f.hidden = f !== alvo; });
    cartoes.forEach(function (c) {
      if (c.getAttribute('data-ed') === id) c.setAttribute('aria-current', 'true');
      else c.removeAttribute('aria-current');
    });
    ajustarFixo();
    if (focar) {
      var titulo = alvo.querySelector('h3');
      var r = painel.getBoundingClientRect();
      var visivel = r.top >= 0 && r.top < window.innerHeight * 0.6;
      if (titulo) titulo.focus({ preventScroll: true });
      if (!visivel) painel.scrollIntoView({ behavior: reduzir.matches ? 'auto' : 'smooth', block: 'start' });
    }
    return true;
  }

  // Estado inicial: edição do endereço (#ed-2024) ou a 26ª.
  var inicial = /^#ed-(\d{4})$/.exec(window.location.hash);
  painel.setAttribute('data-pronto', '');
  if (!(inicial && mostrar(inicial[1], true))) mostrar('2026', false);

  // Cartões e botões "Mais recente / Mais antiga".
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#ed-"]');
    if (!link) return;
    var id = link.getAttribute('href').slice(4);
    if (mostrar(id, true)) {
      e.preventDefault();
      if (window.history && history.replaceState) history.replaceState(null, '', '#ed-' + id);
    }
  });

  window.addEventListener('hashchange', function () {
    var m = /^#ed-(\d{4})$/.exec(window.location.hash);
    if (m && m[1] !== atual) mostrar(m[1], true);
  });

  painel.addEventListener('toggle', ajustarFixo, true);
  window.addEventListener('resize', ajustarFixo);

  // Filtros: década e "Só com fotos".
  var filtros = document.querySelector('[data-filtros]');
  if (!filtros) return;
  var botoesDecada = Array.prototype.slice.call(filtros.querySelectorAll('[data-decada]'));
  var chave = filtros.querySelector('[data-so-fotos]');
  var estadoChave = chave.querySelector('.int-estado');
  var mostrando = filtros.querySelector('[data-mostrando]');
  var vazio = document.querySelector('[data-vazio]');
  var vazioTitulo = vazio && vazio.querySelector('[data-vazio-tit]');
  var ajuda = parede.querySelector('[data-ajuda]');
  var rotulos = { '2020': 'anos 2020', '2010': 'anos 2010', '2000': 'anos 2000', '1990': 'anos 1990' };
  var decada = 'todas';
  var soFotos = false;

  function passa(c, dec) {
    return (dec === 'todas' || c.getAttribute('data-decada') === dec) && (!soFotos || c.hasAttribute('data-fotos'));
  }

  function aplicar() {
    var n = 0;
    cartoes.forEach(function (c) {
      var ok = passa(c, decada);
      c.parentNode.hidden = !ok;
      if (ok) n++;
    });
    botoesDecada.forEach(function (b) {
      var k = b.getAttribute('data-decada');
      b.setAttribute('aria-pressed', k === decada ? 'true' : 'false');
      b.querySelector('.chip-n').textContent = cartoes.filter(function (c) { return passa(c, k); }).length;
    });
    chave.setAttribute('aria-checked', soFotos ? 'true' : 'false');
    if (estadoChave) estadoChave.textContent = soFotos ? 'ligado' : 'desligado';
    mostrando.textContent = n === 1 ? '1 edição' : n + ' edições';
    if (ajuda) ajuda.hidden = n === 0;
    if (vazio) {
      vazio.hidden = n > 0;
      if (n === 0 && vazioTitulo) {
        vazioTitulo.textContent = (decada === 'todas' ? 'Nenhuma edição' : 'Nenhuma edição dos ' + rotulos[decada])
          + (soFotos ? ' com fotos' : '') + ' no arquivo, por enquanto.';
      }
    }
  }

  botoesDecada.forEach(function (b) {
    b.addEventListener('click', function () { decada = b.getAttribute('data-decada'); aplicar(); });
  });
  chave.addEventListener('click', function () { soFotos = !soFotos; aplicar(); });
  var limpar = document.querySelector('[data-limpar]');
  if (limpar) limpar.addEventListener('click', function () { decada = 'todas'; soFotos = false; aplicar(); botoesDecada[0].focus(); });

  filtros.hidden = false;
  aplicar();
})();
