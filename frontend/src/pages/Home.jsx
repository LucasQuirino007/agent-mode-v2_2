import { useState } from 'react';
import DocumentList from '../components/DocumentList';
import DocumentSelector from '../components/DocumentSelector';
import ValidationForm from '../components/ValidationForm';
import { buscarDocumentos, validarColaborador } from '../services/api';

function Home() {
  const [selectedType, setSelectedType] = useState('IR');
  const [documentos, setDocumentos] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusKind, setStatusKind] = useState('info');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleValidationSubmit(payload) {
    setIsSubmitting(true);
    setStatusMessage('');
    setStatusKind('info');
    setDocumentos([]);

    try {
      const validacao = await validarColaborador({
        matricula: payload.matricula,
        cpf: payload.cpf,
        dataNascimento: payload.dataNascimento,
        dataAdmissao: payload.dataAdmissao
      });

      const resultado = await buscarDocumentos(
        validacao.colaborador.cpf,
        payload.tipo,
        payload.ano
      );
      setDocumentos(resultado.documentos || []);
      setStatusKind('success');
      setStatusMessage('Validação concluída. Documentos carregados com sucesso.');
    } catch (error) {
      setStatusKind('error');
      setStatusMessage(error.message || 'Erro ao conectar com o servidor. Tente novamente.');
      setDocumentos([]);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="rounded-xl bg-brand-600 p-6 text-white shadow-sm">
        <h1 className="text-2xl font-bold">Portal de Consulta de Documentos</h1>
        <p className="mt-1 text-sm text-brand-100">
          Consulte informes de rendimentos e boletos do plano de saúde de forma rápida.
        </p>
      </header>

      <DocumentSelector selectedType={selectedType} onSelect={setSelectedType} />

      <ValidationForm
        selectedType={selectedType}
        isSubmitting={isSubmitting}
        onSubmit={handleValidationSubmit}
      />

      {statusMessage ? (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            statusKind === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
              : statusKind === 'error'
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-slate-300 bg-slate-50 text-slate-700'
          }`}
        >
          {statusMessage}
        </div>
      ) : null}

      <DocumentList documentos={documentos} />
    </main>
  );
}

export default Home;