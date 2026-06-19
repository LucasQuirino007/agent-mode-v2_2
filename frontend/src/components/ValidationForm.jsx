import { useMemo, useState } from 'react';

function formatCpf(value) {
  const numbers = value.replace(/\D/g, '').slice(0, 11);

  return numbers
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function formatDateBr(value) {
  const numbers = value.replace(/\D/g, '').slice(0, 8);

  return numbers
    .replace(/(\d{2})(\d)/, '$1/$2')
    .replace(/(\d{2})(\d)/, '$1/$2');
}

function toApiDate(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    const [dia, mes, ano] = value.split('/');
    return `${ano}-${mes}-${dia}`;
  }

  return value;
}

const initialState = {
  matricula: '',
  cpf: '',
  dataNascimento: '',
  dataAdmissao: '',
  ano: ''
};

function ValidationForm({ selectedType, isSubmitting, onSubmit }) {
  const [form, setForm] = useState(initialState);

  const submitEnabled = useMemo(() => {
    return (
      selectedType &&
      form.matricula.trim() &&
      form.cpf.trim().length === 14 &&
      /^\d{2}\/\d{2}\/\d{4}$/.test(form.dataNascimento) &&
      /^\d{2}\/\d{2}\/\d{4}$/.test(form.dataAdmissao) &&
      (!form.ano.trim() || /^\d{4}$/.test(form.ano.trim()))
    );
  }, [form, selectedType]);

  function handleChange(event) {
    const { name, value } = event.target;

    if (name === 'matricula') {
      setForm((prev) => ({ ...prev, matricula: value.replace(/\D/g, '') }));
      return;
    }

    if (name === 'cpf') {
      setForm((prev) => ({ ...prev, cpf: formatCpf(value) }));
      return;
    }

    if (name === 'dataNascimento' || name === 'dataAdmissao') {
      setForm((prev) => ({ ...prev, [name]: formatDateBr(value) }));
      return;
    }

    if (name === 'ano') {
      setForm((prev) => ({ ...prev, ano: value.replace(/\D/g, '').slice(0, 4) }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!submitEnabled || isSubmitting) {
      return;
    }

    onSubmit({
      tipo: selectedType,
      matricula: form.matricula,
      cpf: form.cpf,
      dataNascimento: toApiDate(form.dataNascimento),
      dataAdmissao: toApiDate(form.dataAdmissao),
      ano: form.ano.trim()
    });
  }

  return (
    <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-lg font-semibold text-slate-900">Validação de identidade</h2>
      <p className="mt-1 text-sm text-slate-600">
        Preencha os campos obrigatórios para liberar a consulta dos documentos.
      </p>

      <form className="mt-5 grid gap-4" onSubmit={handleSubmit}>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Matrícula
          <input
            required
            name="matricula"
            value={form.matricula}
            onChange={handleChange}
            inputMode="numeric"
            className="rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            placeholder="Somente números"
          />
        </label>

        <label className="grid gap-1 text-sm font-medium text-slate-700">
          CPF
          <input
            required
            name="cpf"
            value={form.cpf}
            onChange={handleChange}
            inputMode="numeric"
            className="rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            placeholder="000.000.000-00"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Data de Nascimento
            <input
              required
              name="dataNascimento"
              value={form.dataNascimento}
              onChange={handleChange}
              inputMode="numeric"
              className="rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              placeholder="DD/MM/AAAA"
            />
          </label>

          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Data de Admissão
            <input
              required
              name="dataAdmissao"
              value={form.dataAdmissao}
              onChange={handleChange}
              inputMode="numeric"
              className="rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              placeholder="DD/MM/AAAA"
            />
          </label>

          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Ano do documento <span className="font-normal text-slate-500">(opcional)</span>
            <input
              name="ano"
              value={form.ano}
              onChange={handleChange}
              inputMode="numeric"
              className="rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              placeholder="AAAA"
            />
            <span className="text-xs font-normal text-slate-500">
              Se informado, filtre {selectedType === 'BOLETO' ? 'os boletos' : 'os informes'} por ano.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={!submitEnabled || isSubmitting}
          className="mt-2 inline-flex items-center justify-center rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {isSubmitting ? 'Enviando...' : 'Enviar'}
        </button>
      </form>
    </section>
  );
}

export default ValidationForm;