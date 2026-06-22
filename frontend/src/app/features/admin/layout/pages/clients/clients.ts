import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-playlists',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './clients.html',
  styleUrl: './clients.css',
})
export class ClientsPage {}

