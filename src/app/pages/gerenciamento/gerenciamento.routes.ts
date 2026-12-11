import { Routes } from '@angular/router';
import { FuncionalidadesComponent } from './funcionalidades/funcionalidades.component';
import { ParametrosComponent } from './parametros/parametros.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { PerfisComponent } from './perfis/perfis.component';

export default [
    { path: 'usuarios', component: UsuariosComponent },
    { path: 'funcionalidades', component: FuncionalidadesComponent },
    { path: 'parametros', component: ParametrosComponent },
    { path: 'perfis', component: PerfisComponent },
    { path: '**', redirectTo: 'usuarios' }
] as Routes;
