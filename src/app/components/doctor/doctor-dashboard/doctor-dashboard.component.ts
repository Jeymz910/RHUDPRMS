import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../shared/sidebar.component';
import { SHELL_STYLES } from '../../shared/shell.styles';
import { AuthService } from '../../../services/auth.service';
import { FirestoreService } from '../../../services/firestore.service';
import { Patient, MedicalRecord } from '../../../models/models';

@Component({
  selector: 'app-doctor-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  template: `
    <div class="dash-page">
      <div class="shell">

        <app-sidebar [activeTab]="activeTab" (tabSelect)="goTab($event)"></app-sidebar>

        <div class="workspace">

          <!-- Header -->
          <header class="head">
            <div class="head-text">
              <h1>{{ pageTitle }}</h1>
              <p *ngIf="activeTab === 'dashboard'">Good day, <b>Dr. {{ doctorName }}</b>! Welcome to the RHU Management System.</p>
              <p *ngIf="activeTab === 'patients'">Browse patients and open their medical records</p>
              <p *ngIf="activeTab === 'appointments'">All scheduled consultations</p>
              <p *ngIf="activeTab === 'records'">Review vitals, finalize drafts and add clinical notes</p>
            </div>
            <div class="staff-pill">
              <div class="staff-av">{{ doctorName.charAt(0).toUpperCase() }}</div>
              <span>Doctor</span>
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

            <!-- ═════════════ DASHBOARD TAB ═════════════ -->
            <div *ngIf="activeTab === 'dashboard'" class="grid grid-main">

              <div class="left">
                <div class="sec-head">
                  <div>
                    <h2>Summary Data</h2>
                    <p>Real-time patient records &amp; clinic activity overview</p>
                  </div>
                </div>

                <div class="pend" *ngIf="pendingRecords.length > 0">
                  <div class="pend-head">
                    <span class="pend-dot"></span>
                    <b>{{ pendingRecords.length }} record{{ pendingRecords.length === 1 ? '' : 's' }} pending finalization</b>
                    <span class="pend-sub">Review and finalize to complete them</span>
                  </div>
                  <div class="pend-row" *ngFor="let r of pendingRecords | slice:0:5">
                    <div>
                      <b>{{ r.pName }}</b>
                      <span class="pend-meta">{{ r.patientId }} · {{ formatDate(r.visitDate) }}</span>
                    </div>
                    <button type="button" class="btn-soft" (click)="reviewPending(r)">Review</button>
                  </div>
                  <div class="pend-more" *ngIf="pendingRecords.length > 5">+ {{ pendingRecords.length - 5 }} more</div>
                </div>
                <div class="pend pend-ok" *ngIf="pendingRecords.length === 0">
                  <span class="pend-dot ok"></span><b>All caught up</b>
                  <span class="pend-sub">No records waiting to be finalized</span>
                </div>

                <div class="kpis k3">
                  <div class="kpi kpi-feature">
                    <div class="kpi-top">
                      <div class="kpi-ico kpi-ico-white">
                        <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                      </div>
                      <span class="kpi-num">{{ totalPatients }}</span>
                    </div>
                    <div class="kpi-bot"><p class="kpi-t">Total Patients</p><p class="kpi-s">All registered records</p></div>
                  </div>
                  <div class="kpi">
                    <div class="kpi-top">
                      <div class="kpi-ico">
                        <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      </div>
                      <span class="kpi-num">{{ todayAppointments.length }}</span>
                    </div>
                    <div class="kpi-bot"><p class="kpi-t">Today's Appointments</p><p class="kpi-s">Scheduled for today</p></div>
                  </div>
                  <div class="kpi">
                    <div class="kpi-top">
                      <div class="kpi-ico">
                        <svg viewBox="0 0 24 24"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 14l2 2 4-4"/></svg>
                      </div>
                      <span class="kpi-num">{{ totalRecords }}</span>
                    </div>
                    <div class="kpi-bot"><p class="kpi-t">Medical Records</p><p class="kpi-s">All visits on file</p></div>
                  </div>
                </div>

                <div class="quick">
                  <span class="quick-t">Quick Actions:</span>
                  <button type="button" class="qbtn" (click)="goTab('patients')">
                    <svg viewBox="0 0 24 24" class="i-sm"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                    <span>Patients</span>
                  </button>
                  <button type="button" class="qbtn" (click)="goTab('appointments')">
                    <svg viewBox="0 0 24 24" class="i-sm"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    <span>Appointments</span>
                  </button>
                  <button type="button" class="qbtn" (click)="goTab('records')">
                    <svg viewBox="0 0 24 24" class="i-sm"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 14l2 2 4-4"/></svg>
                    <span>Records &amp; Notes</span>
                  </button>
                </div>
              </div>

              <div class="col">
                <div class="date-card">
                  <div class="mini-ico">
                    <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  </div>
                  <div>
                    <p>Today</p>
                    <h3>{{ today }}</h3>
                  </div>
                </div>

                <section class="panel">
                  <div class="panel-head">
                    <div class="panel-title">
                      <div class="mini-ico">
                        <svg viewBox="0 0 24 24"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><circle cx="16" cy="16" r="6"/><path d="M16 14v2.2l1.5 1.5"/></svg>
                      </div>
                      <h3>Today's Appointments</h3>
                    </div>
                    <span class="soft-badge sm">{{ todayAppointments.length }} {{ todayAppointments.length === 1 ? 'Appointment' : 'Appointments' }}</span>
                  </div>

                  <div *ngIf="todayAppointments.length === 0" class="empty-box">
                    <div class="empty-ico">
                      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
                    </div>
                    <p class="empty-t">No appointments scheduled for today</p>
                    <p class="empty-s">New bookings will appear here automatically</p>
                  </div>

                  <div *ngIf="todayAppointments.length > 0" class="appt-list">
                    <div *ngFor="let a of todayAppointments" class="appt">
                      <div class="appt-row">
                        <span class="appt-time">{{ formatTime(a.appointmentTime) }}</span>
                        <span class="appt-name">{{ a.patientName }}</span>
                        <span class="st st-scheduled" *ngIf="a.purpose">{{ a.purpose }}</span>
                      </div>
                      <p *ngIf="a.notes" class="appt-sub">{{ a.notes }}</p>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <!-- ═════════════ PATIENTS TAB ═════════════ -->
            <section *ngIf="activeTab === 'patients'" class="panel">
              <div class="panel-head">
                <div class="panel-title">
                  <div class="mini-ico">
                    <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  </div>
                  <h3>Patient List</h3>
                </div>
                <span class="soft-badge">{{ filteredPatients.length }} {{ filteredPatients.length === 1 ? 'Patient' : 'Patients' }}</span>
              </div>

              <div class="search-row">
                <input type="text" class="search-in" [(ngModel)]="searchTerm" placeholder="Search name or patient ID..." (input)="filterPatients()" />
                <button type="button" class="btn-line" (click)="loadPatients()">
                  <svg viewBox="0 0 24 24" class="i-sm"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                  <span>Refresh</span>
                </button>
              </div>

              <div *ngIf="loadingPatients" class="loading-row"><span class="spin"></span>Loading...</div>
              <div *ngIf="!loadingPatients && filteredPatients.length === 0" class="empty-line" style="text-align:center;padding:24px">No patients found.</div>

              <div *ngIf="!loadingPatients && filteredPatients.length > 0" class="table-wrap">
                <table>
                  <thead>
                    <tr><th>Patient ID</th><th>Name</th><th>Age</th><th>Gender</th><th>Blood Type</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let p of filteredPatients">
                      <td><span class="pid">{{ p.patientId }}</span></td>
                      <td class="nm">{{ p.lastName }}, {{ p.firstName }} <span class="mut" style="font-weight:500">{{ p.middleName }}</span></td>
                      <td>{{ p.age }}</td>
                      <td class="mut">{{ p.gender }}</td>
                      <td><span class="blood" *ngIf="p.bloodType">{{ p.bloodType }}</span></td>
                      <td>
                        <button type="button" class="btn-soft" (click)="viewPatientRecords(p)">
                          <svg viewBox="0 0 24 24" class="i-sm"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>
                          <span>View Records</span>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <!-- ═════════════ APPOINTMENTS TAB ═════════════ -->
            <section *ngIf="activeTab === 'appointments'" class="panel">
              <div class="panel-head">
                <div class="panel-title">
                  <div class="mini-ico">
                    <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  </div>
                  <h3>All Appointments</h3>
                </div>
                <span class="soft-badge">{{ allAppointments.length }} Total</span>
              </div>

              <div *ngIf="loadingAppointments" class="loading-row"><span class="spin"></span>Loading...</div>
              <div *ngIf="!loadingAppointments && allAppointments.length === 0" class="empty-line" style="text-align:center;padding:24px">No appointments found.</div>

              <div *ngIf="!loadingAppointments && allAppointments.length > 0" class="table-wrap">
                <table>
                  <thead>
                    <tr><th>Patient</th><th>Date</th><th>Time</th><th>Purpose</th><th>Status</th><th>Notes</th></tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let a of allAppointments">
                      <td class="nm">{{ a.patientName }}</td>
                      <td style="white-space:nowrap">{{ a.appointmentDate }}</td>
                      <td style="white-space:nowrap">{{ formatTime(a.appointmentTime) }}</td>
                      <td>{{ a.purpose }}</td>
                      <td><span class="st" [ngClass]="statusClass(a.status)">{{ a.status }}</span></td>
                      <td class="mut">{{ a.notes || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <!-- ═════════════ RECORDS & NOTES TAB ═════════════ -->
            <ng-container *ngIf="activeTab === 'records'">

              <!-- Find patient -->
              <section *ngIf="!selectedPatient" class="panel">
                <div class="panel-head">
                  <div class="panel-title">
                    <div class="mini-ico">
                      <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    </div>
                    <h3>Find Patient</h3>
                  </div>
                </div>
                <div class="search-row">
                  <input type="text" class="search-in" [(ngModel)]="searchPid" placeholder="Enter Patient ID (e.g. PAT-2024-0001)" (keyup.enter)="loadPatientById()" />
                  <button type="button" class="btn-emerald" (click)="loadPatientById()" [disabled]="loadingRecord">
                    <span *ngIf="loadingRecord" class="spin" style="border-top-color:#fff;border-color:rgba(255,255,255,.35)"></span>
                    <svg *ngIf="!loadingRecord" viewBox="0 0 24 24" class="i-sm"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <span>{{ loadingRecord ? 'Loading...' : 'Load Patient' }}</span>
                  </button>
                </div>
                <div class="note-box">Or go to the <b>Patients</b> tab, find the patient, and click "View Records".</div>
              </section>

              <ng-container *ngIf="selectedPatient">

                <!-- Patient banner -->
                <div class="p-banner">
                  <div>
                    <h3>{{ selectedPatient.lastName }}, {{ selectedPatient.firstName }}</h3>
                    <p>
                      {{ selectedPatient.patientId }} &nbsp;|&nbsp; Age: {{ selectedPatient.age }} &nbsp;|&nbsp;
                      {{ selectedPatient.gender }} &nbsp;|&nbsp; Blood: {{ selectedPatient.bloodType }}
                    </p>
                  </div>
                  <button type="button" class="btn-white" (click)="selectedPatient = null; patientRecords = []">
                    <svg viewBox="0 0 24 24" class="i-sm"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    <span>Close</span>
                  </button>
                </div>

                <!-- Pending drafts -->
                <section class="panel">
                  <div class="panel-head">
                    <div class="panel-title">
                      <div class="mini-ico">
                        <svg viewBox="0 0 24 24"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>
                      </div>
                      <h3>Draft Records — Awaiting Finalization</h3>
                    </div>
                    <span class="soft-badge sm">{{ draftRecords.length }} Pending</span>
                  </div>

                  <div *ngIf="draftRecords.length === 0" class="empty-line">No pending drafts for this patient.</div>

                  <div class="list">
                    <div *ngFor="let r of draftRecords" class="rec draft">
                      <div class="rec-head">
                        <div>
                          <span class="rec-date">{{ formatDate(r.visitDate) }}</span>
                          <span class="rec-by">by {{ r.attendingStaff }}</span>
                          <span class="st st-draft" style="margin-left:8px">Draft</span>
                        </div>
                        <button type="button" class="btn-emerald" style="padding:8px 14px;font-size:12px" (click)="startFinalize(r)">
                          <svg viewBox="0 0 24 24" class="i-sm"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                          <span>Finalize</span>
                        </button>
                      </div>
                      <div class="vit-grid">
                        <div *ngIf="r.heightCm"><b>Height:</b> {{ r.heightCm }} cm</div>
                        <div *ngIf="r.weightKg"><b>Weight:</b> {{ r.weightKg }} kg</div>
                        <div *ngIf="r.bmi"><b>BMI:</b> {{ r.bmi }}</div>
                        <div *ngIf="r.bloodPressure"><b>BP:</b> {{ r.bloodPressure }}</div>
                        <div *ngIf="r.temperature"><b>Temp:</b> {{ r.temperature }}°C</div>
                        <div *ngIf="r.pulseRate"><b>Pulse:</b> {{ r.pulseRate }} bpm</div>
                      </div>
                      <div *ngIf="r.chiefComplaint" class="rec-line"><b>Complaint:</b> {{ r.chiefComplaint }}</div>
                    </div>
                  </div>
                </section>

                <!-- Finalize form -->
                <section *ngIf="finalizeTarget" class="finalize">
                  <div class="sec-title" style="font-size:15px;color:#1e8449">
                    <svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                    Finalize Record — {{ formatDate(finalizeTarget.visitDate) }}
                  </div>

                  <div class="vit-box">
                    <div class="sec-title">Vitals (entered by Staff)</div>
                    <div class="vit-grid">
                      <div *ngIf="finalizeTarget.heightCm"><b>Height:</b> {{ finalizeTarget.heightCm }} cm</div>
                      <div *ngIf="finalizeTarget.weightKg"><b>Weight:</b> {{ finalizeTarget.weightKg }} kg</div>
                      <div *ngIf="finalizeTarget.bmi"><b>BMI:</b> {{ finalizeTarget.bmi }}</div>
                      <div *ngIf="finalizeTarget.bloodPressure"><b>BP:</b> {{ finalizeTarget.bloodPressure }}</div>
                      <div *ngIf="finalizeTarget.temperature"><b>Temp:</b> {{ finalizeTarget.temperature }}°C</div>
                      <div *ngIf="finalizeTarget.pulseRate"><b>Pulse:</b> {{ finalizeTarget.pulseRate }} bpm</div>
                      <div *ngIf="finalizeTarget.chiefComplaint"><b>Complaint:</b> {{ finalizeTarget.chiefComplaint }}</div>
                    </div>
                  </div>

                  <div class="sec-title">Clinical Assessment</div>
                  <div class="fgrid">
                    <div class="fld" style="margin:0">
                      <label>Diagnosis</label>
                      <textarea [(ngModel)]="finalizeForm.diagnosis" rows="3"></textarea>
                    </div>
                    <div class="fld" style="margin:0">
                      <label>Prescription / Medication</label>
                      <textarea [(ngModel)]="finalizeForm.prescription" rows="3"></textarea>
                    </div>
                  </div>
                  <div class="fld" style="margin:0">
                    <label>Doctor's Notes</label>
                    <textarea [(ngModel)]="finalizeForm.doctorNotes" rows="3"></textarea>
                  </div>

                  <div class="btn-row">
                    <button type="button" class="btn-emerald" (click)="finalizeRecord()" [disabled]="saving">
                      <span *ngIf="saving" class="spin" style="border-top-color:#fff;border-color:rgba(255,255,255,.35)"></span>
                      <svg *ngIf="!saving" viewBox="0 0 24 24" class="i-sm"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                      <span>{{ saving ? 'Saving...' : 'Finalize Record' }}</span>
                    </button>
                    <button type="button" class="btn-line" (click)="finalizeTarget = null">Cancel</button>
                  </div>
                </section>

                <!-- Medical history -->
                <section class="panel">
                  <div class="panel-head">
                    <div class="panel-title">
                      <div class="mini-ico">
                        <svg viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                      </div>
                      <h3>Medical History</h3>
                    </div>
                    <span class="soft-badge sm">{{ patientRecords.length }} {{ patientRecords.length === 1 ? 'Record' : 'Records' }}</span>
                  </div>

                  <div *ngIf="patientRecords.length === 0" class="empty-line">No records yet for this patient.</div>

                  <div class="list">
                    <div *ngFor="let r of patientRecords" class="rec" [class.final]="r.status === 'finalized'" [class.draft]="r.status !== 'finalized'">
                      <div class="rec-head">
                        <div>
                          <span class="rec-date">{{ formatDate(r.visitDate) }}</span>
                          <span class="rec-by">by {{ r.attendingStaff }}</span>
                          <span *ngIf="r.status === 'finalized'" class="st st-final" style="margin-left:8px">Finalized</span>
                          <span *ngIf="r.status !== 'finalized'" class="st st-draft" style="margin-left:8px">Draft</span>
                        </div>
                      </div>
                      <div class="vit-grid">
                        <div *ngIf="r.heightCm"><b>Height:</b> {{ r.heightCm }} cm</div>
                        <div *ngIf="r.weightKg"><b>Weight:</b> {{ r.weightKg }} kg</div>
                        <div *ngIf="r.bloodPressure"><b>BP:</b> {{ r.bloodPressure }}</div>
                        <div *ngIf="r.temperature"><b>Temp:</b> {{ r.temperature }}°C</div>
                        <div *ngIf="r.pulseRate"><b>Pulse:</b> {{ r.pulseRate }} bpm</div>
                      </div>
                      <div *ngIf="r.chiefComplaint" class="rec-line"><b>Complaint:</b> {{ r.chiefComplaint }}</div>
                      <div *ngIf="r.diagnosis" class="rec-line"><b>Diagnosis:</b> {{ r.diagnosis }}</div>
                      <div *ngIf="r.prescription" class="rec-line"><b>Rx:</b> {{ r.prescription }}</div>
                      <div *ngIf="r.doctorNotes" class="rec-line"><b>Notes:</b> {{ r.doctorNotes }}</div>
                    </div>
                  </div>
                </section>
              </ng-container>
            </ng-container>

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
  styles: [SHELL_STYLES + `
  .pend{background:#fff8e1;border:1px solid #f3e1a0;border-radius:16px;padding:14px 16px;margin-bottom:14px}
  .pend-ok{background:#eaf7ef;border-color:#cfe9d9;display:flex;align-items:center;gap:10px}
  .pend-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;color:#8a6d00}
  .pend-ok b{color:#0d7a40}
  .pend-sub{font-size:12px;color:#8a7a3a}
  .pend-ok .pend-sub{color:#4c8a68}
  .pend-dot{width:10px;height:10px;border-radius:50%;background:#e0a800;animation:pp 1.6s infinite}
  .pend-dot.ok{background:#109c51;animation:none}
  @keyframes pp{50%{opacity:.35}}
  .pend-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #f3e1a0;font-size:13px}
  .pend-meta{display:block;font-size:11.5px;color:#8a7a3a}
  .pend-more{font-size:12px;color:#8a7a3a;padding-top:6px}
`]
})
export class DoctorDashboardComponent implements OnInit {
  private auth = inject(AuthService);
  private db = inject(FirestoreService);

  doctorName = '';
  activeTab = 'dashboard';
  today = new Date().toLocaleDateString('en-PH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  successMsg = '';
  errorMsg = '';
  saving = false;

  // Dashboard stats
  totalPatients = 0;
  totalRecords = 0;
  pendingRecords: any[] = [];
  todayAppointments: any[] = [];

  // Patients tab
  allPatients: Patient[] = [];
  filteredPatients: Patient[] = [];
  searchTerm = '';
  loadingPatients = false;

  // Appointments tab
  allAppointments: any[] = [];
  loadingAppointments = false;

  // Records tab
  selectedPatient: Patient | null = null;
  patientRecords: MedicalRecord[] = [];
  draftRecords: MedicalRecord[] = [];
  finalizeTarget: MedicalRecord | null = null;
  finalizeForm: any = { diagnosis: '', prescription: '', doctorNotes: '' };
  searchPid = '';
  loadingRecord = false;
  recordForm: any = this.emptyRecord();

  get pageTitle(): string {
    switch (this.activeTab) {
      case 'patients': return 'Patients';
      case 'appointments': return 'Appointments';
      case 'records': return 'Records & Notes';
      default: return 'Dashboard';
    }
  }

  async ngOnInit() {
    this.doctorName = this.auth.getStaffName();
    await this.loadDashboardData();
  }

  /** Called by the sidebar (and Quick Actions) when a tab is picked */
  goTab(tab: string) {
    this.activeTab = tab;
    if (tab === 'patients') this.loadPatients();
    if (tab === 'appointments') this.loadAppointments();
  }

  reviewPending(r: any) {
    this.searchPid = r.patientId;
    this.activeTab = 'records';
    this.loadPatientById();
  }

  async loadDashboardData() {
    try {
      const patients = await this.db.getAllPatients();
      this.totalPatients = patients.length;

      const appts = await this.db.getAllAppointments();
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      this.todayAppointments = appts.filter((a: any) => a.appointmentDate === todayStr);
      this.allAppointments = appts;

      // Count total records
      const allRecords = await this.db.getMedicalRecords('');
      this.totalRecords = allRecords.length;
      const nameOf = (pid: string) => {
        const p: any = patients.find((x: any) => x.patientId === pid);
        return p ? `${p.lastName}, ${p.firstName}` : pid;
      };
      this.pendingRecords = allRecords
        .filter((r: any) => r.status !== 'finalized')
        .map((r: any) => ({ ...r, pName: nameOf(r.patientId) }));
    } catch (e) {
      console.error(e);
    }
  }

  async loadPatients() {
    this.loadingPatients = true;
    try {
      this.allPatients = await this.db.getAllPatients();
      this.filterPatients();
    } catch (e) { console.error(e); }
    this.loadingPatients = false;
  }

  filterPatients() {
    const t = this.searchTerm.toLowerCase();
    this.filteredPatients = t
      ? this.allPatients.filter(p =>
          p.firstName?.toLowerCase().includes(t) ||
          p.lastName?.toLowerCase().includes(t) ||
          p.patientId?.toLowerCase().includes(t))
      : [...this.allPatients];
  }

  async loadAppointments() {
    this.loadingAppointments = true;
    try {
      this.allAppointments = await this.db.getAllAppointments();
    } catch (e) { console.error(e); }
    this.loadingAppointments = false;
  }

  viewPatientRecords(p: Patient) {
    this.selectedPatient = p;
    this.activeTab = 'records';
    this.loadRecords();
  }

  async loadPatientById() {
    if (!this.searchPid.trim()) { this.errorMsg = 'Enter a Patient ID.'; return; }
    this.loadingRecord = true;
    this.clearAlerts();
    try {
      this.selectedPatient = await this.db.getPatientByPatientId(this.searchPid.trim());
      if (!this.selectedPatient) {
        this.errorMsg = `Patient "${this.searchPid}" not found.`;
      } else {
        await this.loadRecords();
      }
    } catch (e) { this.errorMsg = 'Failed to load patient.'; }
    this.loadingRecord = false;
  }

  async loadRecords() {
    if (!this.selectedPatient?.patientId) return;
    try {
      const all = await this.db.getMedicalRecordsByPatient(this.selectedPatient.patientId);
      this.patientRecords = [...all].sort((a: any, b: any) =>
        b.visitDate.localeCompare(a.visitDate));
      this.draftRecords = this.patientRecords.filter(r => r.status !== 'finalized');
    } catch (e) { console.error(e); }
  }

  startFinalize(r: MedicalRecord) {
    this.finalizeTarget = r;
    this.finalizeForm = { diagnosis: '', prescription: '', doctorNotes: '' };
    this.clearAlerts();
  }

  async finalizeRecord() {
    if (!this.finalizeTarget?.id) { this.errorMsg = 'No record selected.'; return; }
    this.saving = true;
    this.clearAlerts();
    try {
      await this.db.updateMedicalRecord(this.finalizeTarget.id, {
        diagnosis: this.finalizeForm.diagnosis || null,
        prescription: this.finalizeForm.prescription || null,
        doctorNotes: this.finalizeForm.doctorNotes || null,
        status: 'finalized',
        finalizedBy: `Dr. ${this.auth.getStaffName()}`,
      });
      this.successMsg = 'Record finalized successfully!';
      this.loadDashboardData();
      this.finalizeTarget = null;
      this.finalizeForm = { diagnosis: '', prescription: '', doctorNotes: '' };
      await this.loadRecords();
    } catch { this.errorMsg = 'Failed to finalize record.'; }
    this.saving = false;
  }

  statusClass(status: string) {
    return {
      'st-scheduled': status === 'Scheduled',
      'st-completed': status === 'Completed',
      'st-cancelled': status === 'Cancelled',
      'st-noshow': status === 'No Show'
    };
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString('en-PH', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  formatTime(time: string): string {
    if (!time) return '—';
    const [hourStr, minute] = time.split(':');
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  }

  clearAlerts() { this.successMsg = ''; this.errorMsg = ''; }

  emptyRecord() {
    return {};
  }

  logout() { this.auth.logout(); }
}
