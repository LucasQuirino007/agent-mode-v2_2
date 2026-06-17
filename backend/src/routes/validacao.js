const express = require('express');
const colaboradores = require('../data/colaboradores');

const router = express.Router();

function normalizarCpf(cpf = '') {
  return cpf.replace(/\D/g, '');
}

router.post('/validar-colaborador', (req, res) => {
  const { matricula, cpf, dataNascimento, dataAdmissao } = req.body;

  const colaborador = colaboradores.find((item) => {
    const cpfEntrada = normalizarCpf(cpf);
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

module.exports = router;
