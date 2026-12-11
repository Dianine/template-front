import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { Parametro } from '../../../core/models/parametro.model';
import { ParametroService } from '../../../core/services/parametro.service';
import { Funcionalidade } from '../../../core/models/funcionalidade.model';
import { FuncionalidadeService } from '../../../core/services/funcionalidade.service';

@Component({
  selector: 'app-parametros',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    FormsModule,
    ButtonModule,
    RippleModule,
    ToastModule,
    ToolbarModule,
    InputTextModule,
    TextareaModule,
    SelectModule,
    DialogModule,
    InputIconModule,
    IconFieldModule,
    ConfirmDialogModule
  ],
  templateUrl: './parametros.component.html',
  styleUrls: ['./parametros.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class ParametrosComponent implements OnInit {
  parametroDialog: boolean = false;
  parametros = signal<Parametro[]>([]);
  funcionalidades = signal<Funcionalidade[]>([]);
  parametro!: Parametro;
  submitted: boolean = false;
  selectedFuncionalidadeId: number | null = null;
  
  @ViewChild('dt') dt!: Table;

  constructor(
    private parametroService: ParametroService,
    private funcionalidadeService: FuncionalidadeService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.loadFuncionalidades();
  }

  loadData() {
    if (!this.selectedFuncionalidadeId) {
      this.parametros.set([]);
      return;
    }
    this.parametroService.getParametrosByFuncionalidade(this.selectedFuncionalidadeId).subscribe({
      next: (data: Parametro[]) => this.parametros.set(data),
      error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao carregar parâmetros' })
    });
  }

  loadFuncionalidades() {
    this.funcionalidadeService.getFuncionalidades().subscribe({
      next: (data) => this.funcionalidades.set(data),
      error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao carregar funcionalidades' })
    });
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  openNew() {
    this.parametro = { nome: '', valor: '', funcionalidadeId: this.selectedFuncionalidadeId || undefined };
    this.submitted = false;
    this.parametroDialog = true;
  }

  editParametro(param: Parametro) {
    this.parametro = { ...param };
    this.parametroDialog = true;
  }

  hideDialog() {
    this.parametroDialog = false;
    this.submitted = false;
  }

  deleteParametro(param: Parametro) {
    this.confirmationService.confirm({
      message: 'Tem certeza que deseja deletar o parâmetro ' + param.nome + '?',
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (param.id) {
          this.parametroService.deleteParametro(param.id).subscribe({
            next: () => {
              this.loadData();
              this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Parâmetro deletado', life: 3000 });
            },
            error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao deletar parâmetro' })
          });
        }
      }
    });
  }

  saveParametro() {
    this.submitted = true;
    if (this.parametro.nome?.trim() && this.parametro.valor?.trim()) {
      if (this.parametro.id) {
        this.parametroService.updateParametro(this.parametro.id, this.parametro).subscribe({
          next: () => {
            this.loadData();
            this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Parâmetro Atualizado', life: 3000 });
            this.parametroDialog = false;
            this.parametro = { nome: '', valor: '' };
          },
          error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao atualizar parâmetro' })
        });
      } else {
        this.parametroService.createParametro(this.parametro).subscribe({
          next: () => {
            this.loadData();
            this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Parâmetro Criado', life: 3000 });
            this.parametroDialog = false;
            this.parametro = { nome: '', valor: '' };
          },
          error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao criar parâmetro' })
        });
      }
    }
  }

  getFuncionalidadeNome(id?: number): string {
    if (!id) return '';
    const func = this.funcionalidades().find(f => f.id === id);
    return func ? func.nome : id.toString();
  }
}
