import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DataInitService } from './core/services/data-init.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('sosyal-medya-projesi');

  constructor(private dataInitService: DataInitService) {
    // LocalStorage boşsa test verilerini yükle
    this.dataInitService.initializeTestData();
  }
}
