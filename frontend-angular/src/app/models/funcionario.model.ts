export const PERIODICIDADES = [
  'Mensal',
  'Bimestral',
  'Trimestral',
  'Semestral',
  'Anual',
] as const;

export type Periodicidade = (typeof PERIODICIDADES)[number];

export interface FuncionarioPayload {
  nome: string;
  dataAdmissao: string;
  dataDemissao: string | null;
  horaInicio: string;
  horaFim: string;
  periodicidadeFechamento: Periodicidade;
}

export interface Funcionario extends FuncionarioPayload {
  id: string;
}

export interface ErroApi {
  message?: string;
  errors?: Record<string, string>;
}
