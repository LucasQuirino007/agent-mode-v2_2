# Backend — Portal de Consulta de Documentos

API REST em **Node.js + Express** responsável por validar colaboradores e disponibilizar a consulta de documentos como **Informes de Rendimentos** e **Boletos do Plano de Saúde**.

## Visão geral

O backend atende o fluxo principal da aplicação:

1. recebe os dados do colaborador para validação;
2. confirma se matrícula, CPF e datas correspondem a um registro conhecido;
3. retorna os documentos disponíveis por CPF e tipo;
4. gera links temporários para arquivos servidos pela pasta `storage/`.

## Tecnologias utilizadas

- Node.js
- Express
- CORS
- dotenv
- Jest
- Supertest
- Nodemon

## Estrutura principal

```text
backend/
├─ package.json
├─ README.md
├─ .env
├─ src/
│  ├─ server.js
│  ├─ data/
│  │  └─ colaboradores.js
│  └─ routes/
│     ├─ validacao.js
│     ├─ documentos.js
│     └─ __tests__/
│        └─ documentos.test.js
└─ storage/
	 ├─ BOLETOS/
	 └─ IR/
```

## Pré-requisitos

- Node.js 18+ recomendado
- npm instalado

## Instalação

No diretório `backend/`, instale as dependências:

```bash
npm install
```

## Configuração

O projeto já possui um arquivo `.env` com valores locais padrão:

```env
PORT=3001
TOKEN_EXPIRATION_SECONDS=3600
```

### Variáveis suportadas

| Variável | Obrigatória | Padrão | Descrição |
|---|---:|---:|---|
| `PORT` | Não | `3001` | Porta HTTP da API |
| `TOKEN_EXPIRATION_SECONDS` | Não | `3600` | Tempo de expiração, em segundos, dos links de documentos |

## Como executar

### Desenvolvimento

```bash
npm run dev
```

Inicia o servidor com `nodemon` em:

```text
http://localhost:3001
```

### Execução normal

```bash
npm start
```

## Como testar

Para executar os testes automatizados:

```bash
npm test
```

Atualmente há cobertura automatizada para a rota de documentos em `src/routes/__tests__/documentos.test.js`.

## Endpoints disponíveis

| Método | Endpoint | Finalidade |
|---|---|---|
| `GET` | `/health` | Verificar se o backend está em execução |
| `POST` | `/api/validar-colaborador` | Validar um colaborador |
| `GET` | `/api/documentos/:cpf?tipo=IR|BOLETO` | Listar documentos disponíveis |
| `GET` | `/storage/*` | Servir arquivos estáticos |

### `GET /health`

Retorna um status simples de saúde da aplicação.

#### Exemplo de resposta

```json
{
	"success": true,
	"message": "Backend em execução."
}
```

### `POST /api/validar-colaborador`

Valida o colaborador com base em:

- `matricula`
- `cpf`
- `dataNascimento`
- `dataAdmissao`

O CPF é normalizado internamente, então pode ser enviado com ou sem máscara.

#### Exemplo de requisição

```json
{
	"matricula": "12345",
	"cpf": "123.456.789-00",
	"dataNascimento": "1990-01-15",
	"dataAdmissao": "2015-03-01"
}
```

#### Resposta de sucesso — `200 OK`

```json
{
	"success": true,
	"message": "Colaborador validado com sucesso.",
	"colaborador": {
		"nome": "João Silva",
		"cpf": "123.456.789-00"
	}
}
```

#### Resposta de erro — `404 Not Found`

```json
{
	"success": false,
	"message": "Pessoa não localizada."
}
```

#### Exemplo com `curl`

```bash
curl -X POST http://localhost:3001/api/validar-colaborador \
	-H "Content-Type: application/json" \
	-d "{\"matricula\":\"12345\",\"cpf\":\"123.456.789-00\",\"dataNascimento\":\"1990-01-15\",\"dataAdmissao\":\"2015-03-01\"}"
```

### `GET /api/documentos/:cpf?tipo=IR|BOLETO`

Lista os documentos disponíveis para o CPF informado.

#### Parâmetros

- `cpf` no path: CPF com ou sem máscara
- `tipo` na query: `IR` ou `BOLETO`

#### Regras observadas no código

- se o CPF não existir, a API retorna `404`;
- se `tipo` for diferente de `IR` ou `BOLETO`, a API retorna `400`;
- o valor de `tipo` é convertido para maiúsculas internamente;
- os links retornados incluem `token` e `expires`.

#### Exemplo — consulta de IR

```http
GET /api/documentos/123.456.789-00?tipo=IR
```

```json
{
	"success": true,
	"documentos": [
		{
			"nome": "Informe de Rendimentos 2024",
			"tipo": "IR",
			"ano": "2024",
			"link": "http://localhost:3001/storage/IR/2024/INF_2024_12345678900.pdf?token=...&expires=..."
		},
		{
			"nome": "Informe de Rendimentos 2025",
			"tipo": "IR",
			"ano": "2025",
			"link": "http://localhost:3001/storage/IR/2025/INF_2025_12345678900.pdf?token=...&expires=..."
		}
	]
}
```

#### Exemplo — consulta de boleto

```http
GET /api/documentos/12345678900?tipo=BOLETO
```

```json
{
	"success": true,
	"documentos": [
		{
			"nome": "Boleto 01/2025",
			"tipo": "BOLETO",
			"ano": "2025",
			"mes": "01",
			"link": "http://localhost:3001/storage/BOLETOS/2025/01/BLT_01_2025_12345678900.pdf?token=...&expires=..."
		}
	]
}
```

#### Erros possíveis

```json
{
	"success": false,
	"message": "Pessoa não localizada."
}
```

```json
{
	"success": false,
	"message": "Parâmetro tipo inválido. Use IR ou BOLETO."
}
```

## Dados reais de teste

Os registros abaixo existem em `src/data/colaboradores.js` e podem ser usados em testes manuais:

| Nome | Matrícula | CPF | Data de Nascimento | Data de Admissão |
|---|---:|---|---|---|
| João Silva | `12345` | `123.456.789-00` | `1990-01-15` | `2015-03-01` |
| Maria Oliveira | `23456` | `987.654.321-00` | `1988-07-20` | `2012-11-10` |
| Carlos Souza | `34567` | `111.222.333-44` | `1992-04-05` | `2018-01-22` |
| Fernanda Costa | `45678` | `555.666.777-88` | `1985-09-12` | `2010-06-15` |
| Rafael Almeida | `56789` | `999.888.777-66` | `1995-12-01` | `2020-08-03` |

### Fluxo manual sugerido

#### 1. Validar colaborador

```bash
curl -X POST http://localhost:3001/api/validar-colaborador \
	-H "Content-Type: application/json" \
	-d "{\"matricula\":\"23456\",\"cpf\":\"987.654.321-00\",\"dataNascimento\":\"1988-07-20\",\"dataAdmissao\":\"2012-11-10\"}"
```

#### 2. Consultar informes de rendimentos

```bash
curl "http://localhost:3001/api/documentos/987.654.321-00?tipo=IR"
```

#### 3. Consultar boleto

```bash
curl "http://localhost:3001/api/documentos/98765432100?tipo=BOLETO"
```

## Observações importantes

- As datas enviadas para `/api/validar-colaborador` devem estar no formato `AAAA-MM-DD`.
- Para `IR`, a API monta dois documentos: 2024 e 2025.
- Para `BOLETO`, a API monta um documento referente a `01/2025`.
- Os links “temporários” incluem `token` e `expires`, mas a pasta `storage/` é servida estaticamente no código atual.

## Licença

MIT
