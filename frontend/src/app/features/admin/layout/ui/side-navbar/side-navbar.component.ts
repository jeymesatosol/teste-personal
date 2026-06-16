import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { OndaSonoraComponent } from '../../../../../../assets/logos/onda-sonora';
import { PersonalSoundComponent } from '../../../../../../assets/logos/personal-sound';

@Component({
  selector: 'app-side-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, OndaSonoraComponent, PersonalSoundComponent],
  templateUrl: './side-navbar.component.html',
  styleUrl: './side-navbar.component.css',
})
export class SideNavbarComponent {
  protected readonly profile = {
    name: 'Juliano Silva',
    email: 'email@userjuliano.com.br',
  };

  protected readonly sections = [
    {
      title: 'Geral',
      items: [
        { label: 'Home', route: '/admin/dashboard', iconSrc: 'assets/icons/home.svg', exact: true },
        {
          label: 'Clientes',
          route: '/admin/clientes',
          iconSrc: 'assets/icons/clientes.svg',
          exact: false,
        },
        {
          label: 'Playlists',
          route: '/admin/playlists',
          iconSrc: 'assets/icons/playlists.svg',
          exact: false,
        },
        {
          label: 'Podcast',
          route: '/admin/podcast',
          iconSrc: 'assets/icons/podcast.svg',
          exact: false,
        },
      ],
    },
    {
      title: 'Catalogo',
      items: [
        {
          label: 'Biblioteca',
          route: '/admin/biblioteca',
          iconSrc: 'assets/icons/biblioteca.svg',
          exact: false,
        },
        {
          label: 'Upload',
          route: '/admin/upload',
          iconSrc: 'assets/icons/upload.svg',
          exact: false,
        },
      ],
    },
    {
      title: 'Financeiro',
      items: [
        {
          label: 'Planos',
          route: '/admin/planos',
          iconSrc: 'assets/icons/planos.svg',
          exact: false,
        },
        {
          label: 'Upload',
          route: '/admin/financeiro/upload',
          iconSrc: 'assets/icons/upload.svg',
          exact: false,
        },
      ],
    },
  ];
}
