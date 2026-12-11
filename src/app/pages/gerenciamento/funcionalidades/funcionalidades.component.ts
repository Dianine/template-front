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
import { DialogModule } from 'primeng/dialog';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { Funcionalidade } from '../../../core/models/funcionalidade.model';
import { FuncionalidadeService } from '../../../core/services/funcionalidade.service';

@Component({
  selector: 'app-funcionalidades',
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
    DialogModule,
    InputIconModule,
    IconFieldModule,
    ConfirmDialogModule
  ],
  templateUrl: './funcionalidades.component.html',
  styleUrls: ['./funcionalidades.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class FuncionalidadesComponent implements OnInit {
  funcionalidadeDialog: boolean = false;
  funcionalidades = signal<Funcionalidade[]>([]);
  funcionalidade!: Funcionalidade;
  selectedFuncionalidades!: Funcionalidade[] | null;
  submitted: boolean = false;
  
  @ViewChild('dt') dt!: Table;

  constructor(
    private funcionalidadeService: FuncionalidadeService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.funcionalidadeService.getFuncionalidades().subscribe({
      next: (data) => {
        this.funcionalidades.set(data);
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao carregar funcionalidades' });
      }
    });
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  openNew() {
    this.funcionalidade = { nome: '' };
    this.submitted = false;
    this.funcionalidadeDialog = true;
  }

  editFuncionalidade(func: Funcionalidade) {
    this.funcionalidade = { ...func };
    this.funcionalidadeDialog = true;
  }

  hideDialog() {
    this.funcionalidadeDialog = false;
    this.submitted = false;
  }

  deleteFuncionalidade(func: Funcionalidade) {
    this.confirmationService.confirm({
      message: 'Tem certeza que deseja deletar a funcionalidade ' + func.nome + '?',
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (func.id) {
          this.funcionalidadeService.deleteFuncionalidade(func.id).subscribe({
            next: () => {
              this.loadData();
              this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Funcionalidade deletada', life: 3000 });
            },
            error: (err) => {
              const msg = err?.error?.message || 'Erro ao deletar funcionalidade';
              this.messageService.add({ severity: 'error', summary: 'Erro', detail: msg });
            }
          });
        }
      }
    });
  }

  saveFuncionalidade() {
    this.submitted = true;
    if (this.funcionalidade.nome?.trim()) {
      if (this.funcionalidade.id) {
        this.funcionalidadeService.updateFuncionalidade(this.funcionalidade.id, this.funcionalidade).subscribe({
          next: () => {
            this.loadData();
            this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Funcionalidade Atualizada', life: 3000 });
            this.funcionalidadeDialog = false;
            this.funcionalidade = { nome: '' };
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao atualizar funcionalidade' });
          }
        });
      } else {
        this.funcionalidadeService.createFuncionalidade(this.funcionalidade).subscribe({
          next: () => {
            this.loadData();
            this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Funcionalidade Criada', life: 3000 });
            this.funcionalidadeDialog = false;
            this.funcionalidade = { nome: '' };
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao criar funcionalidade' });
          }
        });
      }
    }
  }
}
