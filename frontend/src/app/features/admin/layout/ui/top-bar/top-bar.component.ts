import { Component, Input, OnInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  templateUrl: './top-bar.component.html',
  styleUrls: ['./top-bar.component.css']
})
export class TopBarComponent implements OnInit, OnDestroy {

  @Input() title = 'Dashboard';

  @Input() userName = 'Juliano Silva';

  @Input() userEmail = 'email@userjuliano.com.br';

  @Input() avatar = 'assets/icons/user-avatar.png';

  currentDateTime = '';

  private timerId?: number;

  ngOnInit(): void {
    this.updateDateTime();

    this.timerId = window.setInterval(() => {
      this.updateDateTime();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
    }
  }

  private updateDateTime(): void {
    const now = new Date();

    const date = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }).format(now);

    const time = now.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    this.currentDateTime =
      `${this.capitalize(date)} • ${time}`;
  }

  private capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
