const express = require('express');
const colaboradores = require('../data/colaboradores');
const { validarCpf, normalizarCpf } = require('../validators/cpf');

const router = express.Router();

router.post('/validar-colaborador', (req, res) => {
  const { matricula, cpf, dataNascimento, dataAdmissao } = req.body;

  const cpfEntrada = normalizarCpf(cpf);

  // Validar o CPF primeiro
  const validacaoCpf = validarCpf(cpf);
  if (!validacaoCpf.isValid) {
    return res.status(400).json({
      success: false,
      message: validacaoCpf.message
    });
  }

  const colaborador = colaboradores.find((item) => {
    const cpfCadastro = normalizarCpf(item.cpf);

    return (
      item.matricula === String(matricula || '') &&
      cpfCadastro === cpfEntrada &&
      item.dataNascimento === dataNascimento &&
      item.dataAdmissao === dataAdmissao
    );
  });

  if (!colaborador) {
    return res.status(404).json({
      success: false,
      message: 'Pessoa não localizada.'
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Colaborador validado com sucesso.',
    colaborador: {
      nome: colaborador.nome,
      cpf: colaborador.cpf
    }
  });
});

// Novo endpoint: Validar apenas o CPF
router.post('/validar-cpf', (req, res) => {
  const { cpf } = req.body;

  if (!cpf) {
    return res.status(400).json({
      success: false,
      message: 'CPF é obrigatório'
    });
  }

  const validacao = validarCpf(cpf);

  if (!validacao.isValid) {
    return res.status(400).json({
      success: false,
      message: validacao.message,
      cpf: normalizarCpf(cpf)
    });
  }

  return res.status(200).json({
    success: true,
    message: validacao.message,
    cpf: normalizarCpf(cpf)
  });
});

module.exports = router;
