import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, ChevronUp, ChevronDown } from 'lucide-angular';

@Component({
  selector: 'app-playlists',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './upload.html',
  styleUrl: './upload.css',
})

export class UploadPage {
  readonly ChevronUp = ChevronUp;
  readonly ChevronDown = ChevronDown;

  lots = signal([
    {
      id: 1,
      name: 'Lote Mercadão — tarde',
      expanded: true,
      progress: 60,
    },
    {
      id: 2,
      name: 'Lote Manhã Bakery',
      expanded: false,
      progress: 100,
    },
    {
      id: 3,
      name: 'Lote Solúvel',
      expanded: false,
      progress: 100,
    },
  ]);

  toggleLot(id: number) {
    this.lots.update((lots) =>
      lots.map((lot) =>
        lot.id === id ? { ...lot, expanded: !lot.expanded } : lot,
      ),
    );
  }

}
