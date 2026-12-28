import { Component, inject, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Auth, sendPasswordResetEmail } from '@angular/fire/auth';
import { AuthService } from '../../services/auth.service';

/*
 * ─────────────────────────────────────────────────────────────
 *  IMAGE FILES (put these two files inside  src/assets/ ):
 *    • mho-logo.png       → Municipal Health Office circular seal
 *    • image_b78255.jpg   → Building photo (right side hero)
 *  Change the file names below if yours are named differently.
 *  If a file is missing, a clean fallback is shown instead.
 * ─────────────────────────────────────────────────────────────
 */
const LOGO_PATH = 'assets/logo.jpg';
const BUILDING_PATH = 'assets/images (2).jpg';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <div class="page">

      <!-- ═════════ HEADER ═════════ -->
      <header class="topbar-login">
        <div class="topbar-inner">
          <div class="brand">
            <div class="seal seal-lg">
              <img *ngIf="!logoFailed" [src]="logoPath" alt="Municipal Health Office Seal" (error)="logoFailed = true" />
              <div *ngIf="logoFailed" class="seal-fallback"><b>MHO</b><small>SEAL</small></div>
            </div>
            <div>
              <div class="brand-row">
                <span class="brand-name">DPRMS</span>
                <span class="brand-sep">|</span>
                <span class="brand-pill">RHU Management System</span>
              </div>
              <p class="brand-sub">Digital Patient Record Management System</p>
              <p class="brand-pill-mobile">RHU Management System</p>
            </div>
          </div>
        </div>
      </header>

      <!-- ═════════ HERO ═════════ -->
      <section class="stage">
        <img *ngIf="!bgFailed" class="stage-img" [src]="buildingPath" alt="RHU Building" (error)="bgFailed = true" />
        <div class="stage-fade" [class.no-img]="bgFailed"></div>

        <div class="stage-inner">
          <div class="column">

            <!-- Role tabs -->
            <div class="tabs" role="tablist" aria-label="Portal Role Selector">
              <button *ngFor="let r of roles" type="button" role="tab"
                class="tab" [class.active]="selectedRole === r.key"
                [attr.aria-selected]="selectedRole === r.key"
                [disabled]="loading || resetLoading"
                (click)="selectRole(r.key)">
                <ng-container [ngSwitch]="r.key">
                  <svg *ngSwitchCase="'staff'" viewBox="0 0 24 24" class="ico"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  <svg *ngSwitchCase="'admin'" viewBox="0 0 24 24" class="ico"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>
                  <svg *ngSwitchCase="'doctor'" viewBox="0 0 24 24" class="ico"><path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/></svg>
                </ng-container>
                <span>{{ r.label }} Portal</span>
              </button>
            </div>

            <!-- Card -->
            <div class="card-login">

              <div class="card-head">
                <div>
                  <div class="chip"><span class="dot"></span><span>Welcome to the RHU Management System</span></div>
                  <h1>{{ mode === 'login' ? roleLabel + ' Login' : 'Forgot Password' }}</h1>
                  <p class="sub" *ngIf="mode === 'login'">Sign in to access the {{ roleLabel }} portal</p>
                  <p class="sub" *ngIf="mode === 'forgot'">We'll email you a link to reset your password</p>
                </div>
                <div class="seal seal-md">
                  <img *ngIf="!logoFailed" [src]="logoPath" alt="Municipal Health Office Seal" (error)="logoFailed = true" />
                  <div *ngIf="logoFailed" class="seal-fallback"><b>MHO</b><small>SEAL</small></div>
                </div>
              </div>

              <!-- ═══════ SIGN IN VIEW ═══════ -->
              <div *ngIf="mode === 'login'">
                <div *ngIf="error" class="alert alert-error">
                  <svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                  <span>{{ error }}</span>
                </div>
                <div *ngIf="roleWarning" class="alert alert-warn">
                  <svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                  <span>{{ roleWarning }}</span>
                </div>
                <div *ngIf="notice" class="alert alert-ok">
                  <svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                  <span>{{ notice }}</span>
                </div>

                <div class="field">
                  <label for="email">Email Address</label>
                  <input id="email" type="email" [(ngModel)]="email" placeholder="Enter your email"
                    autocomplete="username" [disabled]="loading" (keyup.enter)="login()" />
                </div>

                <div class="field">
                  <div class="label-row">
                    <label for="password">Password</label>
                    <button type="button" class="link" (click)="openForgot()" [disabled]="loading">Forgot password?</button>
                  </div>
                  <div class="pw-wrap">
                    <input id="password" [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password"
                      placeholder="Enter your password" autocomplete="current-password"
                      [disabled]="loading" (keyup.enter)="login()" class="pw" />
                    <button type="button" class="eye" (click)="showPassword = !showPassword" aria-label="Toggle password visibility">
                      <svg *ngIf="!showPassword" viewBox="0 0 24 24" class="ico"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
                      <svg *ngIf="showPassword" viewBox="0 0 24 24" class="ico"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>
                    </button>
                  </div>
                </div>

                <button type="button" class="btn-primary" (click)="login()" [disabled]="loading">
                  <span *ngIf="loading" class="spinner"></span>
                  <svg *ngIf="!loading" viewBox="0 0 24 24" class="ico sm"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  <span *ngIf="loading">Signing in...</span>
                  <span *ngIf="!loading">Sign In as {{ roleLabel }}</span>
                </button>
              </div>

              <!-- ═══════ FORGOT PASSWORD VIEW ═══════ -->
              <div *ngIf="mode === 'forgot'">
                <div *ngIf="resetError" class="alert alert-error">
                  <svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                  <span>{{ resetError }}</span>
                </div>

                <div *ngIf="resetSent" class="alert alert-ok">
                  <svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                  <span>A password reset link was sent to <b>{{ resetEmail.trim() }}</b>. Check your inbox (and spam folder), then come back and sign in.</span>
                </div>

                <div class="field">
                  <label for="reset-email">Email Address</label>
                  <input id="reset-email" type="email" [(ngModel)]="resetEmail" placeholder="Enter your registered email"
                    autocomplete="email" [disabled]="resetLoading" (keyup.enter)="sendReset()" />
                </div>

                <button type="button" class="btn-primary" (click)="sendReset()" [disabled]="resetLoading || cooldown > 0">
                  <span *ngIf="resetLoading" class="spinner"></span>
                  <svg *ngIf="!resetLoading" viewBox="0 0 24 24" class="ico sm"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  <span *ngIf="resetLoading">Sending...</span>
                  <span *ngIf="!resetLoading && cooldown > 0">Resend link in {{ cooldown }}s</span>
                  <span *ngIf="!resetLoading && cooldown === 0">{{ resetSent ? 'Resend Reset Link' : 'Send Reset Link' }}</span>
                </button>

                <button type="button" class="btn-ghost" (click)="backToLogin()">
                  <svg viewBox="0 0 24 24" class="ico sm"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
                  <span>Back to Sign In</span>
                </button>
              </div>

              <div class="notice-pill">For authorized health center personnel only</div>
            </div>
          </div>
        </div>
      </section>

      <!-- ═════════ FOOTER ═════════ -->
      <footer class="foot">
        <div class="foot-inner">
          <div class="pill pill-brand">
            <div class="seal seal-xs">
              <img *ngIf="!logoFailed" [src]="logoPath" alt="MHO Seal" (error)="logoFailed = true" />
              <span *ngIf="logoFailed" class="seal-fallback-xs">MHO</span>
            </div>
            <b>DPRMS &copy; {{ currentYear }}</b>
          </div>
          <div class="pill pill-text">Digital Patient Record Management System &bull; RHU Management System</div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .page {
      min-height: 100vh; display: flex; flex-direction: column;
      background: #EFF8EF; color: #112A1E;
      font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
      overflow-x: hidden;
    }
    .ico { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
    .ico.sm { width: 14px; height: 14px; }

    /* ── Header ── */
    .topbar-login { position: relative; z-index: 20; background: rgba(255,255,255,0.96); border-bottom: 1px solid #CFE9CE; backdrop-filter: blur(8px); }
    .topbar-inner { max-width: 1280px; margin: 0 auto; padding: 14px 32px; }
    .brand { display: flex; align-items: center; gap: 14px; }
    .brand-row { display: flex; align-items: center; gap: 8px; }
    .brand-name { font-size: 20px; font-weight: 800; letter-spacing: -0.3px; line-height: 1; }
    .brand-sep { color: #CFE9CE; }
    .brand-pill { font-size: 12px; font-weight: 600; color: #1B3B2B; background: #EFF8EF; border: 1px solid #CFE9CE; padding: 2px 10px; border-radius: 999px; }
    .brand-sub { margin-top: 2px; font-size: 14px; font-weight: 500; color: rgba(27,59,43,0.8); }
    .brand-pill-mobile { display: none; margin-top: 2px; font-size: 11px; font-weight: 600; color: #2B6E47; }

    /* ── Seals ── */
    .seal { border-radius: 50%; background: #EFF8EF; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; }
    .seal img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
    .seal-lg { width: 56px; height: 56px; box-shadow: 0 0 0 2px #B0DAAD, 0 1px 3px rgba(0,0,0,.08); }
    .seal-md { width: 56px; height: 56px; box-shadow: 0 0 0 2px #CFE9CE, 0 1px 3px rgba(0,0,0,.08); }
    .seal-xs { width: 20px; height: 20px; box-shadow: 0 0 0 1px #B0DAAD; }
    .seal-fallback { width: 100%; height: 100%; border-radius: 50%; background: linear-gradient(135deg,#EFF8EF,#CFE9CE,#B0DAAD); display: flex; flex-direction: column; align-items: center; justify-content: center; color: #112A1E; user-select: none; }
    .seal-fallback b { font-size: 12px; font-weight: 800; line-height: 1; }
    .seal-fallback small { font-size: 8px; font-weight: 600; color: #1B3B2B; margin-top: 2px; line-height: 1; }
    .seal-fallback-xs { font-size: 7px; font-weight: 800; color: #112A1E; }

    /* ── Hero ── */
    .stage { position: relative; flex: 1; display: flex; align-items: flex-start; overflow: hidden; background: linear-gradient(90deg,#FFFFFF,#EFF8EF 55%,#DFF0DE); min-height: 640px; }
    .stage-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 78% center; filter: contrast(1.03) saturate(1.04); }
    .stage-fade {
      position: absolute; inset: 0; pointer-events: none;
      background:
        linear-gradient(90deg, #FFFFFF 0%, rgba(255,255,255,0.96) 24%, rgba(239,248,239,0.72) 44%, rgba(239,248,239,0.14) 64%, rgba(239,248,239,0) 80%),
        linear-gradient(0deg, #EFF8EF 0%, rgba(239,248,239,0.55) 10%, rgba(239,248,239,0) 24%);
    }
    .stage-fade.no-img { background: none; }
    .stage-inner { position: relative; z-index: 10; width: 100%; max-width: 1280px; margin: 0 auto; padding: 48px 32px 56px; }
    .column { width: 100%; max-width: 460px; }

    /* ── Tabs ── */
    .tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 6px; margin-bottom: 20px; background: rgba(239,248,239,0.95); border: 1px solid #CFE9CE; border-radius: 16px; box-shadow: 0 1px 2px rgba(0,0,0,.05); backdrop-filter: blur(8px); }
    .tab { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 8px; border-radius: 12px; border: 1px solid transparent; background: transparent; color: #1B3B2B; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; transition: all .2s; }
    .tab .ico { color: #2B6E47; }
    .tab:hover:not(.active):not(:disabled) { background: rgba(207,233,206,0.6); }
    .tab.active { background: #B0DAAD; border-color: #96C792; font-weight: 700; color: #112A1E; box-shadow: 0 1px 2px rgba(0,0,0,.06); }
    .tab.active .ico { color: #1B3B2B; }
    .tab:disabled { cursor: not-allowed; opacity: .7; }

    /* ── Card ── */
    .card-login { background: rgba(255,255,255,0.95); border: 2px solid #CFE9CE; border-radius: 24px; padding: 36px; box-shadow: 0 20px 25px -5px rgba(176,218,173,0.25), 0 8px 10px -6px rgba(176,218,173,0.2); backdrop-filter: blur(16px); }
    .card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
    .chip { display: inline-flex; align-items: center; gap: 8px; padding: 4px 12px; margin-bottom: 12px; border-radius: 999px; background: #EFF8EF; border: 1px solid #CFE9CE; color: #1B3B2B; font-size: 12px; font-weight: 600; }
    .chip .dot { width: 8px; height: 8px; border-radius: 50%; background: #2B6E47; }
    h1 { margin: 0; font-size: 30px; font-weight: 800; letter-spacing: -0.5px; color: #112A1E; line-height: 1.15; }
    .sub { margin: 6px 0 0; font-size: 14px; color: rgba(27,59,43,0.75); }

    /* ── Alerts ── */
    .alert { display: flex; gap: 10px; align-items: flex-start; padding: 12px 14px; margin-bottom: 16px; border-radius: 12px; font-size: 13px; line-height: 1.45; }
    .alert .ico { margin-top: 2px; }
    .alert-error { background: #fdecea; border: 1px solid #f5c6cb; color: #c0392b; }
    .alert-warn { background: #fff8e1; border: 1px solid #ffe69c; color: #856404; }
    .alert-ok { background: #EFF8EF; border: 1px solid #B0DAAD; color: #1B3B2B; }

    /* ── Fields ── */
    .field { margin-bottom: 20px; }
    label { display: block; margin-bottom: 6px; font-size: 14px; font-weight: 600; color: #112A1E; }
    .label-row { display: flex; align-items: baseline; justify-content: space-between; }
    .link { background: none; border: none; padding: 0; font: inherit; font-size: 12.5px; font-weight: 600; color: #2B6E47; cursor: pointer; text-decoration: none; }
    .link:hover:not(:disabled) { text-decoration: underline; color: #1B3B2B; }
    input { display: block; width: 100%; padding: 12px 16px; font: inherit; font-size: 14px; color: #112A1E; background: rgba(239,248,239,0.7); border: 1px solid #CFE9CE; border-radius: 12px; outline: none; transition: all .2s; }
    input::placeholder { color: rgba(27,59,43,0.45); }
    input:focus { background: #fff; border-color: #2B6E47; box-shadow: 0 0 0 2px #B0DAAD; }
    input:disabled { opacity: .7; }
    .pw-wrap { position: relative; }
    input.pw { padding-right: 44px; }
    .eye { position: absolute; top: 0; bottom: 0; right: 0; padding: 0 14px; display: flex; align-items: center; background: none; border: none; color: rgba(27,59,43,0.55); cursor: pointer; }
    .eye:hover { color: #112A1E; }

    /* ── Buttons ── */
    .btn-primary { width: 100%; margin-top: 4px; padding: 14px 20px; display: flex; align-items: center; justify-content: center; gap: 10px; font: inherit; font-size: 14px; font-weight: 700; color: #112A1E; cursor: pointer; background: linear-gradient(90deg,#B0DAAD,#B8DFB5,#CFE9CE); border: 1px solid #96C792; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(176,218,173,0.35); transition: all .2s; }
    .btn-primary:hover:not(:disabled) { background: linear-gradient(90deg,#9FD09B,#B8DFB5); transform: translateY(-2px); }
    .btn-primary:active:not(:disabled) { transform: scale(.99); }
    .btn-primary:disabled { opacity: .8; cursor: not-allowed; }
    .btn-ghost { width: 100%; margin-top: 12px; padding: 12px 20px; display: flex; align-items: center; justify-content: center; gap: 8px; font: inherit; font-size: 13.5px; font-weight: 600; color: #1B3B2B; cursor: pointer; background: transparent; border: 1px solid #CFE9CE; border-radius: 12px; transition: all .2s; }
    .btn-ghost:hover { background: #EFF8EF; border-color: #B0DAAD; }
    .spinner { width: 14px; height: 14px; border: 2px solid rgba(17,42,30,0.25); border-top-color: #112A1E; border-radius: 50%; animation: spin .7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .notice-pill { margin-top: 20px; padding: 10px 16px; text-align: center; font-size: 12px; font-weight: 500; color: rgba(27,59,43,0.8); background: #EFF8EF; border: 1px solid #CFE9CE; border-radius: 12px; }

    /* ── Footer ── */
    .foot { position: relative; z-index: 10; padding: 18px 32px 22px; }
    .foot-inner { max-width: 1280px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 12px; }
    .pill { background: rgba(255,255,255,0.9); border: 1px solid #CFE9CE; border-radius: 999px; padding: 6px 14px; box-shadow: 0 1px 2px rgba(0,0,0,.05); color: #112A1E; }
    .pill-brand { display: inline-flex; align-items: center; gap: 8px; }
    .pill-text { color: #1B3B2B; font-weight: 500; }

    /* ── Responsive ── */
    @media (max-width: 1023px) {
      .stage-fade { background: linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(239,248,239,0.76) 55%, #EFF8EF 100%); }
      .stage-fade.no-img { background: none; }
      .stage-inner { padding: 24px 16px 40px; }
      .column { margin: 0 auto; }
    }
    @media (max-width: 640px) {
      .topbar-inner { padding: 12px 16px; }
      .brand-pill, .brand-sep { display: none; }
      .brand-pill-mobile { display: block; }
      .brand-sub { font-size: 12px; }
      .card-login { padding: 24px 20px; }
      h1 { font-size: 24px; }
      .tab { flex-direction: column; gap: 4px; padding: 8px 4px; font-size: 11.5px; }
      .foot { padding: 14px 16px 18px; }
      .foot-inner { justify-content: center; }
      .pill-text { text-align: center; }
    }
  `]
})
export class LoginComponent implements OnDestroy {
  private authService = inject(AuthService);
  private auth = inject(Auth);

  logoPath = LOGO_PATH;
  buildingPath = BUILDING_PATH;
  logoFailed = false;
  bgFailed = false;

  email = '';
  password = '';
  error = '';
  roleWarning = '';
  notice = '';
  loading = false;
  showPassword = false;
  selectedRole: 'staff' | 'admin' | 'doctor' = 'staff';
  currentYear = new Date().getFullYear();

  // Forgot password
  mode: 'login' | 'forgot' = 'login';
  resetEmail = '';
  resetError = '';
  resetSent = false;
  resetLoading = false;
  cooldown = 0;
  private cooldownTimer: any = null;

  roles = [
    { key: 'staff' as const, label: 'Staff', icon: '👤' },
    { key: 'admin' as const, label: 'Admin', icon: '🛡️' },
    { key: 'doctor' as const, label: 'Doctor', icon: '🩺' }
  ];

  get roleLabel(): string {
    return { staff: 'Staff', admin: 'Admin', doctor: 'Doctor' }[this.selectedRole];
  }

  selectRole(role: 'staff' | 'admin' | 'doctor') {
    this.selectedRole = role;
    this.error = '';
    this.roleWarning = '';
    this.notice = '';
    this.email = '';
    this.password = '';
  }

  async login() {
    if (!this.email || !this.password) {
      this.error = 'Please enter both email and password.';
      return;
    }
    this.error = '';
    this.roleWarning = '';
    this.notice = '';
    this.loading = true;
    try {
      await this.authService.login(this.email, this.password);
      const actualRole = this.authService.getStaffRole().toLowerCase();
      if (actualRole !== this.selectedRole) {
        await this.authService.logout();
        this.roleWarning = `This account is registered as "${actualRole}", not "${this.selectedRole}". Please select the correct role tab.`;
      }
    } catch (err: any) {
      this.error = this.getFriendlyError(err.code);
    } finally {
      this.loading = false;
    }
  }

  // ── Forgot password ──────────────────────────────────────
  openForgot() {
    this.mode = 'forgot';
    this.resetEmail = this.email.trim();
    this.resetError = '';
    this.resetSent = false;
    this.error = '';
    this.roleWarning = '';
    this.notice = '';
  }

  backToLogin() {
    this.mode = 'login';
    this.resetError = '';
    this.resetSent = false;
    this.error = '';
    if (this.resetEmail.trim()) this.email = this.resetEmail.trim();
  }

  async sendReset() {
    const email = this.resetEmail.trim();
    if (!email) {
      this.resetError = 'Please enter your email address.';
      return;
    }
    this.resetError = '';
    this.resetSent = false;
    this.resetLoading = true;
    try {
      await sendPasswordResetEmail(this.auth, email);
      this.resetSent = true;
      this.startCooldown(60);
    } catch (err: any) {
      this.resetError = this.getResetError(err.code);
    } finally {
      this.resetLoading = false;
    }
  }

  private startCooldown(seconds: number) {
    this.cooldown = seconds;
    if (this.cooldownTimer) clearInterval(this.cooldownTimer);
    this.cooldownTimer = setInterval(() => {
      this.cooldown--;
      if (this.cooldown <= 0) {
        this.cooldown = 0;
        clearInterval(this.cooldownTimer);
        this.cooldownTimer = null;
      }
    }, 1000);
  }

  ngOnDestroy() {
    if (this.cooldownTimer) clearInterval(this.cooldownTimer);
  }

  private getResetError(code: string): string {
    switch (code) {
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/user-not-found':
        return 'No account is registered with that email.';
      case 'auth/too-many-requests':
        return 'Too many requests. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Check your connection.';
      default:
        return 'Could not send the reset email. Please try again.';
    }
  }

  private getFriendlyError(code: string): string {
    switch (code) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Incorrect email or password.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Check your connection.';
      default:
        return 'Login failed. Please try again.';
    }
  }
}
