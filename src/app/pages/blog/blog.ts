import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService, EpkasaNews } from '../../core/content.service';
@Component({
  selector: 'app-blog',
  imports: [RouterLink],
  templateUrl: './blog.html',
  styleUrl: './blog.scss',
})
export class Blog {
  readonly content = inject(ContentService);
  readonly posts = signal<EpkasaNews[]>([]);
  constructor() {
    this.content.posts().subscribe((v) => this.posts.set(v));
  }
}
