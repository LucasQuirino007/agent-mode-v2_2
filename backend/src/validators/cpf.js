/**
 * Validador de CPF Brasileiro
 * Verifica se o CPF é válido de acordo com os dígitos verificadores
 */

/**
 * Remove formatação do CPF (pontos e hífen)
 * @param {string} cpf - CPF com ou sem formatação
 * @returns {string} CPF apenas com dígitos
 */
function normalizarCpf(cpf = '') {
  return cpf.replace(/\D/g, '');
}

/**
 * Calcula o dígito verificador
 * @param {string} cpfBase - Primeiros 9 ou 10 dígitos do CPF
 * @param {number} multiplicadorInicial - Começa em 10 ou 11
 * @returns {number} O dígito verificador calculado
 */
function calcularDigitoVerificador(cpfBase, multiplicadorInicial) {
  let soma = 0;
  let multiplicador = multiplicadorInicial;

  for (let i = 0; i < cpfBase.length; i++) {
    soma += parseInt(cpfBase[i]) * multiplicador;
    multiplicador--;
  }

  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

/**
 * Valida um CPF de acordo com seus dígitos verificadores
 * @param {string} cpf - CPF com ou sem formatação
 * @returns {object} { isValid: boolean, message: string }
 */
function validarCpf(cpf = '') {
  const cpfLimpo = normalizarCpf(cpf);

  // Verificar se tem 11 dígitos
  if (cpfLimpo.length !== 11) {
    return {
      isValid: false,
      message: 'CPF deve conter 11 dígitos'
    };
  }

  // Verificar se todos os dígitos são iguais (CPF inválido)
  if (/^(\d)\1{10}$/.test(cpfLimpo)) {
    return {
      isValid: false,
      message: 'CPF com dígitos repetidos é inválido'
    };
  }

  // Extrair os 9 primeiros dígitos
  const cpfBase = cpfLimpo.substring(0, 9);

  // Calcular primeiro dígito verificador
  const primeiroDigito = calcularDigitoVerificador(cpfBase, 10);

  // Verificar se o primeiro dígito corresponde
  if (parseInt(cpfLimpo[9]) !== primeiroDigito) {
    return {
      isValid: false,
      message: 'Primeiro dígito verificador inválido'
    };
  }

  // Calcular segundo dígito verificador
  const segundoDigito = calcularDigitoVerificador(cpfBase + primeiroDigito, 11);

  // Verificar se o segundo dígito corresponde
  if (parseInt(cpfLimpo[10]) !== segundoDigito) {
    return {
      isValid: false,
      message: 'Segundo dígito verificador inválido'
    };
  }

  return {
    isValid: true,
    message: 'CPF válido'
  };
}

module.exports = {
  validarCpf,
  normalizarCpf
};
