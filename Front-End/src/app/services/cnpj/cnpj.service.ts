
import { Injectable, inject } from '@angular/core';
import {
    HttpClient,
    HttpResponse
} from '@angular/common/http';
import { catchError, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class CNPJService {

    private http = inject(HttpClient);
    private readonly brasilApi = 'https://brasilapi.com.br/api/cnpj/v1';
    private readonly minhaReceita = 'https://minhareceita.org';
    private readonly cnpjWs = 'https://publica.cnpj.ws/cnpj';

    private searchBrasilAPI(cnpj: string): Observable<HttpResponse<any>> {
        return this.http.get<any>(`${this.brasilApi}/${cnpj}`, { observe: 'response' });
    }

    private searchMinhaReceita(cnpj: string): Observable<HttpResponse<any>> {
        return this.http.get<any>(`${this.minhaReceita}/${cnpj}`, { observe: 'response' });
    }

    private searchCNPJWS(cnpj: string): Observable<HttpResponse<any>> {
        return this.http.get<any>(`${this.cnpjWs}/${cnpj}`, { observe: 'response' });
    }

    searchCnpj(cnpj: string) {
        return this.searchBrasilAPI(cnpj).pipe(
            catchError(() =>
                this.searchMinhaReceita(cnpj)
            ),
            catchError(() =>
                this.searchCNPJWS(cnpj)
            )
        );
    }
}
