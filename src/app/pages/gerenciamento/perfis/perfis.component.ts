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
import { TextareaModule } from 'primeng/textarea';
import { DialogModule } from 'primeng/dialog';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { PickListModule } from 'primeng/picklist';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Profile } from '../../../core/models/profile.model';
import { ProfileService } from '../../../core/services/profile.service';
import { Role } from '../../../core/models/role.model';
import { RoleService } from '../../../core/services/role.service';

@Component({
  selector: 'app-perfis',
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
    ConfirmDialogModule,
    PickListModule
  ],
  templateUrl: './perfis.component.html',
  styleUrls: ['./perfis.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class PerfisComponent implements OnInit {
  perfilDialog: boolean = false;
  perfis = signal<Profile[]>([]);
  todasRoles = signal<Role[]>([]);
  
  perfil!: Profile;
  sourceRoles: Role[] = [];
  selectedRoles: Role[] = [];
  initialRoles: Role[] = [];
  
  submitted: boolean = false;
  
  @ViewChild('dt') dt!: Table;

  constructor(
    private profileService: ProfileService,
    private roleService: RoleService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadData();
    this.loadRoles();
  }

  loadData() {
    this.profileService.getProfiles().subscribe({
      next: (data) => this.perfis.set(data),
      error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao carregar perfis' })
    });
  }

  loadRoles() {
    this.roleService.getRoles().subscribe({
      next: (data) => this.todasRoles.set(data),
      error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao carregar roles' })
    });
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  openNew() {
    this.perfil = { name: '', description: '' };
    this.sourceRoles = [...this.todasRoles()];
    this.selectedRoles = [];
    this.initialRoles = [];
    this.submitted = false;
    this.perfilDialog = true;
  }

  editPerfil(perfil: Profile) {
    this.perfil = { ...perfil };
    this.submitted = false;
    
    if (this.perfil.id) {
      this.profileService.getProfileRoles(this.perfil.id).subscribe({
        next: (roles) => {
          this.selectedRoles = roles;
          this.initialRoles = [...roles];
          this.sourceRoles = this.todasRoles().filter(r => !this.selectedRoles.some(sr => sr.id === r.id));
          this.perfilDialog = true;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao carregar permissões do perfil' });
          this.selectedRoles = [];
          this.initialRoles = [];
          this.sourceRoles = [...this.todasRoles()];
          this.perfilDialog = true;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.selectedRoles = [];
      this.initialRoles = [];
      this.sourceRoles = [...this.todasRoles()];
      this.perfilDialog = true;
    }
  }

  hideDialog() {
    this.perfilDialog = false;
    this.submitted = false;
  }

  deletePerfil(perfil: Profile) {
    this.confirmationService.confirm({
      message: 'Tem certeza que deseja deletar o perfil ' + perfil.name + '?',
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (perfil.id) {
          this.profileService.deleteProfile(perfil.id).subscribe({
            next: () => {
              this.loadData();
              this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Perfil deletado', life: 3000 });
            },
            error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao deletar perfil' })
          });
        }
      }
    });
  }

  savePerfil() {
    this.submitted = true;
    if (this.perfil.name?.trim()) {
      if (this.perfil.id) {
        // Edit flow
        this.profileService.updateProfile(this.perfil.id, this.perfil).subscribe({
          next: () => {
            this.syncRoles(this.perfil.id!);
          },
          error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao atualizar perfil' })
        });
      } else {
        // Create flow
        this.profileService.createProfile(this.perfil).subscribe({
          next: (createdProfile) => {
            if (createdProfile.id) {
              this.syncRoles(createdProfile.id);
            } else {
              this.loadData();
              this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Perfil Criado', life: 3000 });
              this.perfilDialog = false;
            }
          },
          error: (err) => this.messageService.add({ severity: 'error', summary: 'Erro', detail: err?.error?.message || 'Erro ao criar perfil' })
        });
      }
    }
  }
  
  private syncRoles(profileId: number) {
    const rolesToAdd = this.selectedRoles.filter(sr => !this.initialRoles.some(ir => ir.id === sr.id));
    const rolesToRemove = this.initialRoles.filter(ir => !this.selectedRoles.some(sr => sr.id === ir.id));
    
    const requests: import('rxjs').Observable<any>[] = [];
    
    rolesToAdd.forEach(r => {
      if (r.id) {
        requests.push(this.profileService.addRoleToProfile(profileId, r.id).pipe(catchError(e => of(null))));
      }
    });
    
    rolesToRemove.forEach(r => {
      if (r.id) {
        requests.push(this.profileService.removeRoleFromProfile(profileId, r.id).pipe(catchError(e => of(null))));
      }
    });
    
    if (requests.length > 0) {
      forkJoin(requests).subscribe(() => {
        this.loadData();
        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Perfil salvo com permissões', life: 3000 });
        this.perfilDialog = false;
      });
    } else {
      this.loadData();
      this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Perfil salvo', life: 3000 });
      this.perfilDialog = false;
    }
  }
}
