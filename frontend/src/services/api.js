const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function mapErrorMessage(message) {
  if (message === 'Pessoa não localizada.') {
    return 'Pessoa não localizada.';
  }

  if (message === 'Documento não localizado.') {
    return 'Documento não localizado.';
  }

  return 'Erro ao conectar com o servidor. Tente novamente.';
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(mapErrorMessage(payload?.message));
    error.originalMessage = payload?.message;
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function validarColaborador(data) {
  return request('/api/validar-colaborador', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export async function buscarDocumentos(cpf, tipo, ano) {
  const cpfCodificado = encodeURIComponent(cpf);
  const params = new URLSearchParams({
    tipo: tipo
  });

  if (ano) {
    params.set('ano', ano);
  }

  return request(`/api/documentos/${cpfCodificado}?${params.toString()}`);
}