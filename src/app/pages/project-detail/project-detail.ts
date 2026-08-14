import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ContentService, EpkasaProperty } from '../../core/content.service';
@Component({
  selector: 'app-project-detail',
  imports: [RouterLink],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.scss',
})
export class ProjectDetail {
  readonly project = signal<EpkasaProperty | undefined>(undefined);
  readonly content = inject(ContentService);
  constructor() {
    inject(ActivatedRoute)
      .paramMap.pipe(switchMap((p) => this.content.project(p.get('slug') || '')))
      .subscribe((v) => this.project.set(v));
  }
}
