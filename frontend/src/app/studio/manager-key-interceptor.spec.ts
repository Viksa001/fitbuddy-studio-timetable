import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { managerKeyInterceptor } from './manager-key-interceptor';
import { ManagerSession } from './manager-session';

describe('managerKeyInterceptor', () => {
  let http: HttpClient;
  let server: HttpTestingController;
  let session: ManagerSession;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([managerKeyInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    server = TestBed.inject(HttpTestingController);
    session = TestBed.inject(ManagerSession);
  });

  afterEach(() => server.verify());

  it('adds the key to a change once the manager has unlocked editing', () => {
    session.unlock('the-key');
    http.post('/classes/1/schedule', {}).subscribe();
    expect(server.expectOne('/classes/1/schedule').request.headers.get('X-API-Key')).toBe('the-key');
  });

  it('never sends the key with a read', () => {
    session.unlock('the-key');
    http.get('/schedule').subscribe();
    expect(server.expectOne('/schedule').request.headers.has('X-API-Key')).toBe(false);
  });

  it('sends no key while editing is locked', () => {
    http.post('/classes/1/schedule', {}).subscribe();
    expect(server.expectOne('/classes/1/schedule').request.headers.has('X-API-Key')).toBe(false);
  });
});
