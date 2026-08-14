import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ContentService, EpkasaNews } from '../../core/content.service';
@Component({
  selector: 'app-post-detail',
  imports: [RouterLink],
  templateUrl: './post-detail.html',
  styleUrl: './post-detail.scss',
})
export class PostDetail {
  readonly post = signal<EpkasaNews | undefined>(undefined);
  readonly content = inject(ContentService);
  constructor() {
    inject(ActivatedRoute)
      .paramMap.pipe(switchMap((p) => this.content.post(p.get('slug') || '')))
      .subscribe((v) => this.post.set(v));
  }
}
