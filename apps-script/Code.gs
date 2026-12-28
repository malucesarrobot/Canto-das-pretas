// Canto das Pretas — lista as cifras da pasta do Drive para o app.
// Publicar: script.google.com > Implantar > Nova implantação > App da Web
//   Executar como: Eu  |  Quem tem acesso: Qualquer pessoa
// Cada pedido só é atendido se o login enviado for aceito pelas regras do Firebase.
const PASTA_ID = '12GcmmPoSUdDnXWwjHkTSKPI_BinGXddH';
const DB_URL = 'https://canto-das-pretas-default-rtdb.firebaseio.com';
const PASTAS_IGNORADAS = ['Referência (não é cifra)'];
const TIPOS = ['application/pdf', 'application/vnd.google-apps.document'];

function doPost(e) {
  try {
    const token = JSON.parse(e.postData.contents).token;
    if (!token || !autorizada(token)) return json({ erro: 'Acesso não autorizado.' });
    const lista = [];
    listar(DriveApp.getFolderById(PASTA_ID), lista);
    return json({ arquivos: lista });
  } catch (err) {
    console.error(err);
    return json({ erro: 'Falha ao ler a pasta.' });
  }
}

// Quem as regras deixam ler "currentSong" pode listar as cifras.
function autorizada(token) {
  const r = UrlFetchApp.fetch(DB_URL + '/currentSong.json?auth=' + encodeURIComponent(token),
    { muteHttpExceptions: true });
  return r.getResponseCode() === 200;
}

function listar(pasta, lista) {
  const arquivos = pasta.getFiles();
  while (arquivos.hasNext()) {
    const f = arquivos.next();
    if (TIPOS.indexOf(f.getMimeType()) < 0) continue;
    lista.push({ nome: f.getName(), url: f.getUrl(), descricao: f.getDescription() || '' });
  }
  const subpastas = pasta.getFolders();
  while (subpastas.hasNext()) {
    const s = subpastas.next();
    if (PASTAS_IGNORADAS.indexOf(s.getName()) < 0) listar(s, lista);
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
