import { AbstractControl, ValidationErrors } from '@angular/forms';
import moment from 'moment';

export function formatarDataBr(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const data = moment(isoDate, 'YYYY-MM-DD', true);
  return data.isValid() ? data.format('DD/MM/YYYY') : '';
}

export function calcularDiasTrabalhados(
  dataAdmissao: string | null | undefined,
  dataDemissao: string | null | undefined
): number | null {
  if (!dataAdmissao || !dataDemissao) return null;

  const admissao = moment(dataAdmissao, 'YYYY-MM-DD', true);
  const demissao = moment(dataDemissao, 'YYYY-MM-DD', true);
  if (!admissao.isValid() || !demissao.isValid() || demissao.isBefore(admissao, 'day')) {
    return null;
  }

  return demissao.diff(admissao, 'days');
}

export function formatarDias(dias: number | null): string {
  if (dias === null) return '';
  return dias === 1 ? '1 dia' : `${dias} dias`;
}

export function calcularHorasPorDia(
  horaInicio: string | null | undefined,
  horaFim: string | null | undefined
): string | null {
  if (!horaInicio || !horaFim) return null;

  const inicio = moment(horaInicio, 'HH:mm', true);
  const fim = moment(horaFim, 'HH:mm', true);
  if (!inicio.isValid() || !fim.isValid() || fim.isBefore(inicio)) {
    return null;
  }

  const duracao = moment.duration(fim.diff(inicio));
  const horas = Math.floor(duracao.asHours());
  const minutos = duracao.minutes();

  if (horas === 0) return `${minutos}min`;
  if (minutos === 0) return `${horas}h`;
  return `${horas}h ${String(minutos).padStart(2, '0')}min`;
}

export function validarNome(control: AbstractControl): ValidationErrors | null {
  const valor = String(control.value || '').trim();
  if (!valor) return { required: true };
  if (/\d/.test(valor)) return { contemNumero: true };
  return null;
}

export function validarDatasEExpediente(group: AbstractControl): ValidationErrors | null {
  const admissaoStr = group.get('dataAdmissao')?.value;
  const demissaoStr = group.get('dataDemissao')?.value;
  const inicioStr = group.get('horaInicio')?.value;
  const fimStr = group.get('horaFim')?.value;
  const errors: ValidationErrors = {};

  if (admissaoStr && demissaoStr) {
    const admissao = moment(admissaoStr, 'YYYY-MM-DD', true);
    const demissao = moment(demissaoStr, 'YYYY-MM-DD', true);
    if (admissao.isValid() && demissao.isValid() && demissao.isBefore(admissao, 'day')) {
      errors['demissaoAnterior'] = true;
    }
  }

  if (inicioStr && fimStr) {
    const inicio = moment(inicioStr, 'HH:mm', true);
    const fim = moment(fimStr, 'HH:mm', true);
    if (inicio.isValid() && fim.isValid() && fim.isBefore(inicio)) {
      errors['horaFimAnterior'] = true;
    }
  }

  return Object.keys(errors).length ? errors : null;
}
