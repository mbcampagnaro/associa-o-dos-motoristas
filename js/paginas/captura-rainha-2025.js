/* AMV – Acesso às fotos (captura-rainha-2025).
   Cadastro (nome, e-mail, WhatsApp) antes de abrir a galeria no Google Drive.
   Mantém a lógica do site atual: mesmas validações, mesmo endpoint e corpo
   enviado, mesma allowlist de redirecionamento, mesmo destino padrão e os
   mesmos itens de localStorage. Quem já se cadastrou vê o formulário de novo,
   como no site atual. */
(function () {
  'use strict';

  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbyS8DhiWuNVdlkAKqIm5ooIlLdXDOryXx8iQlqMKdADG-_BKo8eBFdXtKBeIyYT322g/exec';

  // Destino padrão caso nenhum redirect válido seja informado
  var DEFAULT_REDIRECT = 'https://drive.google.com/drive/folders/17BCh8PzznRFT6B4ZvAPujntHpLKUFhr2?usp=sharing';

  // Domínios permitidos para redirecionamento (evita open redirect)
  var ALLOWED_REDIRECT_HOSTS = ['drive.google.com', 'docs.google.com'];

  // Nome das galerias conhecidas (pasta do Drive -> rótulo mostrado na página)
  var GALERIAS = {
    '15n6F6ZgkZVKk2e9MOfIsYjkhl9Bprw67': 'Festa 2026',
    '17BCh8PzznRFT6B4ZvAPujntHpLKUFhr2': 'Escolha da Rainha 2025',
    '1pjrX8F9gopUSHB6oamqPdRIjfbyKXK1V': 'Festa 2024',
    '1Y5cpflbIcN90FA6Ubu8oZ3RZ2mntUtTG': 'Festa 2023',
    '1lDXBjrHVs6IYIgLZ_PwvqQNwtqKCJjui': 'Festa 2022',
    '1dZKhFOtto5RDgfrkJhf_FDhkCpzva-5J': 'Festa 2020',
    '1PQQNjL7FnFS51npj3AVZfq-m9bzder95': 'Festa 2018',
    '1kH-P-YjC7594OvQvswn-h5JwaPJmHcyk': 'Festa 2017',
    '1dNbRdV91YnRY6DwBwDv9s4j75SZV-WQV': 'Festa 2012'
  };

  function getURLParameter(name) {
    var urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
  }

  // Valida o parâmetro 'redirect' contra uma allowlist. Só aceita
  // links https do Google Drive/Docs; qualquer outra coisa cai no padrão.
  function getSafeRedirect() {
    var raw = getURLParameter('redirect');
    if (!raw) return DEFAULT_REDIRECT;
    try {
      var url = new URL(raw, window.location.origin);
      if (url.protocol === 'https:' && ALLOWED_REDIRECT_HOSTS.indexOf(url.hostname) !== -1) {
        return url.href;
      }
    } catch (e) {
      // URL malformada — usa o padrão
    }
    return DEFAULT_REDIRECT;
  }

  var redirectLink = getSafeRedirect();

  var form = document.getElementById('captura-form');
  if (!form) return;

  var botao = document.getElementById('captura-enviar');
  var rotuloBotao = document.getElementById('captura-enviar-rotulo');
  var enviando = document.getElementById('captura-enviando');
  var sucesso = document.getElementById('captura-sucesso');
  var erroGeral = document.getElementById('captura-erro');
  var fotosLink = document.getElementById('captura-abrir');

  // Botão "Abrir as fotos" aponta para o destino validado
  if (fotosLink && redirectLink) fotosLink.href = redirectLink;

  // Mostra o nome da galeria quando o link é de uma pasta conhecida
  try {
    var pasta = /\/folders\/([^/?#]+)/.exec(new URL(redirectLink).pathname);
    var nomeGaleria = pasta && GALERIAS[pasta[1]];
    if (nomeGaleria) {
      document.getElementById('captura-galeria-nome').textContent = nomeGaleria;
      document.getElementById('captura-galeria').hidden = false;
    }
  } catch (e) { /* sem rótulo */ }

  // ---------- validação (mesmas regras do site atual) ----------
  var REGRAS = {
    nome: function (v) { return v.length >= 2; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); },
    whatsapp: function (v) { return /^\(\d{2}\)\s\d{4,5}-\d{4}$/.test(v); }
  };

  function valor(id) { return document.getElementById(id).value.trim(); }

  function marcarErro(id, comErro) {
    var input = document.getElementById(id);
    var campo = input.closest('.campo');
    var ajuda = input.getAttribute('data-ajuda');
    var descr = comErro ? [id + '-erro'] : [];
    if (ajuda) descr.push(ajuda);
    if (campo) campo.classList.toggle('com-erro', comErro);
    if (comErro) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    if (descr.length) input.setAttribute('aria-describedby', descr.join(' '));
    else input.removeAttribute('aria-describedby');
  }

  function validateForm() {
    var primeiro = null;
    Object.keys(REGRAS).forEach(function (id) {
      var ok = REGRAS[id](valor(id));
      marcarErro(id, !ok);
      if (!ok && !primeiro) primeiro = document.getElementById(id);
    });
    if (primeiro) primeiro.focus();
    return !primeiro;
  }

  // Tira o aviso de erro assim que o campo fica certo
  Object.keys(REGRAS).forEach(function (id) {
    var input = document.getElementById(id);
    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid') === 'true' && REGRAS[id](valor(id))) marcarErro(id, false);
    });
  });

  // ---------- máscara do WhatsApp: (54) 99999-9999 ----------
  // Mesmo formato do site atual; não deixa parêntese ou traço sobrando no fim,
  // para o apagar funcionar no celular.
  var whats = document.getElementById('whatsapp');
  whats.addEventListener('input', function (e) {
    var d = e.target.value.replace(/\D/g, '');
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2); // +55 do preenchimento automático
    d = d.slice(0, 11);
    var v = d;
    if (d.length > 2) {
      v = '(' + d.slice(0, 2) + ') ' + d.slice(2, 7);
      if (d.length > 7) v += '-' + d.slice(7);
    }
    e.target.value = v;
  });

  function mostrarEnvio(ativo) {
    botao.disabled = ativo;
    rotuloBotao.textContent = ativo ? 'Enviando…' : 'Ver as fotos';
    enviando.hidden = !ativo;
  }

  // ---------- envio ----------
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    erroGeral.hidden = true;

    if (!validateForm()) return;

    mostrarEnvio(true);

    // Dados do formulário (mesmo corpo do site atual)
    var formData = {
      nome: valor('nome'),
      email: valor('email'),
      whatsapp: valor('whatsapp'),
      data: new Date().toLocaleString('pt-BR'),
      pagina: 'Acesso às Fotos - Galeria AMV'
    };

    try {
      // Enviar para Google Sheets
      await fetch(ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      // Sucesso presumido (no-cors não retorna resposta)
      setTimeout(function () {
        mostrarEnvio(false);
        form.hidden = true;
        sucesso.hidden = false;
        fotosLink.focus();

        // Salvar flag de acesso no localStorage
        try {
          localStorage.setItem('galeria_acesso_autorizado', 'true');
          localStorage.setItem('galeria_dados_usuario', JSON.stringify({
            nome: formData.nome,
            email: formData.email,
            whatsapp: formData.whatsapp,
            dataAcesso: formData.data
          }));
        } catch (erroStorage) { /* navegador sem armazenamento: segue sem salvar */ }

        // Abre a galeria após 3 segundos (o botão fica como garantia)
        setTimeout(function () {
          window.open(redirectLink, '_blank');
        }, 3000);
      }, 1500);
    } catch (error) {
      console.error('Erro:', error);
      mostrarEnvio(false);
      erroGeral.hidden = false;
      botao.focus();
    }
  });
})();
