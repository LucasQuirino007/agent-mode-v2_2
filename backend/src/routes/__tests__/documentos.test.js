const express = require('express');
const request = require('supertest');

jest.mock('../../data/colaboradores', () => [
  {
    matricula: '12345',
    cpf: '123.456.789-00',
    nome: 'João Silva'
  }
]);

jest.mock('crypto', () => {
  const cryptoReal = jest.requireActual('crypto');

  return {
    ...cryptoReal,
    randomUUID: jest.fn()
  };
});

const { randomUUID } = require('crypto');
const documentosRouter = require('../documentos');

describe('GET /api/documentos/:cpf', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use('/api', documentosRouter);

    process.env.TOKEN_EXPIRATION_SECONDS = '1800';

    jest.spyOn(Date, 'now').mockReturnValue(1700000000000);
    randomUUID.mockReset();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete process.env.TOKEN_EXPIRATION_SECONDS;
  });

  it('deve retornar documentos de IR com links temporários quando CPF e tipo são válidos', async () => {
    // Arrange
    randomUUID.mockReturnValueOnce('token-ir-1').mockReturnValueOnce('token-ir-2');

    // Act
    const response = await request(app)
      .get('/api/documentos/123.456.789-00?tipo=ir')
      .set('Host', 'localhost:3001');

    // Assert
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.documentos).toHaveLength(2);

    expect(response.body.documentos[0]).toEqual({
      nome: 'Informe de Rendimentos 2024',
      tipo: 'IR',
      ano: '2024',
      link: 'http://localhost:3001/storage/IR/2024/INF_2024_12345678900.pdf?token=token-ir-1&expires=1700001800'
    });

    expect(response.body.documentos[1]).toEqual({
      nome: 'Informe de Rendimentos 2025',
      tipo: 'IR',
      ano: '2025',
      link: 'http://localhost:3001/storage/IR/2025/INF_2025_12345678900.pdf?token=token-ir-2&expires=1700001800'
    });
  });

  it('deve retornar documento de BOLETO quando CPF e tipo são válidos', async () => {
    // Arrange
    randomUUID.mockReturnValueOnce('token-boleto');

    // Act
    const response = await request(app)
      .get('/api/documentos/12345678900?tipo=BOLETO')
      .set('Host', 'localhost:3001');

    // Assert
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.documentos).toHaveLength(1);

    expect(response.body.documentos[0]).toEqual({
      nome: 'Boleto 01/2025',
      tipo: 'BOLETO',
      ano: '2025',
      mes: '01',
      link: 'http://localhost:3001/storage/BOLETOS/2025/01/BLT_01_2025_12345678900.pdf?token=token-boleto&expires=1700001800'
    });
  });

  it('deve filtrar documentos de IR por ano quando o parâmetro é informado', async () => {
    // Arrange
    randomUUID.mockReturnValueOnce('token-ir-2024');

    // Act
    const response = await request(app)
      .get('/api/documentos/12345678900?tipo=IR&ano=2024')
      .set('Host', 'localhost:3001');

    // Assert
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.documentos).toEqual([
      {
        nome: 'Informe de Rendimentos 2024',
        tipo: 'IR',
        ano: '2024',
        link: 'http://localhost:3001/storage/IR/2024/INF_2024_12345678900.pdf?token=token-ir-2024&expires=1700001800'
      }
    ]);
  });

  it('deve retornar 404 quando o ano informado não possui documentos', async () => {
    // Act
    const response = await request(app)
      .get('/api/documentos/12345678900?tipo=IR&ano=2023')
      .set('Host', 'localhost:3001');

    // Assert
    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: 'Documento não localizado.'
    });
  });

  it('deve retornar 400 quando o ano informado é inválido', async () => {
    // Act
    const response = await request(app)
      .get('/api/documentos/12345678900?tipo=BOLETO&ano=25')
      .set('Host', 'localhost:3001');

    // Assert
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: 'Parâmetro ano inválido. Use o formato AAAA.'
    });
  });

  it('deve retornar 404 para CPF inválido (não numérico)', async () => {
    // Arrange
    const cpfInvalido = 'abc-def-gh';

    // Act
    const response = await request(app)
      .get(`/api/documentos/${cpfInvalido}?tipo=IR`)
      .set('Host', 'localhost:3001');

    // Assert
    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: 'Pessoa não localizada.'
    });
  });

  it('deve retornar 404 quando matrícula inexistente é enviada no lugar do CPF', async () => {
    // Arrange
    const matriculaInexistente = '99999';

    // Act
    const response = await request(app)
      .get(`/api/documentos/${matriculaInexistente}?tipo=IR`)
      .set('Host', 'localhost:3001');

    // Assert
    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: 'Pessoa não localizada.'
    });
  });
});
