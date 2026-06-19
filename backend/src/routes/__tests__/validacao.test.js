const request = require('supertest');
const express = require('express');
const validacaoRoutes = require('../validacao');

const app = express();
app.use(express.json());
app.use('/api', validacaoRoutes);

describe('Rotas de Validação', () => {
  describe('POST /api/validar-cpf', () => {
    it('deve aceitar um CPF válido', async () => {
      const response = await request(app)
        .post('/api/validar-cpf')
        .send({ cpf: '111.444.777-35' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('CPF válido');
      expect(response.body.cpf).toBe('11144477735');
    });

    it('deve rejeitar um CPF inválido', async () => {
      const response = await request(app)
        .post('/api/validar-cpf')
        .send({ cpf: '123.456.789-00' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('deve rejeitar requisição sem CPF', async () => {
      const response = await request(app)
        .post('/api/validar-cpf')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('CPF é obrigatório');
    });

    it('deve aceitar CPF sem formatação', async () => {
      const response = await request(app)
        .post('/api/validar-cpf')
        .send({ cpf: '11144477735' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('deve rejeitar CPF com dígitos repetidos', async () => {
      const response = await request(app)
        .post('/api/validar-cpf')
        .send({ cpf: '111.111.111-11' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('CPF com dígitos repetidos é inválido');
    });
  });

  describe('POST /api/validar-colaborador', () => {
    it('deve rejeitar colaborador com CPF inválido', async () => {
      const response = await request(app)
        .post('/api/validar-colaborador')
        .send({
          matricula: '12345',
          cpf: '123.456.789-00',
          dataNascimento: '1990-01-15',
          dataAdmissao: '2015-03-01'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});
