import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SidebarComponent } from '../shared/sidebar.component';
import { FirestoreService } from '../../services/firestore.service';
import { AuthService } from '../../services/auth.service';
import { Patient, Appointment } from '../../models/models';

interface CalCell { day: number; kind: 'prev' | 'cur' | 'next'; }

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, SidebarComponent],
  template: `
    <div class="dash-page">
      <div class="shell">

        <app-sidebar></app-sidebar>

        <div class="workspace">

          <!-- Header -->
          <header class="head">
            <div class="head-text">
              <h1>Dashboard</h1>
              <p>Good day, <b>{{ staffName }}</b>! Welcome to the RHU Management System.</p>
            </div>
            <div class="staff-pill">
              <div class="staff-av">{{ staffName.charAt(0).toUpperCase() }}</div>
              <span>{{ staffRole }}</span>
            </div>
          </header>

          <main class="grid">

            <!-- ═════════ LEFT: summary, quick actions, recent patients ═════════ -->
            <div class="left">

              <div class="sec-head">
                <div>
                  <h2>Summary Data</h2>
                  <p>Real-time patient records &amp; clinic activity overview</p>
                </div>
                <a routerLink="/patients" class="btn-emerald">
                  <svg viewBox="0 0 24 24" class="i-sm" style="stroke-width:2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  <span>Register Patient</span>
                </a>
              </div>

              <div *ngIf="loading" class="loading-row"><span class="spin"></span>Loading dashboard...</div>

              <!-- KPI cards -->
              <div *ngIf="!loading" class="kpis">
                <div class="kpi kpi-feature">
                  <div class="kpi-top">
                    <div class="kpi-ico kpi-ico-white">
                      <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    </div>
                    <span class="kpi-num">{{ stats.totalPatients }}</span>
                  </div>
                  <div class="kpi-bot">
                    <p class="kpi-t">Total Patients</p>
                    <p class="kpi-s">All registered records</p>
                  </div>
                </div>

                <div class="kpi">
                  <div class="kpi-top">
                    <div class="kpi-ico">
                      <svg viewBox="0 0 24 24"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>
                    </div>
                    <span class="kpi-num">{{ stats.todayVisits }}</span>
                  </div>
                  <div class="kpi-bot">
                    <p class="kpi-t">Today's Checkups</p>
                    <p class="kpi-s">Completed today</p>
                  </div>
                </div>

                <div class="kpi">
                  <div class="kpi-top">
                    <div class="kpi-ico">
                      <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    </div>
                    <span class="kpi-num">{{ stats.todayAppointments }}</span>
                  </div>
                  <div class="kpi-bot">
                    <p class="kpi-t">Today's Appointments</p>
                    <p class="kpi-s">Scheduled for today</p>
                  </div>
                </div>

                <div class="kpi">
                  <div class="kpi-top">
                    <div class="kpi-ico">
                      <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
                    </div>
                    <span class="kpi-num">{{ stats.monthNewPatients }}</span>
                  </div>
                  <div class="kpi-bot">
                    <p class="kpi-t">New This Month</p>
                    <p class="kpi-s">Registered this month</p>
                  </div>
                </div>
              </div>

              <!-- Quick actions -->
              <div class="quick">
                <span class="quick-t">Quick Actions:</span>
                <a routerLink="/search" class="qbtn">
                  <svg viewBox="0 0 24 24" class="i-sm"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  <span>Search Patient</span>
                </a>
                <a routerLink="/calendar" class="qbtn">
                  <svg viewBox="0 0 24 24" class="i-sm"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  <span>Add Appointment</span>
                </a>
                <a routerLink="/print" class="qbtn">
                  <svg viewBox="0 0 24 24" class="i-sm"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                  <span>Print Records</span>
                </a>
                <a routerLink="/records" class="qbtn">
                  <svg viewBox="0 0 24 24" class="i-sm"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 14l2 2 4-4"/></svg>
                  <span>Record Update</span>
                </a>
              </div>

              <!-- Recent patients -->
              <div class="panel">
                <div class="panel-head">
                  <div class="panel-title">
                    <div class="mini-ico">
                      <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                    </div>
                    <h3>Recent Patients</h3>
                  </div>
                  <span class="soft-badge">Showing {{ recentPatients.length }} Latest {{ recentPatients.length === 1 ? 'Record' : 'Records' }}</span>
                </div>

                <div *ngIf="recentPatients.length === 0" class="empty-line">No patients registered yet.</div>

                <div *ngIf="recentPatients.length > 0" class="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Patient ID</th><th>Name</th><th>Age</th><th>Gender</th></tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let p of recentPatients">
                        <td><span class="pid">{{ p.patientId }}</span></td>
                        <td class="nm">{{ p.lastName }}, {{ p.firstName }}</td>
                        <td>{{ p.age }}</td>
                        <td class="mut">{{ p.gender }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div *ngIf="remainingPatients > 0" class="more-bar">
                  <div class="more-l">
                    <span class="dot"></span>
                    <span>and <strong>{{ remainingPatients }}</strong> more recent patient{{ remainingPatients === 1 ? '' : 's' }}</span>
                  </div>
                  <a routerLink="/patients" class="more-link">
                    <span>View full registry</span>
                    <svg viewBox="0 0 24 24" class="i-sm" style="stroke-width:2.4"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                  </a>
                </div>
              </div>
            </div>

            <!-- ═════════ RIGHT: calendar + appointments ═════════ -->
            <aside class="right">

              <section class="d-card">
                <div class="d-cal-head">
                  <div>
                    <h3>Calendar</h3>
                    <p class="d-cal-date">
                      <span *ngIf="isToday" class="today-tag">Today</span><span *ngIf="isToday"> · </span>{{ selectedLabel }}
                    </p>
                  </div>
                  <span class="soft-badge">{{ monthLabel }}</span>
                </div>

                <div class="d-cal-week">
                  <span *ngFor="let w of weekdays">{{ w }}</span>
                </div>
                <div class="d-cal-grid">
                  <ng-container *ngFor="let c of cells">
                    <button *ngIf="c.kind === 'cur'" type="button" class="d-cal-day"
                      [class.sel]="c.day === selectedDay" (click)="selectDay(c.day)">{{ c.day }}</button>
                    <span *ngIf="c.kind !== 'cur'" class="d-cal-off">{{ c.day }}</span>
                  </ng-container>
                </div>
              </section>

              <section class="d-card">
                <div class="panel-head">
                  <div class="panel-title">
                    <div class="mini-ico">
                      <svg viewBox="0 0 24 24"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><circle cx="16" cy="16" r="6"/><path d="M16 14v2.2l1.5 1.5"/></svg>
                    </div>
                    <h3>{{ isToday ? "Today's Appointments" : 'Appointments' }}</h3>
                  </div>
                  <span class="soft-badge sm">{{ appts.length }} Scheduled</span>
                </div>

                <div *ngIf="apptsLoading" class="loading-row"><span class="spin"></span>Loading...</div>

                <div *ngIf="!apptsLoading && appts.length === 0" class="empty-box">
                  <div class="empty-ico">
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
                  </div>
                  <p class="empty-t">{{ isToday ? 'No appointments scheduled for today' : 'No appointments scheduled for ' + shortDate }}</p>
                  <p class="empty-s">New bookings for {{ shortDate }} will appear here automatically</p>
                </div>

                <div *ngIf="!apptsLoading && appts.length > 0" class="appt-list">
                  <div *ngFor="let a of appts" class="appt">
                    <div class="appt-main">
                      <div class="appt-row">
                        <span class="appt-time">{{ formatTime(a.appointmentTime) }}</span>
                        <span class="appt-name">{{ a.patientName }}</span>
                      </div>
                      <p class="appt-sub">{{ a.purpose || '—' }}</p>
                    </div>
                    <span class="st" [ngClass]="statusClass(a.status)">{{ a.status }}</span>
                  </div>
                </div>

                <a routerLink="/calendar" class="add-appt">
                  <svg viewBox="0 0 24 24" class="i-sm" style="stroke-width:2.6"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  <span>Add Appointment</span>
                </a>
              </section>
            </aside>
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
  styles: [`
    :host {
      --emerald: #109C51; --emerald-dark: #0D8544; --mint-soft: #E8F8F0; --mint-surface: #F4FAF7;
      --border: #E2F1E9; --ink: #1A2B22; --muted: #5C7266;
      display: block; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: var(--ink);
    }
    svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
    svg.i-sm { width: 14px; height: 14px; }
    h1, h2, h3, .kpi-num, .kpi-t, .qbtn, .btn-emerald, .quick-t, .add-appt, .soft-badge, .d-cal-head h3, .appt-time { font-family: 'Plus Jakarta Sans', sans-serif; }
    h1, h2, h3, p { margin: 0; }

    .dash-page { padding: 12px; min-height: 100vh; background: linear-gradient(135deg, #D5F5E3 0%, #E8F8F0 50%, #C8F0DA 100%); }
    @media (min-width: 640px) { .dash-page { padding: 20px; } }
    @media (min-width: 1024px) { .dash-page { padding: 24px; } }
    .shell { max-width: 1600px; margin: 0 auto; background: #fff; border-radius: 28px; box-shadow: 0 20px 50px rgba(16,156,81,.10); border: 1px solid rgba(255,255,255,.8); display: flex; min-height: calc(100vh - 48px); overflow: hidden; }
    .workspace { flex: 1; min-width: 0; display: flex; flex-direction: column; }

    /* Header */
    .head { padding: 16px 24px; border-bottom: 1px solid #f1f5f9; background: #fff; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
    .head-text { min-width: 0; }
    .head h1 { font-weight: 800; font-size: 24px; letter-spacing: -0.3px; }
    .head p { margin-top: 2px; font-size: 14px; font-weight: 500; color: var(--muted); }
    .head p b { color: var(--ink); font-weight: 600; }
    .staff-pill { display: flex; align-items: center; gap: 8px; padding: 6px 12px 6px 8px; border-radius: 999px; background: var(--mint-soft); border: 1px solid var(--border); flex-shrink: 0; }
    .staff-pill span { font-size: 12px; font-weight: 700; }
    .staff-av { width: 28px; height: 28px; border-radius: 50%; background: var(--emerald); color: #fff; font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 700; font-size: 12px; display: flex; align-items: center; justify-content: center; }

    /* Layout grid */
    .grid { flex: 1; padding: 24px; display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: 24px; align-items: start; }
    .left { min-width: 0; background: var(--mint-surface); border: 1px solid var(--border); border-radius: 24px; padding: 24px; display: flex; flex-direction: column; gap: 20px; }
    .right { min-width: 0; display: flex; flex-direction: column; gap: 20px; }

    .sec-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
    .sec-head h2 { font-weight: 700; font-size: 18px; }
    .sec-head p { font-size: 12px; color: var(--muted); }
    .btn-emerald { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 12px; background: var(--emerald); color: #fff; text-decoration: none; font-weight: 700; font-size: 13.5px; box-shadow: 0 1px 2px rgba(0,0,0,.08); transition: background .2s; }
    .btn-emerald:hover { background: var(--emerald-dark); }

    /* KPI */
    .kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
    .kpi { border-radius: 16px; padding: 16px; background: #fff; border: 1px solid var(--border); display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
    .kpi-feature { background: linear-gradient(135deg, var(--emerald), var(--emerald-dark)); color: #fff; border-color: transparent; box-shadow: 0 1px 2px rgba(0,0,0,.1); }
    .kpi-top { display: flex; align-items: center; gap: 12px; }
    .kpi-ico { width: 36px; height: 36px; border-radius: 50%; background: var(--mint-soft); color: var(--emerald); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .kpi-ico-white { background: #fff; }
    .kpi-num { font-weight: 800; font-size: 24px; line-height: 1; }
    .kpi-bot { margin-top: 14px; padding-top: 10px; border-top: 1px solid rgba(226,241,233,.8); }
    .kpi-feature .kpi-bot { border-top-color: rgba(255,255,255,.2); }
    .kpi-t { font-weight: 700; font-size: 12px; }
    .kpi-s { margin-top: 2px; font-size: 11px; font-weight: 500; color: var(--muted); }
    .kpi-feature .kpi-s { color: rgba(255,255,255,.85); }

    /* Quick actions */
    .quick { background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 16px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .quick-t { font-weight: 700; font-size: 12px; margin-right: 4px; }
    .qbtn { display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 12px; background: var(--mint-soft); color: var(--ink); text-decoration: none; font-weight: 600; font-size: 12px; transition: all .2s; }
    .qbtn:hover { background: var(--emerald); color: #fff; }

    /* Panels */
    .panel { background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 16px; }
    .d-card { background: #fff; border: 1px solid #f1f5f9; border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 16px; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
    .panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
    .panel-title { display: flex; align-items: center; gap: 10px; }
    .panel-title h3, .d-cal-head h3 { font-weight: 700; font-size: 16px; }
    .mini-ico { width: 32px; height: 32px; border-radius: 12px; background: var(--mint-soft); color: var(--emerald); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .soft-badge { font-size: 12px; font-weight: 700; color: var(--emerald); background: var(--mint-soft); padding: 4px 12px; border-radius: 999px; flex-shrink: 0; }
    .soft-badge.sm { font-size: 11px; padding: 4px 10px; }

    .table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 12px; }
    table { width: 100%; border-collapse: collapse; text-align: left; }
    thead tr { background: var(--mint-surface); border-bottom: 1px solid var(--border); }
    th { padding: 12px 16px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); }
    td { padding: 12px 16px; font-size: 14px; font-weight: 500; white-space: nowrap; border-top: 1px solid rgba(226,241,233,.7); }
    tbody tr:first-child td { border-top: none; }
    tbody tr:hover { background: rgba(244,250,247,.8); }
    td.nm { font-weight: 600; }
    td.mut, .mut { color: var(--muted); }
    .pid { display: inline-block; font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 8px; background: var(--mint-soft); color: var(--emerald); }
    .empty-line { padding: 12px 0; font-size: 13px; color: var(--muted); }

    .more-bar { padding: 12px 16px; border-radius: 12px; background: var(--mint-surface); border: 1px solid var(--border); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
    .more-l { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 500; color: var(--muted); }
    .more-l strong { color: var(--ink); font-weight: 700; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--emerald); flex-shrink: 0; display: inline-block; }
    .more-link { display: inline-flex; align-items: center; gap: 4px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 12px; font-weight: 700; color: var(--emerald); text-decoration: none; }
    .more-link:hover { color: var(--emerald-dark); }

    /* Calendar */
    .d-cal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
    .d-cal-date { margin-top: 2px; font-size: 12px; font-weight: 500; color: var(--muted); }
    .today-tag { color: var(--emerald); font-weight: 700; }
    .d-cal-week { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 700; color: var(--muted); margin-bottom: -6px; }
    .d-cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); row-gap: 6px; text-align: center; }
    .d-cal-day, .d-cal-off { width: 28px; height: 28px; margin: 0 auto; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; }
    .d-cal-day { border: none; background: transparent; font-family: inherit; font-weight: 600; color: var(--ink); cursor: pointer; transition: background .2s; }
    .d-cal-day:hover { background: var(--mint-soft); }
    .d-cal-day.sel, .d-cal-day.sel:hover { background: var(--emerald); color: #fff; font-weight: 700; box-shadow: 0 1px 2px rgba(0,0,0,.1); }
    .d-cal-off { font-weight: 600; color: rgba(92,114,102,.35); }

    /* Appointments */
    .empty-box { border-radius: 16px; background: var(--mint-surface); border: 1px dashed rgba(16,156,81,.35); padding: 24px 16px; text-align: center; }
    .empty-ico { width: 36px; height: 36px; margin: 0 auto 8px; border-radius: 50%; background: #fff; color: var(--emerald); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; }
    .empty-t { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 700; }
    .empty-s { margin-top: 4px; font-size: 12px; color: var(--muted); line-height: 1.5; }
    .appt-list { display: flex; flex-direction: column; gap: 10px; }
    .appt { padding: 12px; border-radius: 16px; background: var(--mint-surface); border: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .appt-main { min-width: 0; }
    .appt-row { display: flex; align-items: center; gap: 8px; }
    .appt-time { padding: 2px 8px; border-radius: 6px; background: var(--mint-soft); color: var(--emerald); font-size: 11px; font-weight: 700; flex-shrink: 0; }
    .appt-name { font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .appt-sub { margin-top: 4px; font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .st { font-size: 10.5px; font-weight: 700; padding: 3px 9px; border-radius: 999px; flex-shrink: 0; }
    .st-scheduled { background: var(--mint-soft); color: var(--emerald); }
    .st-completed { background: #d5f5e3; color: #1e8449; }
    .st-cancelled { background: #fadbd8; color: #c0392b; }
    .st-noshow { background: #fef9e7; color: #b7950b; }
    .add-appt { width: 100%; padding: 10px 16px; border-radius: 12px; background: var(--mint-soft); color: var(--emerald); text-decoration: none; font-weight: 700; font-size: 12px; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all .2s; }
    .add-appt:hover { background: var(--emerald); color: #fff; }

    .loading-row { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 24px; font-size: 13px; color: var(--muted); }
    .spin { width: 16px; height: 16px; border: 2px solid var(--border); border-top-color: var(--emerald); border-radius: 50%; animation: spin .7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Footer */
    .foot { padding: 12px 24px; border-top: 1px solid #f1f5f9; background: rgba(244,250,247,.6); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
    .foot-l { display: flex; align-items: center; gap: 8px; font-weight: 500; }
    .foot-l b { color: var(--emerald); font-weight: 700; }
    .foot .b { font-weight: 600; }

    /* Responsive */
    @media (max-width: 1279px) { .kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 1023px) { .grid { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 767px) {
      .shell { flex-direction: column; border-radius: 22px; }
      .grid { padding: 16px; }
      .left { padding: 16px; }
      .head { padding: 14px 16px; }
      .head h1 { font-size: 20px; }
    }
    @media (max-width: 479px) { .kpis { grid-template-columns: minmax(0, 1fr); } }
  `]
})
export class DashboardComponent implements OnInit {
  private db = inject(FirestoreService);
  private auth = inject(AuthService);

  loading = true;
  staffName = '';
  staffRole = '';
  stats = { totalPatients: 0, todayVisits: 0, todayAppointments: 0, monthNewPatients: 0 };
  recentPatients: Patient[] = [];

  // Calendar (current month)
  private todayDate = new Date();
  private year = this.todayDate.getFullYear();
  private month = this.todayDate.getMonth();
  selectedDay = this.todayDate.getDate();
  weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  cells: CalCell[] = [];
  monthLabel = new Date(this.year, this.month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Appointments for the selected day
  appts: Appointment[] = [];
  apptsLoading = false;
  private apptReq = 0;

  get isToday(): boolean {
    return this.selectedDay === this.todayDate.getDate();
  }

  get selectedLabel(): string {
    return new Date(this.year, this.month, this.selectedDay)
      .toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  get shortDate(): string {
    return new Date(this.year, this.month, this.selectedDay)
      .toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  get remainingPatients(): number {
    return Math.max(0, this.stats.totalPatients - this.recentPatients.length);
  }

  async ngOnInit() {
    this.staffName = this.auth.getStaffName();
    this.staffRole = this.auth.getStaffRole();
    this.buildCalendar();
    this.loadAppointments();

    try {
      const [total, visits, appts, monthNew, recent] = await Promise.all([
        this.db.getTotalPatients(),
        this.db.getTodayVisits(),
        this.db.getTodayAppointments(),
        this.db.getMonthNewPatients(),
        this.db.getRecentPatients(5)
      ]);
      this.stats = { totalPatients: total, todayVisits: visits, todayAppointments: appts, monthNewPatients: monthNew };
      this.recentPatients = recent;
    } catch (e) { console.error(e); }
    this.loading = false;
  }

  selectDay(day: number) {
    this.selectedDay = day;
    this.loadAppointments();
  }

  private buildCalendar() {
    const first = new Date(this.year, this.month, 1).getDay();
    const daysInMonth = new Date(this.year, this.month + 1, 0).getDate();
    const prevDays = new Date(this.year, this.month, 0).getDate();
    const cells: CalCell[] = [];
    for (let i = 0; i < first; i++) cells.push({ day: prevDays - first + 1 + i, kind: 'prev' });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, kind: 'cur' });
    const trailing = (7 - (cells.length % 7)) % 7;
    for (let d = 1; d <= trailing; d++) cells.push({ day: d, kind: 'next' });
    this.cells = cells;
  }

  private dateKey(day: number): string {
    const mm = String(this.month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${this.year}-${mm}-${dd}`;
  }

  private async loadAppointments() {
    const req = ++this.apptReq;
    this.apptsLoading = true;
    try {
      const list = await this.db.getAppointmentsByDate(this.dateKey(this.selectedDay));
      if (req !== this.apptReq) return;
      this.appts = list.sort((a, b) => (a.appointmentTime || '').localeCompare(b.appointmentTime || ''));
    } catch (e) {
      console.error(e);
      if (req === this.apptReq) this.appts = [];
    } finally {
      if (req === this.apptReq) this.apptsLoading = false;
    }
  }

  statusClass(status: string) {
    return {
      'st-scheduled': status === 'Scheduled',
      'st-completed': status === 'Completed',
      'st-cancelled': status === 'Cancelled',
      'st-noshow': status === 'No Show'
    };
  }

  formatTime(time?: string): string {
    if (!time) return '—';
    const [hourStr, minute] = time.split(':');
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  }
}
