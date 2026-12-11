/**
 * Cadastros do 3ADS EDU AI Playbook → Google Sheets
 * Planilha: "3ADS - Playbook de IA - Contatos gerados" (conta atendimento.3ads@gmail.com)
 *
 * Como instalar:
 * 1. Na planilha, abra Extensões > Apps Script (ou crie um projeto novo em script.google.com),
 *    apague o conteúdo e cole este arquivo inteiro. Salve. O script abre a planilha pelo ID abaixo.
 * 2. Na barra do editor, escolha a função criarCabecalho e clique em Executar. O Google pede
 *    autorização nessa hora. O script completa o cabeçalho com as colunas que faltarem.
 * 3. Clique em Implantar > Nova implantação > tipo "App da Web".
 *    Executar como: Eu (atendimento.3ads@gmail.com). Quem pode acessar: Qualquer pessoa.
 * 4. Copie a URL que termina em /exec e cole em PB_LEAD.endpoint, no index.html do Playbook.
 *
 * Como funciona:
 * - Usa a primeira aba da planilha. A linha do cabeçalho é a primeira (entre as 10 primeiras)
 *   que tem "Nome" e "E-mail"; o título acima dela é preservado.
 * - Cada coluna é encontrada pelo nome do cabeçalho, então dá para mudar a ordem das colunas.
 *   Colunas que faltarem são criadas à direita do cabeçalho.
 * - "Data de envio" recebe a data e a hora em que a pessoa enviou o formulário (fuso da planilha;
 *   confira em Arquivo > Configurações se está como São Paulo).
 * - Para usar o mesmo script em outra página ou site, aponte o formulário para a mesma URL:
 *   as colunas "Página de origem" e "Link da página" mostram de onde veio cada contato.
 */

const CAMPOS = [
  ['Nome', 'nome'],
  ['E-mail', 'email'],
  ['WhatsApp', 'whatsapp'],
  ['Data de envio', 'data'],
  ['Aceite dos termos', 'aceite'],
  ['Página de origem', 'pagina'],
  ['Link da página', 'link'],
  ['Seção do Playbook', 'secao']
];
const FORMATO_DATA = 'dd/MM/yyyy HH:mm';
const PLANILHA_ID = '1ZP5ygecAAP8VbT_GiBflNPJYOTcwB_2ug8Ky7rR56z4';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.hp) return resposta_({ ok: true });

    const nome = limpar_(d.nome, 120);
    const email = limpar_(d.email, 160).toLowerCase();
    const whatsapp = limpar_(d.whatsapp, 30);
    const digitos = whatsapp.replace(/\D/g, '');
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    if (nome.length < 2 || !emailOk || digitos.length < 10 || digitos.length > 13 || d.aceite !== 'Sim') {
      return resposta_({ ok: false, erro: 'dados inválidos' });
    }

    const valores = {
      nome: nome, email: email, whatsapp: whatsapp, data: new Date(),
      aceite: 'Sim' + (d.termos ? ' (' + limpar_(d.termos, 60) + ')' : ''),
      pagina: limpar_(d.pagina, 200), link: limpar_(d.link, 300), secao: limpar_(d.secao, 120)
    };

    const t = estrutura_();
    const linha = new Array(t.ultimaColuna).fill('');
    CAMPOS.forEach(function (c) { linha[t.colunas[c[1]] - 1] = valores[c[1]]; });
    const destino = Math.max(t.sh.getLastRow(), t.linhaCabecalho) + 1;
    t.sh.getRange(destino, 1, 1, linha.length).setValues([linha]);
    t.sh.getRange(destino, t.colunas.data).setNumberFormat(FORMATO_DATA);
    return resposta_({ ok: true });
  } catch (err) {
    return resposta_({ ok: false, erro: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* Rode esta função uma vez pelo editor (botão Executar) para completar o cabeçalho na hora. */
function criarCabecalho() {
  estrutura_();
}

function doGet() {
  return resposta_({ ok: true, servico: 'Cadastros 3ADS EDU AI Playbook' });
}

/* Encontra a linha do cabeçalho, cria as colunas que faltarem e devolve a posição de cada campo. */
function estrutura_() {
  const sh = SpreadsheetApp.openById(PLANILHA_ID).getSheets()[0];
  const ultimaLinha = sh.getLastRow(), ultimaColunaUsada = Math.max(sh.getLastColumn(), 1);
  let linhaCabecalho = 0;
  if (ultimaLinha > 0) {
    const topo = sh.getRange(1, 1, Math.min(10, ultimaLinha), ultimaColunaUsada).getValues();
    for (let i = 0; i < topo.length; i++) {
      const nomes = topo[i].map(normalizar_);
      if (nomes.indexOf('nome') !== -1 && nomes.indexOf('e-mail') !== -1) { linhaCabecalho = i + 1; break; }
    }
  }
  if (!linhaCabecalho) linhaCabecalho = ultimaLinha + 1;

  const atual = sh.getRange(linhaCabecalho, 1, 1, ultimaColunaUsada).getValues()[0].map(normalizar_);
  let fim = 0;
  atual.forEach(function (v, i) { if (v) fim = i + 1; });
  const colunas = {};
  CAMPOS.forEach(function (c) {
    let pos = atual.indexOf(normalizar_(c[0]));
    if (c[1] === 'data' && pos === -1) pos = atual.indexOf('data de preenchimento');
    if (pos === -1) {
      fim += 1;
      sh.getRange(linhaCabecalho, fim).setValue(c[0]).setFontWeight('bold');
      colunas[c[1]] = fim;
    } else {
      colunas[c[1]] = pos + 1;
    }
  });
  return { sh: sh, linhaCabecalho: linhaCabecalho, colunas: colunas, ultimaColuna: Math.max(fim, sh.getLastColumn()) };
}

function normalizar_(v) {
  return String(v == null ? '' : v).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/* Remove quebras de linha, corta o tamanho e impede que o texto vire fórmula na planilha. */
function limpar_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function resposta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
