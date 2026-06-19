import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-playlists',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './playlists.html',
  styleUrl: './playlists.css',
})
export class PlaylistsPage {}
