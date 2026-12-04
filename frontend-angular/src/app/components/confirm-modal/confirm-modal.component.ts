import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  templateUrl: './confirm-modal.component.html',
})
export class ConfirmModalComponent {
  @Input() aberto = false;
  @Input() titulo = '';
  @Input() textoConfirmar = 'Confirmar';
  @Input() textoCancelar = 'Voltar';
  @Input() variante: 'primary' | 'danger' = 'primary';
  @Input() carregando = false;

  @Output() confirmar = new EventEmitter<void>();
  @Output() cancelar = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.aberto && !this.carregando) {
      this.cancelar.emit();
    }
  }
}
