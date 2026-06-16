import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OndaSonoraComponent } from '../assets/logos/onda-sonora';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, OndaSonoraComponent],

  template: `<router-outlet />`,
})
export class App {}
