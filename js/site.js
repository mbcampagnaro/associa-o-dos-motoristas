/* AMV – site novo: comportamentos comuns (sem dependências). */
(function () {
  'use strict';

  // Menu do celular: abre/fecha a navegação principal.
  var botao = document.querySelector('.btn-menu');
  var nav = document.getElementById('menu-principal');
  if (botao && nav) {
    var rotulo = botao.querySelector('.rotulo-menu');
    function definir(aberto) {
      botao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      nav.classList.toggle('aberto', aberto);
      if (rotulo) rotulo.textContent = aberto ? 'Fechar' : 'Menu';
    }
    botao.addEventListener('click', function () {
      definir(botao.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) definir(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') {
        definir(false);
        botao.focus();
      }
    });
  }

  // Contagem regressiva para a festa: [data-contagem="2027-01-08"] recebe "Faltam N dias".
  document.querySelectorAll('[data-contagem]').forEach(function (el) {
    var alvo = new Date(el.getAttribute('data-contagem') + 'T00:00:00-03:00');
    var hoje = new Date();
    var dias = Math.ceil((alvo - hoje) / 86400000);
    var saida = el.querySelector('[data-contagem-texto]') || el;
    if (dias > 1) saida.textContent = 'Faltam ' + dias + ' dias';
    else if (dias === 1) saida.textContent = 'É amanhã!';
    else if (dias > -3) saida.textContent = 'É hoje! Venha para a sede';
    else el.hidden = true;
  });

  // Botões "copiar" ([data-copiar="texto"]) com aviso acessível.
  document.querySelectorAll('[data-copiar]').forEach(function (b) {
    b.addEventListener('click', function () {
      var texto = b.getAttribute('data-copiar');
      var aviso = document.getElementById(b.getAttribute('aria-describedby') || '') || null;
      function pronto() { if (aviso) aviso.textContent = 'Copiado!'; }
      if (navigator.clipboard) navigator.clipboard.writeText(texto).then(pronto, pronto);
    });
  });
})();
