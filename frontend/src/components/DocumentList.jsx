function DocumentList({ documentos }) {
  if (!documentos?.length) {
    return null;
  }

  return (
    <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-lg font-semibold text-slate-900">Documentos disponíveis</h2>
      <p className="mt-1 text-sm text-slate-600">
        Os links são temporários e podem expirar conforme a política do sistema.
      </p>

      <ul className="mt-5 grid gap-3">
        {documentos.map((doc) => (
          <li
            key={`${doc.tipo}-${doc.ano || ''}-${doc.mes || ''}-${doc.nome}`}
            className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-medium text-slate-900">{doc.nome}</p>
              <p className="text-sm text-slate-600">
                Tipo: {doc.tipo}
                {doc.ano ? ` • Ano: ${doc.ano}` : ''}
                {doc.mes ? ` • Mês: ${doc.mes}` : ''}
              </p>
            </div>

            <a
              href={doc.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-md border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
            >
              Abrir
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default DocumentList;