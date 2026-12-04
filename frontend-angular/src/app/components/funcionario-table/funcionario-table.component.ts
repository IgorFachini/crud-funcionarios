import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Funcionario } from '../../models/funcionario.model';
import {
  calcularDiasTrabalhados,
  calcularHorasPorDia,
  formatarDataBr,
  formatarDias,
} from '../../utils/date-time.util';

@Component({
  selector: 'app-funcionario-table',
  standalone: true,
  templateUrl: './funcionario-table.component.html',
})
export class FuncionarioTableComponent {
  @Input() funcionarios: Funcionario[] = [];
  @Input() carregando = false;
  @Input() idEmEdicao: string | null = null;
  @Output() editar = new EventEmitter<Funcionario>();
  @Output() excluir = new EventEmitter<Funcionario>();

  formatarData = formatarDataBr;

  diasTexto(item: Funcionario): string {
    if (!item.dataDemissao) return '';
    return formatarDias(calcularDiasTrabalhados(item.dataAdmissao, item.dataDemissao));
  }

  horasTexto(item: Funcionario): string {
    return calcularHorasPorDia(item.horaInicio, item.horaFim) ?? '';
  }
}
