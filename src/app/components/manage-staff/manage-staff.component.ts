import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../shared/sidebar.component';
import { SHELL_STYLES } from '../shared/shell.styles';
import { FirestoreService } from '../../services/firestore.service';
import { AuthService } from '../../services/auth.service';
import { StaffUser } from '../../models/models';

@Component({
  selector: 'app-manage-staff',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  template: `
    <div class="dash-page">
      <div class="shell">

        <app-sidebar></app-sidebar>

        <div class="workspace">

          <!-- Header -->
          <header class="head">
            <div class="head-text">
              <h1>Manage Staff</h1>
              <p>Good day, <b>{{ adminName }}</b>! Welcome to the RHU Management System.</p>
            </div>
            <div class="staff-pill">
              <div class="staff-av">{{ adminName.charAt(0).toUpperCase() }}</div>
              <span>Admin</span>
            </div>
          </header>

          <main class="body">

            <div *ngIf="successMsg" class="msg msg-ok">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
              <span>{{ successMsg }}</span>
            </div>
            <div *ngIf="errorMsg" class="msg msg-err">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
              <span>{{ errorMsg }}</span>
            </div>

            <div class="grid grid-2">

              <!-- ═════════ Add staff form ═════════ -->
              <div class="panel">
                <div class="panel-head">
                  <div class="panel-title">
                    <div class="mini-ico">
                      <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
                    </div>
                    <h3>Add New {{ form.role }} Account</h3>
                  </div>
                </div>

                <div class="msg msg-info">
                  <svg viewBox="0 0 24 24" class="i-sm"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>
                  <span>This creates a Firebase Auth account + staff profile in Firestore.</span>
                </div>

                <div>
                  <div class="fld">
                    <label>Full Name *</label>
                    <input type="text" [(ngModel)]="form.fullName" placeholder="e.g. Maria Santos" />
                  </div>
                  <div class="fld">
                    <label>Email Address *</label>
                    <input type="email" [(ngModel)]="form.email" placeholder="staff@health.gov.ph" />
                  </div>
                  <div class="fgrid">
                    <div class="fld">
                      <label>Username</label>
                      <input type="text" [(ngModel)]="form.username" placeholder="e.g. msantos" />
                    </div>
                    <div class="fld">
                      <label>Role</label>
                      <select [(ngModel)]="form.role">
                        <option value="Admin">Admin</option>
                        <option value="Doctor">Doctor</option>
                        <option value="Staff">Staff</option>
                      </select>
                    </div>
                  </div>
                  <div class="fld">
                    <label>Password *</label>
                    <div class="pw-wrap">
                      <input [type]="showPassword ? 'text' : 'password'" [(ngModel)]="form.password" placeholder="Min 6 characters" />
                      <button type="button" class="pw-eye" (click)="showPassword = !showPassword" aria-label="Toggle password visibility">
                        <svg *ngIf="!showPassword" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
                        <svg *ngIf="showPassword" viewBox="0 0 24 24"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>
                      </button>
                    </div>
                  </div>
                  <div class="fld">
                    <label>Confirm Password *</label>
                    <div class="pw-wrap">
                      <input [type]="showConfirmPassword ? 'text' : 'password'" [(ngModel)]="form.confirmPassword" placeholder="Repeat password" />
                      <button type="button" class="pw-eye" (click)="showConfirmPassword = !showConfirmPassword" aria-label="Toggle password visibility">
                        <svg *ngIf="!showConfirmPassword" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
                        <svg *ngIf="showConfirmPassword" viewBox="0 0 24 24"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>
                      </button>
                    </div>
                  </div>
                </div>

                <button type="button" class="btn-emerald btn-block" (click)="addStaff()" [disabled]="saving">
                  <span *ngIf="saving" class="spin" style="border-top-color:#fff;border-color:rgba(255,255,255,.35)"></span>
                  <svg *ngIf="!saving" viewBox="0 0 24 24" class="i-sm" style="stroke-width:2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  <span>{{ saving ? 'Creating...' : 'Create ' + form.role + ' Account' }}</span>
                </button>
              </div>

              <!-- ═════════ Staff overview + list ═════════ -->
              <div class="left">
                <div class="sec-head">
                  <div>
                    <h2>Staff Overview</h2>
                    <p>Accounts that can sign in to the RHU Management System</p>
                  </div>
                </div>

                <div class="kpis">
                  <div class="kpi kpi-feature">
                    <div class="kpi-top">
                      <div class="kpi-ico kpi-ico-white">
                        <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                      </div>
                      <span class="kpi-num">{{ staffList.length }}</span>
                    </div>
                    <div class="kpi-bot"><p class="kpi-t">Total Accounts</p><p class="kpi-s">All staff profiles</p></div>
                  </div>
                  <div class="kpi">
                    <div class="kpi-top">
                      <div class="kpi-ico">
                        <svg viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>
                      </div>
                      <span class="kpi-num">{{ countRole('Admin') }}</span>
                    </div>
                    <div class="kpi-bot"><p class="kpi-t">Admins</p><p class="kpi-s">Manage accounts</p></div>
                  </div>
                  <div class="kpi">
                    <div class="kpi-top">
                      <div class="kpi-ico">
                        <svg viewBox="0 0 24 24"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>
                      </div>
                      <span class="kpi-num">{{ countRole('Doctor') }}</span>
                    </div>
                    <div class="kpi-bot"><p class="kpi-t">Doctors</p><p class="kpi-s">Finalize records</p></div>
                  </div>
                  <div class="kpi">
                    <div class="kpi-top">
                      <div class="kpi-ico">
                        <svg viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                      </div>
                      <span class="kpi-num">{{ countRole('Staff') }}</span>
                    </div>
                    <div class="kpi-bot"><p class="kpi-t">Staff</p><p class="kpi-s">Patients &amp; schedule</p></div>
                  </div>
                </div>

                <div class="panel">
                  <div class="panel-head">
                    <div class="panel-title">
                      <div class="mini-ico">
                        <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                      </div>
                      <h3>Current Staff Members</h3>
                    </div>
                    <span class="soft-badge">{{ staffList.length }} {{ staffList.length === 1 ? 'Member' : 'Members' }}</span>
                  </div>

                  <div *ngIf="loading" class="loading-row"><span class="spin"></span>Loading staff...</div>
                  <div *ngIf="!loading && staffList.length === 0" class="empty-line">
                    No staff profiles in Firestore yet. Staff are created via Firebase Authentication.
                  </div>

                  <div class="list">
                    <div *ngFor="let s of staffList" class="s-row">
                      <div class="s-main">
                        <div class="s-av">{{ initials(s.fullName) }}</div>
                        <div style="min-width:0">
                          <div class="s-name">{{ s.fullName }}</div>
                          <div class="s-sub">
                            <span>{{ s.email }}</span>
                            <span class="rb" [ngClass]="getRoleClass(s.role)">{{ s.role }}</span>
                          </div>
                        </div>
                      </div>
                      <div class="s-act">
                        <select [(ngModel)]="s.role" (change)="updateRole(s)" class="row-sel" aria-label="Change role">
                          <option value="Admin">Admin</option>
                          <option value="Doctor">Doctor</option>
                          <option value="Staff">Staff</option>
                        </select>
                        <button type="button" class="btn-key" (click)="resetPassword(s)" title="Send password reset email" aria-label="Send password reset email">
                          <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></svg>
                        </button>
                        <button type="button" class="btn-del" (click)="deleteStaff(s)" title="Delete staff profile" aria-label="Delete staff profile">
                          <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div class="note-box">
                    <b>Passwords are never stored or shown.</b> Firebase keeps them encrypted, so even the admin cannot read them.
                    If someone forgets theirs, press the envelope button to email them a password reset link.
                  </div>
                </div>
              </div>

            </div>
          </main>

          <footer class="foot">
            <div class="foot-l">
              <span class="dot"></span>
              <b>Firebase Connected</b>
              <span class="mut">— Firestore database active</span>
            </div>
            <span class="mut b">Angular Framework</span>
          </footer>
        </div>
      </div>
    </div>
  `,
  styles: [SHELL_STYLES]
})
export class ManageStaffComponent implements OnInit {
  private db = inject(FirestoreService);
  private authService = inject(AuthService);

