import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StorageService } from '../storage/storage.service';
import { MessageResponse } from '@/app/models/message-response';
import { ClientCompany } from '@/app/models/client.company';

@Injectable({
  providedIn: 'root'
})
export class ClientCompanyService {

  private storage = inject(StorageService);
  private http = inject(HttpClient);

  save(client: ClientCompany): Observable<HttpResponse<ClientCompany>> {
    return this.http.post<ClientCompany>(`${environment.apiuUrl}/client/save`, client, { headers: this.myHeaders(), observe: 'response' });
  }
  update(client: ClientCompany): Observable<HttpResponse<ClientCompany>> {
    return this.http.post<ClientCompany>(`${environment.apiuUrl}/client/update`, client, { headers: this.myHeaders(), observe: 'response' });
  }
  listAll(): Observable<ClientCompany[]> {
    return this.http.get<ClientCompany[]>(`${environment.apiuUrl}/client/all`, { headers: this.myHeaders() });
  }

  filterId(id: Number): Observable<HttpResponse<ClientCompany>> {
    return this.http.get<ClientCompany>(`${environment.apiuUrl}/client/filter/id/${id}`, { headers: this.myHeaders(), observe: 'response' });
  }
  filterJFantasia(name: string): Observable<ClientCompany[]> {
    return this.http.get<ClientCompany[]>(`${environment.apiuUrl}/client/filter/j/fantasia/${name}`, { headers: this.myHeaders() });
  }
  filterFFantasia(name: string): Observable<ClientCompany[]> {
    return this.http.get<ClientCompany[]>(`${environment.apiuUrl}/client/filter/f/fantasia/${name}`, { headers: this.myHeaders() });
  }
  filterJName(name: string): Observable<ClientCompany[]> {
    return this.http.get<ClientCompany[]>(`${environment.apiuUrl}/client/filter/j/name/${name}`, { headers: this.myHeaders() });
  }
  filterFName(name: string): Observable<ClientCompany[]> {
    return this.http.get<ClientCompany[]>(`${environment.apiuUrl}/client/filter/f/name/${name}`, { headers: this.myHeaders() });
  }
  filterCNPJ(cnpj: string): Observable<HttpResponse<ClientCompany>> {
    return this.http.get<ClientCompany>(`${environment.apiuUrl}/client/filter/cnpj/${cnpj}`, { headers: this.myHeaders(), observe: 'response' });
  }
  filterCPF(cpf: string): Observable<HttpResponse<ClientCompany>> {
    return this.http.get<ClientCompany>(`${environment.apiuUrl}/client/filter/cpf/${cpf}`, { headers: this.myHeaders(), observe: 'response' });
  }

  private myHeaders(): HttpHeaders {
    const httpOptions = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.storage.token,
    });
    return httpOptions;
  }
}
