import { ChangeDetectorRef, Component, OnInit, signal, ViewChild } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CheckboxModule } from 'primeng/checkbox';
import { PickListModule } from 'primeng/picklist';
import { InputMaskModule } from 'primeng/inputmask';
import { PasswordModule } from 'primeng/password';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { User } from '../../../core/models/user.model';
import { UserService } from '../../../core/services/user.service';
import { Profile } from '../../../core/models/profile.model';
import { ProfileService } from '../../../core/services/profile.service';

@Component({
  selector: 'app-usuarios',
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
    DialogModule,
    InputIconModule,
    IconFieldModule,
    ConfirmDialogModule,
    CheckboxModule,
    PickListModule,
    InputMaskModule,
    PasswordModule
  ],
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class UsuariosComponent implements OnInit {
  usuarioDialog: boolean = false;
  usuarios = signal<User[]>([]);
  todosProfiles = signal<Profile[]>([]);
  usuario!: User;
  sourceProfiles: Profile[] = [];
  selectedProfiles: Profile[] = [];
  initialProfiles: Profile[] = [];
  submitted: boolean = false;
  alterarSenha: boolean = false;
  
  @ViewChild('dt') dt!: Table;

  constructor(
    private userService: UserService,
    private profileService: ProfileService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadData();
    this.loadProfiles();
  }

  loadData() {
    this.userService.getUsers().subscribe({
      next: (data) => this.usuarios.set(data),
      error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao carregar usuários' })
    });
  }

  loadProfiles() {
    this.profileService.getProfiles().subscribe({
      next: (data) => this.todosProfiles.set(data),
      error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao carregar perfis' })
    });
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  isEmailValid(): boolean {
    if (!this.usuario.email) return false;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(this.usuario.email);
  }

  openNew() {
    this.usuario = { name: '', username: '', email: '', isAccountNonLocked: true };
    this.sourceProfiles = [...this.todosProfiles()];
    this.selectedProfiles = [];
    this.initialProfiles = [];
    this.submitted = false;
    this.alterarSenha = false;
    this.usuarioDialog = true;
  }

  editUsuario(user: User) {
    this.usuario = { ...user };
    this.usuario.password = '';
    this.submitted = false;
    this.alterarSenha = false;

    if (this.usuario.id) {
      this.userService.getUserProfiles(this.usuario.id).subscribe({
        next: (profiles) => {
          this.selectedProfiles = profiles;
          this.initialProfiles = [...profiles];
          this.sourceProfiles = this.todosProfiles().filter(p => !this.selectedProfiles.some(sp => sp.id === p.id));
          this.usuarioDialog = true;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao carregar perfis do usuário' });
          this.selectedProfiles = [];
          this.initialProfiles = [];
          this.sourceProfiles = [...this.todosProfiles()];
          this.usuarioDialog = true;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.selectedProfiles = [];
      this.initialProfiles = [];
      this.sourceProfiles = [...this.todosProfiles()];
      this.usuarioDialog = true;
    }
  }

  hideDialog() {
    this.usuarioDialog = false;
    this.submitted = false;
  }

  deleteUsuario(user: User) {
    this.confirmationService.confirm({
      message: 'Tem certeza que deseja deletar o usuário ' + user.name + '?',
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (user.id) {
          this.userService.deleteUser(user.id).subscribe({
            next: () => {
              this.loadData();
              this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Usuário deletado', life: 3000 });
            },
            error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao deletar usuário' })
          });
        }
      }
    });
  }

  onAlterarSenhaChange() {
    if (!this.alterarSenha) {
      this.usuario.password = '';
    }
  }

  saveUsuario() {
    this.submitted = true;

    // Validar senha: obrigatória na criação OU quando alterarSenha está marcado na edição
    if (this.usuario.id && this.alterarSenha && !this.usuario.password) {
      return;
    }

    if (this.usuario.name?.trim() && this.usuario.username?.trim() && this.usuario.email?.trim() && this.isEmailValid()) {
      if (this.usuario.id) {
        const userToUpdate = { ...this.usuario };
        if (!this.alterarSenha) {
          userToUpdate.password = undefined;
        }

        this.userService.updateUser(this.usuario.id, userToUpdate).subscribe({
          next: () => {
            this.syncProfiles(this.usuario.id!);
          },
          error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao atualizar usuário' })
        });
      } else {
        if (!this.usuario.password) {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'A senha é obrigatória para novos usuários.' });
          return;
        }
        this.userService.createUser(this.usuario).subscribe({
          next: (createdUser) => {
            if (createdUser?.id) {
              this.syncProfiles(createdUser.id);
            } else {
              this.loadData();
              this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Usuário Criado', life: 3000 });
              this.usuarioDialog = false;
            }
          },
          error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao criar usuário' })
        });
      }
    }
  }

  private syncProfiles(userId: number) {
    const profilesToAdd = this.selectedProfiles.filter(sp => !this.initialProfiles.some(ip => ip.id === sp.id));
    const profilesToRemove = this.initialProfiles.filter(ip => !this.selectedProfiles.some(sp => sp.id === ip.id));

    const requests: import('rxjs').Observable<any>[] = [];

    profilesToAdd.forEach(p => {
      if (p.id) {
        requests.push(this.userService.addProfileToUser(userId, p.id).pipe(catchError(e => of(null))));
      }
    });

    profilesToRemove.forEach(p => {
      if (p.id) {
        requests.push(this.userService.removeProfileFromUser(userId, p.id).pipe(catchError(e => of(null))));
      }
    });

    if (requests.length > 0) {
      forkJoin(requests).subscribe(() => {
        this.loadData();
        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Usuário salvo com perfis', life: 3000 });
        this.usuarioDialog = false;
      });
    } else {
      this.loadData();
      this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Usuário salvo', life: 3000 });
      this.usuarioDialog = false;
    }
  }
}
