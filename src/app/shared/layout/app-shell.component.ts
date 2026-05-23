import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { UserRole } from '../../core/models/user-role.model';

interface NavItem {
  label: string;
  route: string;
  roles?: UserRole[];
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss'
})
export class AppShellComponent {
  private readonly authState = inject(AuthStateService);

  protected readonly currentUser = this.authState.currentUser;
  protected readonly navItems = computed(() => {
    const items: NavItem[] = [
      { label: 'Dashboard', route: '/dashboard' },
      { label: 'Propiedades', route: '/properties' },
      { label: 'Contratos', route: '/contracts' },
      { label: 'Pagos', route: '/payments' },
      { label: 'Mantenimientos', route: '/maintenance' },
      { label: 'Archivos', route: '/files' },
      { label: 'Reportes', route: '/reports', roles: [UserRole.Admin, UserRole.Owner] }
    ];

    return items.filter((item) => !item.roles || this.authState.hasRole(item.roles));
  });

  logout(): void {
    this.authState.logout();
  }
}
