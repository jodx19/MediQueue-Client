import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { jest } from '@jest/globals';

describe('authGuard', () => {
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;
  let route: ActivatedRouteSnapshot;
  let state: RouterStateSnapshot;

  beforeEach(() => {
    authService = {
      isLoggedIn: jest.fn(),
    } as any;
    router = {
      createUrlTree: jest.fn(),
    } as any;
    route = {} as ActivatedRouteSnapshot;
    state = { url: '/dashboard' } as RouterStateSnapshot;

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
      ],
    });
  });

  const runGuard = (s: RouterStateSnapshot) =>
    TestBed.runInInjectionContext(() => authGuard(route, s));

  it('should allow activation when user is authenticated', () => {
    authService.isLoggedIn.mockReturnValue(true);
    expect(runGuard(state)).toBe(true);
  });

  it('should redirect to /auth/login when not authenticated for non-patient route', () => {
    authService.isLoggedIn.mockReturnValue(false);
    const urlTree = {} as UrlTree;
    router.createUrlTree.mockReturnValue(urlTree);
    const result = runGuard(state);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/auth/login'], {
      queryParams: { returnUrl: '/dashboard' },
    });
    expect(result).toBe(urlTree);
  });

  it('should redirect to /auth/patient-login for patient portal URLs', () => {
    authService.isLoggedIn.mockReturnValue(false);
    const urlTree = {} as UrlTree;
    router.createUrlTree.mockReturnValue(urlTree);
    const patientState = { url: '/my-portal' } as RouterStateSnapshot;
    const result = runGuard(patientState);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/auth/patient-login'], {
      queryParams: { returnUrl: '/my-portal' },
    });
    expect(result).toBe(urlTree);
  });

  it('should include returnUrl in redirect query params', () => {
    authService.isLoggedIn.mockReturnValue(false);
    const urlTree = {} as UrlTree;
    router.createUrlTree.mockReturnValue(urlTree);
    const targetState = { url: '/appointments/create' } as RouterStateSnapshot;
    runGuard(targetState);
    expect(router.createUrlTree).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        queryParams: { returnUrl: '/appointments/create' },
      }),
    );
  });
});
