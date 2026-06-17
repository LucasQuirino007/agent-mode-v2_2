# Frontend — Portal de Consulta de Documentos

Aplicação web em **React + Vite + Tailwind CSS** para validar colaboradores e consultar documentos como **Informe de Rendimentos** e **Boletos do Plano de Saúde**.

## Visão geral

O frontend implementa um fluxo simples de ponta a ponta:

1. o usuário escolhe o tipo de documento;
2. informa matrícula, CPF e datas;
3. a aplicação valida o colaborador na API;
4. em caso de sucesso, busca os documentos relacionados ao CPF;
5. exibe os links disponíveis para abertura.

## Stack utilizada

- React 18
- Vite 5
- Tailwind CSS 3

## Estrutura principal

```text
frontend/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── .env
└── src/
		├── App.jsx
		├── main.jsx
		├── index.css
		├── pages/
		│   └── Home.jsx
		├── components/
		│   ├── DocumentSelector.jsx
		│   ├── ValidationForm.jsx
		│   └── DocumentList.jsx
		└── services/
				└── api.js
```

## Pré-requisitos

- Node.js 18+ recomendado
- npm instalado
- backend disponível em `http://localhost:3001`

## Como executar

### 1. Inicie o backend

No diretório `backend/`:

```bash
npm install
npm run dev
```

O backend ficará disponível em:

```text
http://localhost:3001
```

### 2. Instale as dependências do frontend

No diretório `frontend/`:

```bash
npm install
```

### 3. Inicie o frontend

```bash
npm run dev
```

A aplicação ficará disponível em:

```text
http://localhost:5173
```

### 4. Build de produção

```bash
npm run build
```

### 5. Preview local da build

```bash
npm run preview
```

## Configuração da API

O frontend usa a variável `VITE_API_URL` para definir a URL base da API. O projeto já possui `.env` configurado com o valor local padrão:

```env
VITE_API_URL=http://localhost:3001
```

Caso a variável não exista, o fallback também é `http://localhost:3001`.

> Observação: o `vite.config.js` possui proxy para `/api`, mas o serviço atual em `src/services/api.js` usa URL absoluta por padrão.

## Fluxos cobertos na interface

- seleção entre `IR` e `BOLETO`;
- preenchimento de matrícula, CPF, data de nascimento e data de admissão;
- validação client-side antes do envio;
- chamada sequencial da API para validação e busca de documentos;
- exibição de sucesso, erro e lista de documentos.

## Como a interface funciona

### Seleção do tipo de documento

O componente `DocumentSelector` permite alternar entre:

- `IR` — Informe de Rendimentos
- `BOLETO` — Boletos do Plano de Saúde

### Formulário de validação

O componente `ValidationForm` exige os campos:

- Matrícula
- CPF
- Data de Nascimento
- Data de Admissão

#### Regras aplicadas no frontend

- matrícula aceita apenas números;
- CPF é formatado automaticamente como `000.000.000-00`;
- datas são formatadas como `DD/MM/AAAA`;
- antes do envio, as datas são convertidas para `AAAA-MM-DD`;
- o botão **Enviar** só é habilitado quando todos os campos estão preenchidos corretamente.

### Lista de documentos

O componente `DocumentList` exibe:

- nome do documento;
- tipo;
- ano;
- mês, quando existir;
- link **Abrir** em nova aba.

A interface também informa que os links são temporários e podem expirar.

## Endpoints consumidos pelo frontend

| Método | Endpoint | Uso na interface |
|---|---|---|
| `POST` | `/api/validar-colaborador` | Validar colaborador antes da consulta |
| `GET` | `/api/documentos/:cpf?tipo=IR|BOLETO` | Buscar documentos após validação |

### `POST /api/validar-colaborador`

#### Exemplo de requisição

```json
{
	"matricula": "12345",
	"cpf": "123.456.789-00",
	"dataNascimento": "1990-01-15",
	"dataAdmissao": "2015-03-01"
}
```

#### Resposta de sucesso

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

#### Resposta de erro

```json
{
	"success": false,
	"message": "Pessoa não localizada."
}
```

### `GET /api/documentos/:cpf?tipo=IR|BOLETO`

#### Exemplo de sucesso para IR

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

#### Exemplo de sucesso para BOLETO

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

#### Erros conhecidos

```json
{
	"success": false,
	"message": "Pessoa não localizada."
}
```

```json
{
	"success": false,
	"message": "Documento não localizado."
}
```

```json
{
	"success": false,
	"message": "Parâmetro tipo inválido. Use IR ou BOLETO."
}
```

## Mensagens exibidas na interface

### Sucesso

```text
Validação concluída. Documentos carregados com sucesso.
```

### Erros tratados explicitamente

- `Pessoa não localizada.`
- `Documento não localizado.`

### Outros erros

```text
Erro ao conectar com o servidor. Tente novamente.
```

## Dados reais de teste

Os dados abaixo existem no backend em `backend/src/data/colaboradores.js` e podem ser usados para testar o fluxo pela interface.

| Nome | Matrícula | CPF | Data de Nascimento | Data de Admissão |
|---|---:|---|---|---|
| João Silva | `12345` | `123.456.789-00` | `15/01/1990` | `01/03/2015` |
| Maria Oliveira | `23456` | `987.654.321-00` | `20/07/1988` | `10/11/2012` |
| Carlos Souza | `34567` | `111.222.333-44` | `05/04/1992` | `22/01/2018` |
| Fernanda Costa | `45678` | `555.666.777-88` | `12/09/1985` | `15/06/2010` |
| Rafael Almeida | `56789` | `999.888.777-66` | `01/12/1995` | `03/08/2020` |

## Cenários sugeridos de teste

### Consultar informe de rendimentos

1. acesse `http://localhost:5173`;
2. selecione **Informe de Rendimentos**;
3. preencha:
	 - Matrícula: `12345`
	 - CPF: `123.456.789-00`
	 - Data de Nascimento: `15/01/1990`
	 - Data de Admissão: `01/03/2015`
4. clique em **Enviar**.

Resultado esperado:

- mensagem de sucesso;
- documentos `Informe de Rendimentos 2024` e `Informe de Rendimentos 2025`.

### Consultar boleto

Repita o fluxo acima, mas selecionando **Boletos do Plano de Saúde**.

Resultado esperado:

- mensagem de sucesso;
- documento `Boleto 01/2025`.

### Validar erro de dados inválidos

Informe qualquer combinação que não exista na base.

Resultado esperado:

- mensagem `Pessoa não localizada.`

## Observações importantes

- O frontend depende do backend local ou da URL definida em `VITE_API_URL`.
- A interface atual não possui autenticação além da validação dos dados do colaborador.
- Os links retornados pela API são temporários e incluem `token` e `expires`.
- A tela principal está concentrada em `src/pages/Home.jsx`, sem rotas internas adicionais.
