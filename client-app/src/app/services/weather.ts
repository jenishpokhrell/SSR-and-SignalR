  import { HttpClient } from '@angular/common/http';
  import { Inject, inject, Injectable } from '@angular/core';
  import { Observable, of } from 'rxjs';
  import { WeatherModel } from '../models/WeatherModel';

  @Injectable({
    providedIn: 'root',
  })
  export class Weather {
    private http = inject(HttpClient);
    private apiUrl = '/api/weather';  

    getWeather(): Observable<WeatherModel[]> {
        return this.http.get<WeatherModel[]>(this.apiUrl);
  } 
}