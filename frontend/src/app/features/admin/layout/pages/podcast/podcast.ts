import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-playlists',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './podcast.html',
  styleUrl: './podcast.css',
})
export class PodcastPage {}
