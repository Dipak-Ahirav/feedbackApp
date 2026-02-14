import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-fab',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  templateUrl: './fab.component.html',
  styleUrl: './fab.component.scss',
})
export class FabComponent {}