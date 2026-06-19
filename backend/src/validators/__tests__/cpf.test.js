const { validarCpf, normalizarCpf } = require('../cpf');

describe('Validador de CPF', () => {
  describe('normalizarCpf', () => {
    it('deve remover formatação de CPF válido', () => {
      const resultado = normalizarCpf('123.456.789-09');
      expect(resultado).toBe('12345678909');
    });

    it('deve retornar CPF sem formatação intacto', () => {
      const resultado = normalizarCpf('12345678909');
      expect(resultado).toBe('12345678909');
    });

    it('deve retornar string vazia para entrada vazia', () => {
      const resultado = normalizarCpf('');
      expect(resultado).toBe('');
    });

    it('deve remover todos os caracteres especiais', () => {
      const resultado = normalizarCpf('123-456-789.09');
      expect(resultado).toBe('12345678909');
    });
  });

  describe('validarCpf', () => {
    it('deve rejeitar CPF com menos de 11 dígitos', () => {
      const resultado = validarCpf('123.456.789-0');
      expect(resultado.isValid).toBe(false);
      expect(resultado.message).toBe('CPF deve conter 11 dígitos');
    });

    it('deve rejeitar CPF com mais de 11 dígitos', () => {
      const resultado = validarCpf('123.456.789-099');
      expect(resultado.isValid).toBe(false);
      expect(resultado.message).toBe('CPF deve conter 11 dígitos');
    });

    it('deve rejeitar CPF com todos os dígitos iguais', () => {
      const resultado = validarCpf('111.111.111-11');
      expect(resultado.isValid).toBe(false);
      expect(resultado.message).toBe('CPF com dígitos repetidos é inválido');
    });

    it('deve rejeitar CPF com primeiro dígito verificador inválido', () => {
      const resultado = validarCpf('123.456.789-00');
      expect(resultado.isValid).toBe(false);
    });

    it('deve rejeitar CPF com segundo dígito verificador inválido', () => {
      const resultado = validarCpf('987.654.321-99');
      expect(resultado.isValid).toBe(false);
    });

    it('deve aceitar um CPF válido formatado', () => {
      // CPF válido: 11144477735
      const resultado = validarCpf('111.444.777-35');
      expect(resultado.isValid).toBe(true);
      expect(resultado.message).toBe('CPF válido');
    });

    it('deve aceitar um CPF válido sem formatação', () => {
      // CPF válido: 11144477735
      const resultado = validarCpf('11144477735');
      expect(resultado.isValid).toBe(true);
      expect(resultado.message).toBe('CPF válido');
    });

    it('deve aceitar outro CPF válido', () => {
      // CPF válido: 98765432100
      const resultado = validarCpf('987.654.321-00');
      expect(resultado.isValid).toBe(true);
      expect(resultado.message).toBe('CPF válido');
    });

    it('deve rejeitar string vazia', () => {
      const resultado = validarCpf('');
      expect(resultado.isValid).toBe(false);
      expect(resultado.message).toBe('CPF deve conter 11 dígitos');
    });

    it('deve rejeitar CPF com caracteres não numéricos', () => {
      const resultado = validarCpf('abc.def.ghi-jk');
      expect(resultado.isValid).toBe(false);
      expect(resultado.message).toBe('CPF deve conter 11 dígitos');
    });
  });
});
