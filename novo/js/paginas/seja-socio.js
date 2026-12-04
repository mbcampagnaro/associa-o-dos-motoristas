/* AMV – Seja sócio, fase 1: o formulário "Quero ser sócio" valida os campos
   e abre o WhatsApp da AMV com a mensagem pronta. Sem dependências. */
(function () {
  'use strict';

  var form = document.getElementById('form-socio');
  if (!form) return;

  var WHATS = 'https://wa.me/5554991346099?text=';
  var resumo = document.getElementById('resumo-erros');
  var resumoTit = document.getElementById('resumo-tit');
  var resumoLista = document.getElementById('resumo-lista');
  var sucesso = document.getElementById('form-sucesso');
  var sucessoLink = document.getElementById('sucesso-link');
  var ICONE = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>';

  function limpar(v) { return (v || '').replace(/\s+/g, ' ').trim(); }
  function semPonto(v) { return limpar(v).replace(/[.\s]+$/, ''); }
  function digitos(v) { return (v || '').replace(/\D/g, ''); }

  // Tira o 55 do Brasil, se a pessoa escreveu.
  function numeroNacional(v) {
    var d = digitos(v);
    if ((d.length === 12 || d.length === 13) && d.indexOf('55') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return d;
  }

  function formatarWhats(v) {
    var d = numeroNacional(v);
    if (d.length === 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    if (d.length === 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return limpar(v);
  }

  var campos = [
    {
      id: 'cad-nome',
      resumo: 'Nome completo: escreva nome e sobrenome.',
      validar: function (v) {
        v = limpar(v);
        if (!v) return 'Erro: escreva seu nome completo.';
        if (v.split(' ').length < 2) return 'Erro: escreva seu nome completo, com sobrenome.';
        return '';
      }
    },
    {
      id: 'cad-whats',
      resumo: 'WhatsApp: escreva o número com DDD.',
      validar: function (v) {
        if (!limpar(v)) return 'Erro: escreva o seu WhatsApp com DDD. Ex.: (54) 99999-9999';
        var d = numeroNacional(v);
        if (d.length !== 10 && d.length !== 11) return 'Erro: confira o número. Escreva com DDD. Ex.: (54) 99999-9999';
        return '';
      }
    },
    {
      id: 'cad-cidade',
      resumo: 'Cidade: escreva onde você mora.',
      validar: function (v) {
        if (limpar(v).length < 2) return 'Erro: escreva a cidade onde você mora.';
        return '';
      }
    }
  ];

  campos.forEach(function (c) {
    c.input = document.getElementById(c.id);
    c.campo = c.input.closest('.campo');
    c.erro = c.campo.querySelector('.erro-msg');
  });

  function mostrarErro(c, msg) {
    if (msg) {
      c.campo.classList.add('com-erro');
      c.input.setAttribute('aria-invalid', 'true');
      c.erro.innerHTML = ICONE + '<span></span>';
      c.erro.lastChild.textContent = msg;
    } else {
      c.campo.classList.remove('com-erro');
      c.input.removeAttribute('aria-invalid');
      c.erro.textContent = '';
    }
  }

  function atualizarResumo(erros) {
    resumoLista.textContent = '';
    if (!erros.length) { resumo.hidden = true; return; }
    resumoTit.textContent = erros.length === 1
      ? 'Erro: confira 1 campo antes de enviar.'
      : 'Erro: confira ' + erros.length + ' campos antes de enviar.';
    erros.forEach(function (c) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + c.id;
      a.textContent = c.resumo;
      a.addEventListener('click', function (e) {
        e.preventDefault();
        c.input.focus();
      });
      li.appendChild(a);
      resumoLista.appendChild(li);
    });
    resumo.hidden = false;
  }

  // Depois de um erro, confere de novo enquanto a pessoa corrige.
  campos.forEach(function (c) {
    c.input.addEventListener('input', function () {
      if (c.campo.classList.contains('com-erro') && !c.validar(c.input.value)) {
        mostrarErro(c, '');
        var restantes = campos.filter(function (x) { return x.campo.classList.contains('com-erro'); });
        if (!restantes.length) resumo.hidden = true;
      }
    });
  });

  var whats = document.getElementById('cad-whats');
  whats.addEventListener('blur', function () {
    var d = numeroNacional(whats.value);
    if (d.length === 10 || d.length === 11) whats.value = formatarWhats(whats.value);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    sucesso.hidden = true;

    var erros = [];
    campos.forEach(function (c) {
      var msg = c.validar(c.input.value);
      mostrarErro(c, msg);
      if (msg) erros.push(c);
    });
    atualizarResumo(erros);

    if (erros.length) {
      resumo.focus();
      return;
    }

    var nome = semPonto(campos[0].input.value);
    var fone = formatarWhats(campos[1].input.value);
    var cidade = semPonto(campos[2].input.value);
    campos[1].input.value = fone;

    var texto = 'Olá! Quero ser sócio da AMV. Nome: ' + nome + '. Cidade: ' + cidade + '. Meu WhatsApp: ' + fone + '.';
    var url = WHATS + encodeURIComponent(texto);

    sucessoLink.href = url;
    sucesso.hidden = false;
    sucesso.focus();
    window.open(url, '_blank', 'noopener');
  });
})();
