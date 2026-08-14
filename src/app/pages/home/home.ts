import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService, EpkasaNews, EpkasaProperty } from '../../core/content.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  readonly content = inject(ContentService);
  readonly opportunities = signal<EpkasaProperty[]>([]);
  readonly posts = signal<EpkasaNews[]>([]);

  constructor() {
    this.content.opportunities().subscribe((items) => this.opportunities.set(items));
    this.content.posts(6).subscribe((items) => this.posts.set(items));
  }
}