  adminName = this.authService.getStaffName();
  loading = true;
  saving = false;
  showPassword = false;
  showConfirmPassword = false;
  successMsg = '';
  errorMsg = '';
  staffList: StaffUser[] = [];

  form: any = { fullName: '', email: '', username: '', role: 'Staff', password: '', confirmPassword: '' };

  async ngOnInit() {
    this.adminName = this.authService.getStaffName();
    await this.loadStaff();
  }

  async loadStaff() {
    this.loading = true;
    try { this.staffList = await this.db.getAllStaff(); } catch { }
    this.loading = false;
  }

  async addStaff() {
    if (!this.form.fullName || !this.form.email || !this.form.password) {
      this.errorMsg = 'Full name, email, and password are required.'; return;
    }
    if (this.form.password !== this.form.confirmPassword) {
      this.errorMsg = 'Passwords do not match.'; return;
    }
    if (this.form.password.length < 6) {
      this.errorMsg = 'Password must be at least 6 characters.'; return;
    }
    this.saving = true;
    this.clearAlerts();
    try {
      await this.authService.createStaffAccount(this.form.email, this.form.password, {
        fullName: this.form.fullName,
        username: this.form.username,
        role: this.form.role
      });
      this.successMsg = `${this.form.role} account created for ${this.form.fullName}!`;
      this.form = { fullName: '', email: '', username: '', role: 'Staff', password: '', confirmPassword: '' };
      await this.loadStaff();
    } catch (e: any) {
      this.errorMsg = e.code === 'auth/email-already-in-use'
        ? 'This email is already registered.'
        : 'Failed to create account. ' + (e.message || '');
    }
    this.saving = false;
  }

