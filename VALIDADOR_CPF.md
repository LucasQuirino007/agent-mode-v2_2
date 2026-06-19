# Validador de CPF

## Descrição

O validador de CPF é um módulo que verifica se um CPF é válido de acordo com os dígitos verificadores do CPF brasileiro, conforme definido pela Receita Federal.

## Localização

```
backend/src/validators/cpf.js
```

## Funcionalidades

### 1. `validarCpf(cpf)`

Valida um CPF de acordo com seus dígitos verificadores.

**Parâmetros:**
- `cpf` (string): CPF com ou sem formatação (ex: "111.444.777-35" ou "11144477735")

**Retorno:**
```javascript
{
  isValid: boolean,    // true se válido, false caso contrário
  message: string      // Descrição do resultado
}
```

**Exemplos:**
```javascript
const { validarCpf } = require('./validators/cpf');

// CPF válido
validarCpf('111.444.777-35');
// Retorna: { isValid: true, message: 'CPF válido' }

// CPF inválido
validarCpf('123.456.789-00');
// Retorna: { isValid: false, message: 'Primeiro dígito verificador inválido' }

// CPF com dígitos repetidos
validarCpf('111.111.111-11');
// Retorna: { isValid: false, message: 'CPF com dígitos repetidos é inválido' }
```

### 2. `normalizarCpf(cpf)`

Remove formatação do CPF, mantendo apenas os dígitos.

**Parâmetros:**
- `cpf` (string): CPF com ou sem formatação

**Retorno:**
- (string): CPF com apenas dígitos

**Exemplos:**
```javascript
const { normalizarCpf } = require('./validators/cpf');

normalizarCpf('111.444.777-35');  // Retorna: '11144477735'
normalizarCpf('11144477735');      // Retorna: '11144477735'
```

## Validações Realizadas

O validador verifica:

1. **Comprimento**: O CPF deve ter exatamente 11 dígitos
2. **Dígitos repetidos**: Rejeita CPFs com todos os dígitos iguais (ex: 111.111.111-11)
3. **Primeiro dígito verificador**: Valida o 10º dígito usando a fórmula oficial
4. **Segundo dígito verificador**: Valida o 11º dígito usando a fórmula oficial

## Cálculo dos Dígitos Verificadores

### Primeiro Dígito (Posição 10)

1. Multiplica cada um dos 9 primeiros dígitos por 10, 9, 8, 7, 6, 5, 4, 3, 2
2. Soma todos os resultados
3. Calcula o resto da divisão por 11
4. Se resto < 2, o dígito é 0; senão, é 11 - resto

### Segundo Dígito (Posição 11)

1. Multiplica cada um dos primeiros 10 dígitos por 11, 10, 9, 8, 7, 6, 5, 4, 3, 2
2. Soma todos os resultados
3. Calcula o resto da divisão por 11
4. Se resto < 2, o dígito é 0; senão, é 11 - resto

## Endpoints da API

### POST `/api/validar-cpf`

Valida um CPF de forma isolada.

**Request:**
```json
{
  "cpf": "111.444.777-35"
}
```

**Response (Sucesso - 200):**
```json
{
  "success": true,
  "message": "CPF válido",
  "cpf": "11144477735"
}
```

**Response (Erro - 400):**
```json
{
  "success": false,
  "message": "Primeiro dígito verificador inválido",
  "cpf": "12345678909"
}
```

### POST `/api/validar-colaborador`

Valida um colaborador e seu CPF. Agora inclui validação de CPF antes de buscar o colaborador.

**Request:**
```json
{
  "matricula": "12345",
  "cpf": "123.456.789-09",
  "dataNascimento": "1990-01-15",
  "dataAdmissao": "2015-03-01"
}
```

**Response (Erro - 400):**
Se o CPF for inválido:
```json
{
  "success": false,
  "message": "Primeiro dígito verificador inválido"
}
```

## CPFs Válidos para Testes

Alguns CPFs válidos que podem ser usados para testes:

- `111.444.777-35` (11144477735)
- `987.654.321-00` (98765432100)

## Testes

Os testes estão localizados em:
```
backend/src/validators/__tests__/cpf.test.js
backend/src/routes/__tests__/validacao.test.js
```

Para rodar os testes:
```bash
npm test
```

## Integração

O validador é integrado na rota de validação (`backend/src/routes/validacao.js`) e pode ser facilmente utilizado em qualquer outro lugar da aplicação:

```javascript
const { validarCpf } = require('../validators/cpf');

const validacao = validarCpf(cpfUsuario);
if (!validacao.isValid) {
  console.error(validacao.message);
  // Trata erro
}
```
