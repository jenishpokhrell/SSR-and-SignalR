import { afterNextRender, Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Weather } from './services/weather';
import { WeatherModel } from './models/WeatherModel';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit{
  private weatherService = inject(Weather)

  title = "My SSR App"
  weatherData: WeatherModel[] = [];
  loading = true
  error: string | null = null

  ngOnInit(){
    this.loadWeather();
  }

  private loadWeather(){
    this.weatherService.getWeather().subscribe({
      next: (data) => {
        this.weatherData = data;
        this.loading = false
      }, 
      error: (err) => {
        this.error = 'Failed to load weather data'
        this.loading = false
        console.error('Failed to load weather data: ', err)
      }
    })
  } 
}
