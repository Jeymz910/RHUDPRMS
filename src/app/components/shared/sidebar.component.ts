import { Component, EventEmitter, HostBinding, Input, Output, inject, ViewEncapsulation } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

const PIN_KEY = 'dprms.sidebar.pinned';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <aside class="sb" [class.pinned]="pinned">
      <div>
        <!-- Brand + pin toggle -->
        <div class="sb-brand-row">
          <div class="sb-brand">
            <div class="sb-logo">
              <img *ngIf="!logoFailed" src="assets/logo.jpg"
                   alt="Municipal Health Office Villanueva, Mis. Or. Logo"
                   (error)="logoFailed = true" />
              <!-- Fallback seal if assets/logo.jpg is missing -->
              <svg *ngIf="logoFailed" class="sb-seal" viewBox="0 0 64 64" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#109C51" stroke="#FACC15" stroke-width="2.5"/>
                <circle cx="32" cy="32" r="21" fill="#FEF08A"/>
                <path d="M28 19h8v9h9v8h-9v9h-8v-9h-9v-8h9v-9z" fill="#0284C7"/>
                <path d="M29.5 23h5v6.5H41v5h-6.5V41h-5v-6.5H23v-5h6.5V23z" fill="#FFFFFF"/>
              </svg>
            </div>
            <div class="sb-brand-text sb-hide">
              <span class="sb-name">DPRMS</span>
              <span class="sb-sub">Digital Patient Record<br>Management System</span>
            </div>
          </div>

          <button type="button" class="sb-pin sb-hide" [class.on]="pinned" (click)="togglePin()" title="Pin or unpin sidebar" aria-label="Pin or unpin sidebar">
            <svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
          </button>

          <button type="button" class="sb-burger" (click)="navOpen = !navOpen" aria-label="Toggle Menu">
            <svg viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>

        <!-- Navigation -->
        <nav class="sb-nav" [class.open]="navOpen" aria-label="Primary Navigation">

          <!-- ═══ STAFF ═══ -->
          <ng-container *ngIf="mode === 'staff'">
          <div class="sb-group">
            <p class="sb-sec sb-hide">Main</p>
            <a routerLink="/dashboard" routerLinkActive="active" class="sb-link" title="Dashboard" (click)="navOpen = false">
              <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>
              <span class="sb-txt sb-hide">Dashboard</span>
            </a>
          </div>

          <div class="sb-group">
            <p class="sb-sec sb-hide">Patients</p>
            <a routerLink="/patients" routerLinkActive="active" class="sb-link" title="Patients" (click)="navOpen = false">
              <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <span class="sb-txt sb-hide">Patients</span>
            </a>
            <a routerLink="/records" routerLinkActive="active" class="sb-link" title="Record Updates" (click)="navOpen = false">
              <svg viewBox="0 0 24 24"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 14l2 2 4-4"/></svg>
              <span class="sb-txt sb-hide">Record Updates</span>
            </a>
            <a routerLink="/search" routerLinkActive="active" class="sb-link" title="Search Patient" (click)="navOpen = false">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <span class="sb-txt sb-hide">Search Patient</span>
            </a>
            <a routerLink="/print" routerLinkActive="active" class="sb-link" title="Print Records" (click)="navOpen = false">
              <svg viewBox="0 0 24 24"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              <span class="sb-txt sb-hide">Print Records</span>
            </a>
          </div>

          <div class="sb-group">
            <p class="sb-sec sb-hide">Schedule</p>
            <a routerLink="/calendar" routerLinkActive="active" class="sb-link" title="Calendar" (click)="navOpen = false">
              <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span class="sb-txt sb-hide">Calendar</span>
            </a>
          </div>

          </ng-container>

          <!-- ═══ ADMIN ═══ -->
          <div class="sb-group" *ngIf="mode === 'admin'">
            <p class="sb-sec sb-hide">Admin</p>
            <a routerLink="/manage-staff" routerLinkActive="active" class="sb-link" title="Manage Staff" (click)="navOpen = false">
              <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>
              <span class="sb-txt sb-hide">Manage Staff</span>
            </a>
          </div>

          <!-- ═══ DOCTOR (tabs inside the doctor page) ═══ -->
          <ng-container *ngIf="mode === 'doctor'">
            <div class="sb-group">
              <p class="sb-sec sb-hide">Main</p>
              <button type="button" class="sb-link" [class.active]="activeTab === 'dashboard'" title="Dashboard" (click)="pick('dashboard')">
                <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>
                <span class="sb-txt sb-hide">Dashboard</span>
              </button>
            </div>
            <div class="sb-group">
              <p class="sb-sec sb-hide">Clinic</p>
              <button type="button" class="sb-link" [class.active]="activeTab === 'patients'" title="Patients" (click)="pick('patients')">
                <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                <span class="sb-txt sb-hide">Patients</span>
              </button>
              <button type="button" class="sb-link" [class.active]="activeTab === 'appointments'" title="Appointments" (click)="pick('appointments')">
                <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                <span class="sb-txt sb-hide">Appointments</span>
              </button>
              <button type="button" class="sb-link" [class.active]="activeTab === 'records'" title="Records &amp; Notes" (click)="pick('records')">
                <svg viewBox="0 0 24 24"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 14l2 2 4-4"/></svg>
                <span class="sb-txt sb-hide">Records &amp; Notes</span>
              </button>
            </div>
          </ng-container>
        </nav>
      </div>

      <!-- Bottom: collapsed (rail) footer + expanded footer -->
      <div class="sb-bottom" [class.open]="navOpen">
        <div class="sb-foot-c">
          <button type="button" class="sb-expand" (click)="togglePin()" title="Expand sidebar" aria-label="Expand sidebar">
            <svg viewBox="0 0 24 24"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>
          </button>
          <div class="sb-avatar sb-avatar-rail" [title]="authService.getStaffName()">
            {{ initials }}<span class="sb-avatar-dot"></span>
          </div>
        </div>

        <div class="sb-foot-e">
          <div class="sb-user">
            <div class="sb-avatar">{{ initials }}</div>
            <div class="sb-user-text">
              <p class="sb-user-name">{{ authService.getStaffName() }}</p>
              <p class="sb-user-role">{{ authService.getStaffRole() }}</p>
            </div>
          </div>
          <div class="sb-status">
            <span class="sb-status-l"><span class="sb-dot"></span>Firebase Connected</span>
            <span class="sb-status-r">Angular</span>
          </div>
          <button type="button" class="sb-logout" (click)="logout()">
            <svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    /* ── Host: 76px reserved rail. Hover = overlay (no layout jump), Pin = pushes content ── */
    app-sidebar {
      display: block; flex-shrink: 0; align-self: stretch; position: relative; z-index: 60;
      width: 76px; background: #EBF7F0;
      transition: width 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    app-sidebar.sb-host-pinned { width: 244px; }

    .sb {
      --sb-emerald: #109C51; --sb-emerald-dark: #0D8544; --sb-mint-soft: #E8F8F0;
      --sb-mint-surface: #F4FAF7; --sb-border: #E2F1E9; --sb-ink: #1A2B22; --sb-muted: #5C7266;
      --sb-bg: #EBF7F0; --sb-tab: #FFFFFF;
      position: absolute; top: 0; left: 0; bottom: 0; width: 76px;
      background: var(--sb-bg); overflow: hidden;
      display: flex; flex-direction: column; justify-content: space-between;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      transition: width 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease;
    }
    .sb:hover, .sb.pinned { width: 244px; }
    .sb:hover:not(.pinned) { box-shadow: 8px 0 28px rgba(16, 156, 81, 0.14); }
    .sb svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }

    /* Brand */
    .sb-brand-row { padding: 20px 16px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .sb-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .sb-logo { width: 40px; height: 40px; border-radius: 50%; overflow: hidden; background: #fff; box-shadow: 0 0 0 2px #BFE8CF, 0 1px 2px rgba(0,0,0,.08); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .sb-logo img { width: 100%; height: 100%; object-fit: cover; transform: scale(1.05); display: block; }
    .sb svg.sb-seal { width: 28px; height: 28px; stroke: none; fill: none; stroke-width: 0; }
    .sb-name { display: block; font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; font-size: 18px; letter-spacing: -0.3px; color: var(--sb-emerald); line-height: 1; }
    .sb-sub { display: block; margin-top: 4px; font-size: 10.5px; font-weight: 500; color: var(--sb-muted); line-height: 1.25; white-space: nowrap; }

    .sb-pin { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; background: rgba(255,255,255,.8); color: var(--sb-muted); border: 1px solid var(--sb-border); cursor: pointer; flex-shrink: 0; transition: background .2s, color .2s; }
    .sb-pin:hover { background: #fff; color: var(--sb-emerald); }
    .sb-pin.on { background: var(--sb-mint-soft); color: var(--sb-emerald); }
    .sb-pin svg { width: 14px; height: 14px; stroke-width: 2.2; transition: transform .2s; }
    .sb-pin.on svg { transform: rotate(180deg); }
    .sb-burger { display: none; padding: 8px; border-radius: 12px; background: #fff; color: var(--sb-ink); border: 1px solid var(--sb-border); cursor: pointer; }
    .sb-burger svg { width: 16px; height: 16px; stroke-width: 2.2; }

    /* Navigation (items run flush to the right edge so the active tab can scoop into the content) */
    .sb-nav { padding: 0 0 20px 12px; display: block; }
    .sb-group { margin-bottom: 12px; }
    .sb-sec { margin: 0 0 6px; padding: 0 12px; height: 15px; line-height: 15px; overflow: hidden; white-space: nowrap; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: rgba(92,114,102,.8); }
    .sb-link {
      position: relative; display: flex; align-items: center; gap: 12px; padding: 10px 14px; margin-bottom: 4px;
      border-radius: 16px 0 0 16px; text-decoration: none; cursor: pointer;
      font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 600; font-size: 13.5px; color: var(--sb-muted);
      transition: background .2s, color .2s;
    }
    .sb-link svg { width: 18px; height: 18px; color: var(--sb-emerald); }
    .sb-txt { overflow: hidden; white-space: nowrap; }
    button.sb-link { width: 100%; border: none; background: transparent; text-align: left; font-size: 13.5px; }
    .sb-link:hover { background: rgba(255,255,255,.55); color: var(--sb-ink); }

    /* Active tab: white with outward-curved concave scoops */
    .sb-link.active { background: var(--sb-tab); color: var(--sb-emerald); font-weight: 700; box-shadow: -4px 4px 12px rgba(16,156,81,.05); }
    .sb-link.active::before, .sb-link.active::after { content: ''; position: absolute; right: 0; width: 18px; height: 18px; background: transparent; pointer-events: none; z-index: 10; }
    .sb-link.active::before { top: -18px; border-bottom-right-radius: 18px; box-shadow: 7px 7px 0 7px var(--sb-tab); }
    .sb-link.active::after { bottom: -18px; border-top-right-radius: 18px; box-shadow: 7px -7px 0 7px var(--sb-tab); }

    /* Bottom */
    .sb-bottom { padding: 12px; border-top: 1px solid #DCEEE4; display: block; }
    .sb-foot-c { display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .sb-foot-e { display: none; }
    .sb-expand { width: 36px; height: 36px; border-radius: 12px; background: rgba(255,255,255,.85); color: var(--sb-emerald); border: 1px solid var(--sb-border); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background .2s; }
    .sb-expand:hover { background: #fff; }
    .sb-expand svg { width: 16px; height: 16px; stroke-width: 2.2; }
    .sb-avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--sb-emerald); color: #fff; font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 700; font-size: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .sb-avatar-rail { position: relative; }
    .sb-avatar-dot { position: absolute; right: -2px; bottom: -2px; width: 10px; height: 10px; border-radius: 50%; background: var(--sb-emerald); box-shadow: 0 0 0 2px var(--sb-bg); }

    .sb-user { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 16px; background: rgba(255,255,255,.85); border: 1px solid var(--sb-border); margin-bottom: 8px; }
    .sb-user-text { min-width: 0; }
    .sb-user-name { margin: 0; font-size: 12px; font-weight: 700; color: var(--sb-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-user-role { margin: 0; font-size: 11px; font-weight: 500; color: var(--sb-muted); }
    .sb-status { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; border-radius: 12px; background: rgba(255,255,255,.75); font-size: 11px; margin-bottom: 8px; white-space: nowrap; }
    .sb-status-l { display: flex; align-items: center; gap: 6px; font-weight: 600; color: var(--sb-ink); }
    .sb-status-r { font-weight: 600; color: var(--sb-emerald); }
    .sb-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--sb-emerald); flex-shrink: 0; }
    .sb-logout { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 9px 12px; border-radius: 12px; border: 1px solid var(--sb-border); background: #fff; color: var(--sb-muted); font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 700; font-size: 12.5px; cursor: pointer; transition: all .2s; white-space: nowrap; }
    .sb-logout svg { width: 15px; height: 15px; }
    .sb-logout:hover { background: #fdecea; border-color: #f5c6cb; color: #c0392b; }

    /* Desktop rail: hide text while collapsed, swap footers on hover/pin */
    @media (min-width: 768px) {
      .sb-hide { max-width: 200px; transition: opacity 180ms ease, max-width 240ms ease, height 200ms ease, margin 200ms ease; }
      .sb:not(:hover):not(.pinned) .sb-hide { opacity: 0; max-width: 0; overflow: hidden; white-space: nowrap; pointer-events: none; }
      .sb:not(:hover):not(.pinned) .sb-sec { height: 0; margin-bottom: 0; }
      .sb:hover .sb-foot-c, .sb.pinned .sb-foot-c { display: none; }
      .sb:hover .sb-foot-e, .sb.pinned .sb-foot-e { display: block; }
    }

    /* Mobile: sidebar becomes a top bar with a menu toggle */
    @media (max-width: 767px) {
      .app-wrapper { flex-direction: column; }
      app-sidebar, app-sidebar.sb-host-pinned { width: 100%; }
      .sb, .sb:hover, .sb.pinned { position: relative; width: 100%; height: auto; box-shadow: none; border-bottom: 1px solid #DCEEE4; }
      .sb-pin { display: none; }
      .sb-burger { display: inline-flex; }
      .sb-brand-row { padding: 14px 16px; }
      .sb-nav { padding: 0 12px 16px; }
      .sb-link, .sb-link.active { border-radius: 14px; }
      .sb-link.active { box-shadow: none; }
      .sb-link.active::before, .sb-link.active::after { display: none; }
      .sb-nav, .sb-bottom { display: none; }
      .sb-nav.open, .sb-bottom.open { display: block; }
      .sb-foot-c { display: none; }
      .sb-foot-e { display: block; }
    }
  `]
})
export class SidebarComponent {
  authService = inject(AuthService);

  /** Doctor page only: which tab is open, and an event when a tab is picked */
  @Input() activeTab = 'dashboard';
  @Output() tabSelect = new EventEmitter<string>();

  navOpen = false;
  logoFailed = false;
  pinned = this.readPinned();

  @HostBinding('class.sb-host-pinned') get hostPinned(): boolean {
    return this.pinned;
  }

  get initials(): string {
    const name = this.authService.getStaffName() || 'S';
    return name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
  }

  get mode(): 'staff' | 'admin' | 'doctor' {
    const role = (this.authService.getStaffRole() || '').toLowerCase();
    if (role === 'admin') return 'admin';
    if (role === 'doctor') return 'doctor';
    return 'staff';
  }

  pick(tab: string) {
    this.navOpen = false;
    this.tabSelect.emit(tab);
  }

  togglePin() {
    this.pinned = !this.pinned;
    try { localStorage.setItem(PIN_KEY, this.pinned ? '1' : '0'); } catch { /* storage unavailable */ }
  }

  private readPinned(): boolean {
    try { return localStorage.getItem(PIN_KEY) === '1'; } catch { return false; }
  }

  async logout() {
    await this.authService.logout();
  }
}
