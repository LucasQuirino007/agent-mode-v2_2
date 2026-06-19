const express = require('express');
const { randomUUID } = require('crypto');
const colaboradores = require('../data/colaboradores');

const router = express.Router();

function normalizarCpf(cpf = '') {
  return cpf.replace(/\D/g, '');
}

function criarLinkTemporario(req, caminhoArquivo) {
  const token = randomUUID();
  const expiracaoSegundos = Number(process.env.TOKEN_EXPIRATION_SECONDS || 3600);
  const expires = Math.floor(Date.now() / 1000) + expiracaoSegundos;

  return `${req.protocol}://${req.get('host')}/storage/${caminhoArquivo}?token=${token}&expires=${expires}`;
}

router.get('/documentos/:cpf', (req, res) => {
  const cpfParam = normalizarCpf(req.params.cpf);
  const tipo = String(req.query.tipo || '').toUpperCase();
  const ano = String(req.query.ano || '').trim();

  const colaborador = colaboradores.find(
    (item) => normalizarCpf(item.cpf) === cpfParam
  );

  if (!colaborador) {
    return res.status(404).json({
      success: false,
      message: 'Pessoa não localizada.'
    });
  }

  if (!['IR', 'BOLETO'].includes(tipo)) {
    return res.status(400).json({
      success: false,
      message: 'Parâmetro tipo inválido. Use IR ou BOLETO.'
    });
  }

  if (ano && !/^\d{4}$/.test(ano)) {
    return res.status(400).json({
      success: false,
      message: 'Parâmetro ano inválido. Use o formato AAAA.'
    });
  }

  const documentos = [];

  if (tipo === 'IR') {
    documentos.push(
      {
        nome: 'Informe de Rendimentos 2024',
        tipo: 'IR',
        ano: '2024',
        link: criarLinkTemporario(req, `IR/2024/INF_2024_${cpfParam}.pdf`)
      },
      {
        nome: 'Informe de Rendimentos 2025',
        tipo: 'IR',
        ano: '2025',
        link: criarLinkTemporario(req, `IR/2025/INF_2025_${cpfParam}.pdf`)
      }
    );
  }

  if (tipo === 'BOLETO') {
    documentos.push({
      nome: 'Boleto 01/2025',
      tipo: 'BOLETO',
      ano: '2025',
      mes: '01',
      link: criarLinkTemporario(req, `BOLETOS/2025/01/BLT_01_2025_${cpfParam}.pdf`)
    });
  }

  const documentosFiltrados = ano
    ? documentos.filter((documento) => documento.ano === ano)
    : documentos;

  if (!documentosFiltrados.length) {
    return res.status(404).json({
      success: false,
      message: 'Documento não localizado.'
    });
  }

  return res.status(200).json({
    success: true,
    documentos: documentosFiltrados
  });
});

module.exports = router;


