import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ThemeService } from '../../../core/services/theme.service';

export interface NavItem {
  name: string;
  route: string;
  description?: string;
}

@Component({
  selector: 'app-base',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './base.component.html',
  styleUrl: './base.component.css',
})
export class BaseComponent {
  private readonly router = inject(Router);
  readonly themeService = inject(ThemeService);

  readonly isDarkMode = this.themeService.isDarkMode;
  readonly isMobileMenuOpen = signal<boolean>(false);
  readonly currentYear = new Date().getFullYear();

  readonly menuButtons: NavItem[] = [
    {
      name: 'Leitura',
      route: '/reader',
      description: 'Workspace de leitura e exegese',
    },
    {
      name: 'Estudo',
      route: '/estudo',
      description: 'Correlações de temas, originais e raízes por livro',
    },
    {
      name: 'Livros',
      route: '/livros',
      description: 'Cânon bíblico e divisões',
    },
    {
      name: 'Versões',
      route: '/versoes',
      description: 'Testemunhas textuais e traduções',
    },
    {
      name: 'Temas',
      route: '/themes',
      description: 'Teologia bíblica e tópicos',
    },
  ];

  isItemActive(item: NavItem): boolean {
    const url = this.router.url;
    if (item.route === '/reader') {
      return (
        url === '/' ||
        url === '' ||
        url.startsWith('/reader') ||
        url.startsWith('/leitura')
      );
    }
    return url.startsWith(item.route);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }
}
