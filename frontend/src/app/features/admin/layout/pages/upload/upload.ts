import { ChangeDetectionStrategy, Component,signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-playlists',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule],
  templateUrl: './upload.html',
  styleUrl: './upload.css',
})
export class UploadPage {
  lots = signal([
  {
    id: 1,
    name: 'Lote Mercadão — tarde',
    expanded: true,
  },
  {
    id: 2,
    name: 'Lote Manhã Bakery',
    expanded: false,
  },
  {
    id: 3,
    name: 'Lote Solúvel',
    expanded: false,
  },
]);

toggleLot(id: number) {
  this.lots.update(lots =>
    lots.map(lot =>
      lot.id === id
        ? { ...lot, expanded: !lot.expanded }
        : lot
    )
  );
}

}
