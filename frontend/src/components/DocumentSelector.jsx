const options = [
  { value: 'IR', label: 'Informe de Rendimentos' },
  { value: 'BOLETO', label: 'Boletos do Plano de Saúde' }
];

function DocumentSelector({ selectedType, onSelect }) {
  return (
    <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-lg font-semibold text-slate-900">Selecione o tipo de documento</h2>
      <p className="mt-1 text-sm text-slate-600">
        Escolha abaixo para continuar com a validação.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const isActive = selectedType === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onSelect(option.value)}
              className={`rounded-lg border px-4 py-3 text-left text-sm font-medium transition ${
                isActive
                  ? 'border-brand-600 bg-brand-50 text-brand-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default DocumentSelector;