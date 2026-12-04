import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ErroApi, Funcionario, FuncionarioPayload } from './models/funcionario.model';
import { FuncionarioService } from './services/funcionario.service';
import { FuncionarioFormComponent } from './components/funcionario-form/funcionario-form.component';
import { FuncionarioTableComponent } from './components/funcionario-table/funcionario-table.component';
import { ConfirmModalComponent } from './components/confirm-modal/confirm-modal.component';
import {
  calcularDiasTrabalhados,
  calcularHorasPorDia,
  formatarDataBr,
  formatarDias,
} from './utils/date-time.util';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FuncionarioFormComponent, FuncionarioTableComponent, ConfirmModalComponent],
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit {
  private readonly service = inject(FuncionarioService);
  @ViewChild(FuncionarioFormComponent) formComp?: FuncionarioFormComponent;

  funcionarios: Funcionario[] = [];
  carregando = false;
  salvando = false;
  excluindo = false;

  emEdicao: Funcionario | null = null;
  errosServidor: Record<string, string> | null = null;

  pendenteSalvar: FuncionarioPayload | null = null;
  pendenteExcluir: Funcionario | null = null;

  alerta: { tipo: 'success' | 'danger'; texto: string } | null = null;
  private alertaTimer: ReturnType<typeof setTimeout> | null = null;

  formatarData = formatarDataBr;

  ngOnInit(): void {
    this.carregarFuncionarios();
  }

  carregarFuncionarios(): void {
    this.carregando = true;
    this.service.listar().subscribe({
      next: (lista) => {
        this.funcionarios = lista;
        this.carregando = false;
      },
      error: (err: HttpErrorResponse) => {
        this.carregando = false;
        this.exibirAlerta('danger', this.mensagemErro(err));
      },
    });
  }

  abrirModalSalvar(dados: FuncionarioPayload): void {
    this.errosServidor = null;
    this.pendenteSalvar = dados;
  }

  confirmarSalvar(): void {
    if (!this.pendenteSalvar) return;

    const editandoId = this.emEdicao?.id ?? null;
    this.salvando = true;

    const req$ = editandoId
      ? this.service.atualizar(editandoId, this.pendenteSalvar)
      : this.service.criar(this.pendenteSalvar);

    req$.subscribe({
      next: () => {
        this.salvando = false;
        this.pendenteSalvar = null;
        this.emEdicao = null;
        this.errosServidor = null;
        this.formComp?.limpar();
        this.carregarFuncionarios();
        this.exibirAlerta(
          'success',
          editandoId ? 'Alterações salvas com sucesso.' : 'Funcionário cadastrado com sucesso.'
        );
      },
      error: (err: HttpErrorResponse) => {
        this.salvando = false;
        this.pendenteSalvar = null;
        const body = err.error as ErroApi | undefined;
        if (body?.errors) {
          this.errosServidor = { ...body.errors };
        }
        this.exibirAlerta('danger', this.mensagemErro(err));
      },
    });
  }

  selecionarParaEdicao(item: Funcionario): void {
    this.errosServidor = null;
    this.service.buscarPorId(item.id).subscribe({
      next: (registro) => {
        this.emEdicao = registro;
        if (window.innerWidth < 992) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
      error: (err: HttpErrorResponse) => {
        this.exibirAlerta('danger', this.mensagemErro(err));
      },
    });
  }

  cancelarEdicao(): void {
    this.emEdicao = null;
    this.errosServidor = null;
  }

  confirmarExclusao(): void {
    if (!this.pendenteExcluir) return;

    const id = this.pendenteExcluir.id;
    this.excluindo = true;

    this.service.excluir(id).subscribe({
      next: () => {
        this.excluindo = false;
        this.pendenteExcluir = null;
        if (this.emEdicao?.id === id) {
          this.emEdicao = null;
          this.formComp?.limpar();
        }
        this.carregarFuncionarios();
        this.exibirAlerta('success', 'Funcionário excluído com sucesso.');
      },
      error: (err: HttpErrorResponse) => {
        this.excluindo = false;
        this.pendenteExcluir = null;
        this.exibirAlerta('danger', this.mensagemErro(err));
      },
    });
  }

  get diasPendente(): string | null {
    if (!this.pendenteSalvar?.dataDemissao) return null;
    const dias = calcularDiasTrabalhados(
      this.pendenteSalvar.dataAdmissao,
      this.pendenteSalvar.dataDemissao
    );
    return dias !== null ? formatarDias(dias) : null;
  }

  get horasPendente(): string {
    if (!this.pendenteSalvar) return '';
    return calcularHorasPorDia(this.pendenteSalvar.horaInicio, this.pendenteSalvar.horaFim) ?? '';
  }

  private mensagemErro(err: HttpErrorResponse): string {
    const body = err.error as ErroApi | undefined;
    return body?.message || 'Erro de comunicação com o servidor.';
  }

  private exibirAlerta(tipo: 'success' | 'danger', texto: string): void {
    if (this.alertaTimer) clearTimeout(this.alertaTimer);
    this.alerta = { tipo, texto };
    if (tipo === 'success') {
      this.alertaTimer = setTimeout(() => (this.alerta = null), 4500);
    }
  }
}