  async resetPassword(s: StaffUser) {
    if (!s.email) { this.errorMsg = 'This account has no email.'; return; }
    if (!confirm(`Send a password reset email to ${s.email}?`)) return;
    this.clearAlerts();
    try {
      await this.authService.sendResetEmail(s.email);
      this.successMsg = `Password reset email sent to ${s.email}.`;
    } catch (e: any) {
      this.errorMsg = e.code === 'auth/network-request-failed'
        ? 'No internet connection. Connect to send the reset email.'
        : 'Could not send reset email. ' + (e.message || '');
    }
  }

  async updateRole(s: StaffUser) {
    if (!s.id) return;
    try {
      await this.db.updateStaff(s.id, { role: s.role });
      this.successMsg = `Role updated for ${s.fullName}.`;
    } catch { this.errorMsg = 'Failed to update role.'; }
  }

  async deleteStaff(s: StaffUser) {
    if (!s.id || !confirm(`Delete staff profile for ${s.fullName}?\n\nNote: This removes the Firestore profile. To also delete their login, go to Firebase Console → Authentication.`)) return;
    try {
      await this.db.deleteStaff(s.id);
      this.successMsg = 'Staff profile deleted.';
      await this.loadStaff();
    } catch { this.errorMsg = 'Failed to delete staff.'; }
  }

  countRole(role: string): number {
    return this.staffList.filter(s => s.role === role).length;
  }

  initials(name: string): string {
    return (name || '?').split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  getRoleClass(role: string) {
    return {
      'rb-admin': role === 'Admin',
      'rb-doctor': role === 'Doctor',
      'rb-nurse': role === 'Nurse',
      'rb-staff': role === 'Staff'
    };
  }

  clearAlerts() { this.successMsg = ''; this.errorMsg = ''; }
}
