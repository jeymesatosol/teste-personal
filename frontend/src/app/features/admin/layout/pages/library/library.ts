import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-playlists',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './library.html',
  styleUrl: './library.css',
})
export class LibraryPage {}
