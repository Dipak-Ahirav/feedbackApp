import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HapticsService } from '../../services/haptics.service';

@Component({
  selector: 'ui-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-button.component.html',
  styleUrl: './ui-button.component.scss',
})
export class UiButtonComponent {
  @Input() variant: 'primary' | 'ghost' | 'danger' = 'primary';
  @Input() type: 'button' | 'submit' = 'button';
  @Input() full = false;
  @Output() action = new EventEmitter<MouseEvent>();

  constructor(private haptics: HapticsService) {}

  @HostListener('click', ['$event'])
  handleClick(event: MouseEvent) {
    this.haptics.tap();
    this.action.emit(event);
  }
}