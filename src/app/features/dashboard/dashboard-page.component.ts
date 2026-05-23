import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { AuthStateService } from '../../core/auth/auth-state.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss'
})
export class DashboardPageComponent {
  private readonly authState = inject(AuthStateService);

  protected readonly currentUser = this.authState.currentUser;
  protected readonly role = this.authState.role;
  protected readonly cards = computed(() => [
    {
      title: 'Sesion protegida',
      body: 'El frontend usa access token, refresh token, guards de ruta e interceptor HTTP.'
    },
    {
      title: 'Autorizacion real',
      body: 'El backend valida rol y acceso por recurso en propiedades, contratos, pagos y archivos.'
    },
    {
      title: 'Modulos conectados',
      body: 'Dashboard, propiedades, contratos, pagos, mantenimientos, archivos y reportes.'
    }
  ]);
}
