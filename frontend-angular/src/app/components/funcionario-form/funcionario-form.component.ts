import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  Funcionario,
  FuncionarioPayload,
  PERIODICIDADES,
  Periodicidade,
} from '../../models/funcionario.model';
import {
  calcularDiasTrabalhados,
  calcularHorasPorDia,
  formatarDias,
  validarDatasEExpediente,
  validarNome,
} from '../../utils/date-time.util';

const VALORES_INICIAIS = {
  nome: '',
  dataAdmissao: '',
  dataDemissao: '',
  horaInicio: '',
  horaFim: '',
  periodicidadeFechamento: '',
};

@Component({
  selector: 'app-funcionario-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './funcionario-form.component.html',
})
export class FuncionarioFormComponent implements OnChanges {
  @Input() emEdicao: Funcionario | null = null;
  @Input() errosServidor: Record<string, string> | null = null;
  @Output() salvar = new EventEmitter<FuncionarioPayload>();
  @Output() cancelarEdicao = new EventEmitter<void>();

  readonly periodicidades = PERIODICIDADES;
  enviado = false;

  readonly form = new FormGroup(
    {
      nome: new FormControl('', { nonNullable: true, validators: [validarNome] }),
      dataAdmissao: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      dataDemissao: new FormControl('', { nonNullable: true }),
      horaInicio: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      horaFim: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      periodicidadeFechamento: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: [validarDatasEExpediente] }
  );

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['emEdicao']) {
      this.enviado = false;
      if (this.emEdicao) {
        this.form.reset({
          nome: this.emEdicao.nome,
          dataAdmissao: this.emEdicao.dataAdmissao,
          dataDemissao: this.emEdicao.dataDemissao ?? '',
          horaInicio: this.emEdicao.horaInicio,
          horaFim: this.emEdicao.horaFim,
          periodicidadeFechamento: this.emEdicao.periodicidadeFechamento,
        });
      } else {
        this.form.reset(VALORES_INICIAIS);
      }
    }

    if (changes['errosServidor'] && this.errosServidor) {
      this.enviado = true;
    }
  }

  get diasTrabalhados(): string | null {
    const { dataAdmissao, dataDemissao } = this.form.controls;
    if (!dataDemissao.value) return null;

    const dias = calcularDiasTrabalhados(dataAdmissao.value, dataDemissao.value);
    return dias !== null ? formatarDias(dias) : null;
  }

  get horasPorDia(): string | null {
    const { horaInicio, horaFim } = this.form.controls;
    return calcularHorasPorDia(horaInicio.value, horaFim.value);
  }

  erroCampo(campo: keyof typeof VALORES_INICIAIS): string {
    if (this.errosServidor?.[campo]) {
      return this.errosServidor[campo];
    }

    const control = this.form.controls[campo];
    if (!this.enviado && !control.touched) {
      return '';
    }

    if (campo === 'nome') {
      if (control.hasError('required')) return 'Informe o nome do funcionário.';
      if (control.hasError('contemNumero')) return 'O nome não pode conter números.';
    }
    if (campo === 'dataAdmissao' && control.hasError('required')) {
      return 'Informe a data de admissão.';
    }
    if (campo === 'dataDemissao' && this.form.hasError('demissaoAnterior')) {
      return 'A data de demissão não pode ser anterior à data de admissão.';
    }
    if (campo === 'horaInicio' && control.hasError('required')) {
      return 'Informe a hora de início.';
    }
    if (campo === 'horaFim') {
      if (control.hasError('required')) return 'Informe a hora de fim.';
      if (this.form.hasError('horaFimAnterior')) {
        return 'A hora de fim não pode ser anterior à hora de início.';
      }
    }
    if (campo === 'periodicidadeFechamento' && control.hasError('required')) {
      return 'Selecione a periodicidade do fechamento.';
    }

    return '';
  }

  limparErroServidor(campo: string): void {
    if (this.errosServidor?.[campo]) {
      delete this.errosServidor[campo];
    }
  }

  onSubmit(): void {
    this.enviado = true;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const v = this.form.getRawValue();
    this.salvar.emit({
      nome: v.nome.trim(),
      dataAdmissao: v.dataAdmissao,
      dataDemissao: v.dataDemissao || null,
      horaInicio: v.horaInicio,
      horaFim: v.horaFim,
      periodicidadeFechamento: v.periodicidadeFechamento as Periodicidade,
    });
  }

  limpar(): void {
    this.enviado = false;
    this.form.reset(VALORES_INICIAIS);
    if (this.emEdicao) {
      this.cancelarEdicao.emit();
    }
  }
}
