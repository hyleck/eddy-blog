import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-contact',
  imports: [FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  readonly sent = signal(false);
  name = '';
  phone = '';
  email = '';
  help = 'Adquiriente';
  message = '';
  submit() {
    const text = `Hola Eddy, soy ${this.name}. ${this.message}`;
    window.open(`https://wa.me/18099743331?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    this.sent.set(true);
  }
}
