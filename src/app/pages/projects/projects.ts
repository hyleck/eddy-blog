import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService, EpkasaProperty } from '../../core/content.service';
@Component({
  selector: 'app-projects',
  imports: [RouterLink],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  readonly content = inject(ContentService);
  readonly items = signal<EpkasaProperty[]>([]);
  constructor() {
    this.content.projects().subscribe((v) => this.items.set(v));
  }
}
