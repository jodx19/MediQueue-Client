import { Injectable, inject, signal, computed } from '@angular/core';
import { AuthClient, LoginCommand as LoginRequest, AuthResponseDto, ImpersonationTokenDto } from '../api/mediqueue-api';
import { TenantService } from '../services/tenant.service';
import { environment } from '../../../environments/environment';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';

export interface UserSession {
  token: string;
  refreshToken: string;
  email: string;
  role: 'Admin' | 'Doctor' | 'Receptionist' | 'Patient' | 'SuperAdmin';
  name: string;
  doctorId?: string;
  patientId?: string;
  expiresAt: Date;
  /** True while the SuperAdmin is viewing this tenant in a support session. */
  impersonated?: boolean;
}

function decodeJwt(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

// F-1: Use localStorage so the session persists across browser restarts / tab
// closes while the refresh token is still valid. The refresh-token interceptor
// will silently renew the access token on the next request, so the user never
// needs to re-login until the refresh token itself expires (7 days by default).
const SESSION_KEY = 'mq_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authClient = inject(AuthClient);
  private readonly tenantService = inject(TenantService);
  private readonly router = inject(Router);

  private _session = signal<UserSession | null>(this.loadSession());
  /** Reactive impersonation state — localStorage alone is not reactive. */
  private _impersonating = signal<boolean>(
    !!localStorage.getItem('mq_impersonator_backup'));

  readonly currentUser  = this._session.asReadonly();
  readonly isLoggedIn   = computed(() => !!this._session());
  readonly userRole     = computed(() => this._session()?.role ?? null);
  readonly isSuperAdmin = computed(() => {
    const s = this._session();
    return s?.role === 'SuperAdmin' || s?.email === environment.superAdminEmail;
  });
  readonly refreshToken = computed(() => this._session()?.refreshToken ?? null);

  async login(email: string, password: string): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.authClient.login(new LoginRequest({ email, password }))
      );

      const decoded = decodeJwt(response.token!);
      const doctorId = decoded?.DoctorId || decoded?.doctorId;
      const patientId = decoded?.PatientId || decoded?.patientId;

      const session: UserSession = {
        token:        response.token!,
        refreshToken: response.refreshToken!,
        email:        response.username || email,
        role:         (response.role as any) || 'Patient',
        name:         response.username || 'User',
        doctorId:     doctorId || undefined,
        patientId:    patientId || undefined,
        expiresAt:    new Date(response.expiryTime!),
      };

      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      this._session.set(session);

      const tenantIdStr = (decoded as any)?.TenantId || (decoded as any)?.tenantId;
      const subdomainStr = (decoded as any)?.Subdomain || (decoded as any)?.subdomain;
      if (tenantIdStr) {
        this.tenantService.setFromJwt(tenantIdStr, subdomainStr ?? '');
      }
    } catch (error) {
      throw error;
    }
  }

  async loginFromResponse(response: AuthResponseDto): Promise<void> {
    const decoded = decodeJwt(response.token!);
    const doctorId = decoded?.DoctorId || decoded?.doctorId;
    const patientId = decoded?.PatientId || decoded?.patientId;

    const session: UserSession = {
      token:        response.token!,
      refreshToken: response.refreshToken!,
      email:        response.username || 'patient@mediqueue.local',
      role:         (response.role as any) || 'Patient',
      name:         response.username || 'Patient',
      doctorId:     doctorId || undefined,
      patientId:    patientId || undefined,
      expiresAt:    new Date(response.expiryTime!),
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    this._session.set(session);

    const tenantIdStr = (decoded as any)?.TenantId || (decoded as any)?.tenantId;
    const subdomainStr = (decoded as any)?.Subdomain || (decoded as any)?.subdomain;
    if (tenantIdStr) {
      this.tenantService.setFromJwt(tenantIdStr, subdomainStr ?? '');
    }
  }

  async logout(): Promise<void> {
    try {
      // F-3: The backend's /logout endpoint is [Authorize] — it reads the userId
      // directly from the Bearer token's NameIdentifier claim. No body needed;
      // the previous `this.authClient.logout({ userId } as any)` was incorrect.
      await firstValueFrom(this.authClient.logout());
    } catch (error) {
      console.warn('Logout API call failed, proceeding with local cleanup:', error);
    } finally {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(AuthService.IMPERSONATOR_KEY);
      this._impersonating.set(false);
      this._session.set(null);
      this.tenantService.clear();
      this.router.navigate(['/']);
    }
  }

  getToken(): string | null {
    return this._session()?.token ?? null;
  }

  /**
   * Replace the stored token, refresh token and expiry without logging the user out.
   * Called by the refresh-token interceptor after a successful silent refresh.
   */
  updateTokens(token: string, refreshToken: string, expiryTime: string): void {
    const session = this._session();
    if (!session) return;

    const updated: UserSession = {
      ...session,
      token,
      refreshToken,
      expiresAt: new Date(expiryTime),
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    this._session.set(updated);
  }

  hasRole(...roles: string[]): boolean {
    const r = this.userRole();
    return r ? roles.includes(r) : false;
  }

  // ── Support impersonation (SuperAdmin → tenant admin) ─────────────────
  // The real SuperAdmin session is backed up in localStorage while the
  // impersonated session is active; ending impersonation restores it.
  private static readonly IMPERSONATOR_KEY = 'mq_impersonator_backup';

  static get impersonatorBackupKey(): string {
    return AuthService.IMPERSONATOR_KEY;
  }

  get isImpersonating(): boolean {
    return this._impersonating();
  }

  readonly impersonationState = this._impersonating.asReadonly();

  get impersonatorEmail(): string | null {
    try {
      const raw = localStorage.getItem(AuthService.IMPERSONATOR_KEY);
      return raw ? (JSON.parse(raw)?.email ?? null) : null;
    } catch {
      return null;
    }
  }

  /** Swap into an impersonated session, backing up the SuperAdmin session. */
  async beginImpersonation(response: ImpersonationTokenDto): Promise<void> {
    const current = this._session();
    if (current) {
      localStorage.setItem(AuthService.IMPERSONATOR_KEY, JSON.stringify(current));
    }
    this._impersonating.set(true);

    const decoded = decodeJwt(response.token!);
    const session: UserSession = {
      token:        response.token!,
      refreshToken: response.refreshToken ?? '',
      email:        response.adminEmail || response.username || 'impersonated',
      role:         (response.role as any) || 'Admin',
      name:         response.username || 'Impersonated Admin',
      expiresAt:    new Date(response.expiryTime!),
      impersonated: true,
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    this._session.set(session);

    const tenantIdStr = (decoded as any)?.TenantId || (decoded as any)?.tenantId;
    const subdomainStr = (decoded as any)?.Subdomain || (decoded as any)?.subdomain;
    if (tenantIdStr) {
      this.tenantService.setFromJwt(tenantIdStr, subdomainStr ?? '');
    }
  }

  /** End the impersonated session and restore the SuperAdmin session. */
  endImpersonation(): boolean {
    const backup = localStorage.getItem(AuthService.IMPERSONATOR_KEY);
    localStorage.removeItem(AuthService.IMPERSONATOR_KEY);
    if (!backup) return false;
    this._impersonating.set(false);

    const restored = JSON.parse(backup) as UserSession;
    localStorage.setItem(SESSION_KEY, JSON.stringify(restored));
    this._session.set(restored);

    // Restore the SuperAdmin's tenant context (none/empty for platform admin).
    this.tenantService.clear();
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      try {
        const decoded = decodeJwt(restored.token);
        const tenantIdStr = (decoded as any)?.TenantId || (decoded as any)?.tenantId;
        const subdomainStr = (decoded as any)?.Subdomain || (decoded as any)?.subdomain;
        if (tenantIdStr && tenantIdStr !== '00000000-0000-0000-0000-000000000000') {
          this.tenantService.setFromJwt(tenantIdStr, subdomainStr ?? '');
        }
      } catch { /* superadmin may have no tenant scope — fine */ }
    }
    return true;
  }

  private loadSession(): UserSession | null {
    try {
      // Migrate any legacy sessionStorage data to localStorage on first load
      const legacy = sessionStorage.getItem(SESSION_KEY);
      if (legacy) {
        localStorage.setItem(SESSION_KEY, legacy);
        sessionStorage.removeItem(SESSION_KEY);
      }

      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;

      const s = JSON.parse(raw) as UserSession;

      // F-2: Do NOT discard the session when the access token has expired.
      // The refresh-token interceptor handles silent renewal on the next API call.
      // Only discard when the refresh token itself is missing (fully logged out).
      if (!s.refreshToken) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }

      return s;
    } catch {
      return null;
    }
  }
}
