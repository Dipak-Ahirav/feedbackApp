import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse } from '../types/api';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  get<T, M = Record<string, unknown>>(
    path: string,
    params?: Record<string, unknown>,
  ): Observable<ApiResponse<T, M>> {
    return this.http.get<ApiResponse<T, M>>(`${this.baseUrl}${path}`, {
      params: this.buildParams(params),
    });
  }

  post<T, B = unknown, M = Record<string, unknown>>(
    path: string,
    body: B,
  ): Observable<ApiResponse<T, M>> {
    return this.http.post<ApiResponse<T, M>>(`${this.baseUrl}${path}`, body);
  }

  patch<T, B = unknown, M = Record<string, unknown>>(
    path: string,
    body: B,
  ): Observable<ApiResponse<T, M>> {
    return this.http.patch<ApiResponse<T, M>>(`${this.baseUrl}${path}`, body);
  }

  delete<T, M = Record<string, unknown>>(path: string): Observable<ApiResponse<T, M>> {
    return this.http.delete<ApiResponse<T, M>>(`${this.baseUrl}${path}`);
  }

  private buildParams(params?: Record<string, unknown>): HttpParams {
    let httpParams = new HttpParams();
    if (!params) {
      return httpParams;
    }

    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) {
        return;
      }
      httpParams = httpParams.set(key, String(value));
    });

    return httpParams;
  }
}