import { Router } from '@angular/router';
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../shared/sidebar.component';
import { FirestoreService } from '../../services/firestore.service';
import { Appointment } from '../../models/models';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  styles: [`
    .cal-event {
      font-size: 10.5px;
      padding: 2px 6px;
      border-radius: 4px;
      background: #2B6E47;
      color: #fff;
      margin-bottom: 2px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      cursor: pointer;
    }
    .cal-overflow-badge {
      font-size: 10px;
      padding: 1px 7px;
      border-radius: 10px;
      background: #EFF8EF;
      color: #4F7A62;
      border: 1px solid #CFE9CE;
      display: inline-block;
      margin-top: 2px;
      cursor: pointer;
      font-weight: 500;
    }
    .cal-overflow-badge:hover {
      background: #CFE9CE;
      color: #1F5A3A;
    }
  `],
  template: `
    <div class="app-wrapper">
      <app-sidebar></app-sidebar>
      <div class="main-content">
        <div class="topbar">
          <div class="topbar-title">📅 Appointment Calendar</div>
          <div class="topbar-date">{{ todayStr }}</div>
        </div>
        <div class="page-content">

          <div *ngIf="successMsg" class="alert alert-success">✅ {{ successMsg }}</div>
          <div *ngIf="errorMsg" class="alert alert-danger">⚠️ {{ errorMsg }}</div>

          <div style="display:grid;grid-template-columns:2fr 1fr;gap:20px;align-items:start;">

            <!-- Calendar -->
            <div class="card">
              <div class="card-title">
                <button class="btn btn-secondary btn-sm" (click)="prevMonth()">◀</button>
                &nbsp; {{ monthLabel }} &nbsp;
                <button class="btn btn-secondary btn-sm" (click)="nextMonth()">▶</button>
                <button class="btn btn-secondary btn-sm" style="margin-left:auto;" (click)="goToday()">Today</button>
              </div>

              <div class="cal-header">
                <div class="cal-day-name" *ngFor="let d of dayNames">{{ d }}</div>
              </div>
              <div class="calendar-grid">
                <div *ngFor="let day of calDays"
                  class="cal-day"
                  [class.today]="day.isToday"
                  [class.other-month]="!day.inMonth"
                  (click)="selectDay(day)">
                  <div class="day-num">{{ day.date.getDate() }}</div>

                  <div *ngFor="let appt of day.appointments.slice(0, MAX_VISIBLE)"
                    class="cal-event"
                    [title]="appt.patientName + ' - ' + appt.purpose">
                    {{ appt.appointmentTime ? formatTime(appt.appointmentTime) + ' ' : '' }}{{ appt.patientName }}
                  </div>

                  <span
                    *ngIf="day.appointments.length > MAX_VISIBLE"
                    class="cal-overflow-badge"
                    [title]="'Click to see all ' + day.appointments.length + ' appointments'">
                    +{{ day.appointments.length - MAX_VISIBLE }} more
                  </span>
                </div>
              </div>
            </div>

            <!-- Side Panel: Add/Edit only, no selected day panel -->
            <div>
              <div class="card">
                <div class="card-title">➕ {{ editingAppt ? 'Edit' : 'Add' }} Appointment</div>
                <div class="form-group">
                  <label>Patient Name <span style="color:#c0392b;font-size:11px;">(Required)</span></label>
                  <input type="text" [(ngModel)]="form.patientName" placeholder="Full name" />
                </div>
                <div class="form-group">
                  <label>Patient ID <span style="color:#c0392b;font-size:11px;">(Required)</span></label>
                  <input type="text" [(ngModel)]="form.patientId" placeholder="PAT-2024-0001" />
                </div>
                <div class="form-group">
                  <label>Date <span style="color:#888;font-size:11px;">(Auto-filled)</span></label>
                  <input type="date" [(ngModel)]="form.appointmentDate" [min]="todayDateStr" />
                </div>
                <div class="form-group">
                  <label>Time <span style="color:#c0392b;font-size:11px;">(Required)</span></label>
                  <input type="time" [(ngModel)]="form.appointmentTime" />
                </div>
                <div class="form-group">
                  <label>Purpose <span style="color:#c0392b;font-size:11px;">(Required)</span></label>
                  <input type="text" [(ngModel)]="form.purpose" placeholder="e.g. General Checkup" />
                </div>
                <div class="form-group">
                  <label>Status</label>
                  <select [(ngModel)]="form.status">
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="No Show">No Show</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Notes <span style="color:#888;font-size:11px;">(Optional)</span></label>
                  <textarea [(ngModel)]="form.notes" rows="2"></textarea>
                </div>
                <div class="d-flex gap-10">
                  <button class="btn btn-primary" (click)="saveAppointment()" [disabled]="saving">
                    {{ saving ? '⏳...' : '💾 Save' }}
                  </button>
                  <button *ngIf="editingAppt" class="btn btn-secondary" (click)="cancelEdit()">✖ Cancel</button>
                </div>
                <button class="btn btn-secondary w-100" style="margin-top:10px;justify-content:center;" (click)="goToAllAppointments()">
                  📋 View All Appointments
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  `
})
export class CalendarComponent implements OnInit {
  private db = inject(FirestoreService);
  private router = inject(Router);

  readonly MAX_VISIBLE = 2;

  today = new Date();
  todayStr = this.today.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  viewYear = this.today.getFullYear();
  viewMonth = this.today.getMonth();
  dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  calDays: any[] = [];
  allAppointments: Appointment[] = [];
  selectedDay: any = null;
  loadingAppts = true;
  saving = false;
  successMsg = '';
  errorMsg = '';
  editingAppt: Appointment | null = null;

  form: any = this.emptyForm();

  get monthLabel() {
    return new Date(this.viewYear, this.viewMonth).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
  }
  get todayDateStr(): string {
  return this.toDateStr(this.today);
}

  async ngOnInit() { await this.loadAppointments(); }

  async loadAppointments() {
    this.loadingAppts = true;
    try {
      this.allAppointments = await this.db.getAllAppointments();
      this.buildCalendar();
    } catch { }
    this.loadingAppts = false;
  }

  buildCalendar() {
    const firstDay = new Date(this.viewYear, this.viewMonth, 1).getDay();
    const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
    const days: any[] = [];

    const prevDays = new Date(this.viewYear, this.viewMonth, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = new Date(this.viewYear, this.viewMonth - 1, prevDays - i);
      days.push({ date: d, inMonth: false, isToday: false, appointments: [] });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(this.viewYear, this.viewMonth, i);
      const dateStr = this.toDateStr(d);
      const appts = this.allAppointments
        .filter(a => a.appointmentDate === dateStr)
        .sort((a, b) => (a.appointmentTime || '').localeCompare(b.appointmentTime || ''));
      const isToday = d.toDateString() === this.today.toDateString();
      days.push({ date: d, inMonth: true, isToday, appointments: appts });
    }

    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(this.viewYear, this.viewMonth + 1, i);
      days.push({ date: d, inMonth: false, isToday: false, appointments: [] });
    }

    this.calDays = days;
  }

  selectDay(day: any) {
    this.selectedDay = day;
    this.form.appointmentDate = this.toDateStr(day.date);
  }

  prevMonth() {
    if (this.viewMonth === 0) { this.viewMonth = 11; this.viewYear--; }
    else this.viewMonth--;
    this.buildCalendar();
  }

  nextMonth() {
    if (this.viewMonth === 11) { this.viewMonth = 0; this.viewYear++; }
    else this.viewMonth++;
    this.buildCalendar();
  }

  goToday() {
    this.viewYear = this.today.getFullYear();
    this.viewMonth = this.today.getMonth();
    this.buildCalendar();
  }

  goToAllAppointments() {
    this.router.navigate(['/all-appointments']);
  }

  editAppointment(a: Appointment) {
    this.editingAppt = a;
    this.form = { ...a };
  }

  cancelEdit() {
    this.editingAppt = null;
    this.form = this.emptyForm();
  }

  async saveAppointment() {
  if (!this.form.patientName || !this.form.appointmentDate) {
    this.errorMsg = 'Patient name and date are required.'; return;
  }
  if (!this.form.patientId || !this.form.patientId.trim()) {
    this.errorMsg = 'Patient ID is required.'; return;
  }
  if (!this.form.appointmentTime) {
    this.errorMsg = 'Appointment time is required.'; return;
  }
  if (!this.form.purpose || !this.form.purpose.trim()) {
    this.errorMsg = 'Purpose is required.'; return;
  }

  // ✅ Block past dates
  const [year, month, day] = this.form.appointmentDate.split('-').map(Number);
  const selected = new Date(year, month - 1, day);
  const todayOnly = new Date(this.today.getFullYear(), this.today.getMonth(), this.today.getDate());
  if (selected < todayOnly) {
    this.errorMsg = '❌ Cannot schedule an appointment on a past date.'; return;
  }

  this.saving = true;
  this.clearAlerts();
  try {
    if (this.editingAppt?.id) {
      await this.db.updateAppointment(this.editingAppt.id, this.form);
      this.successMsg = 'Appointment updated!';
      this.editingAppt = null;
    } else {
      const duplicate = this.allAppointments.find(a =>
        a.appointmentDate === this.form.appointmentDate &&
        a.appointmentTime === this.form.appointmentTime &&
        a.patientName?.toLowerCase().trim() === this.form.patientName?.toLowerCase().trim()
      );
      if (duplicate) {
        this.errorMsg = `Appointment already exists for "${this.form.patientName}" on ${this.form.appointmentDate} at ${this.formatTime(this.form.appointmentTime)}.`;
        this.saving = false;
        return;
      }
      await this.db.addAppointment(this.form as Appointment);
      this.successMsg = 'Appointment added!';
    }
    this.form = this.emptyForm();
    await this.loadAppointments();
  } catch { this.errorMsg = 'Failed to save appointment.'; }
  this.saving = false;
}

  async deleteAppointment(a: Appointment) {
    if (!a.id || !confirm(`Delete appointment for ${a.patientName}?`)) return;
    try {
      await this.db.deleteAppointment(a.id);
      this.successMsg = 'Appointment deleted.';
      await this.loadAppointments();
    } catch { this.errorMsg = 'Failed to delete.'; }
  }

  getStatusClass(status: string) {
    return {
      'badge-success': status === 'Completed',
      'badge-danger': status === 'Cancelled',
      'badge-warning': status === 'No Show',
      'badge-info': status === 'Scheduled'
    };
  }

  clearAlerts() { this.successMsg = ''; this.errorMsg = ''; }

  toDateStr(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  emptyForm() {
    return {
      patientName: '', patientId: '',
      appointmentDate: this.toDateStr(new Date()),
      appointmentTime: '', purpose: '', status: 'Scheduled', notes: ''
    };
  }

  formatTime(time: string): string {
    if (!time) return '—';
    const [hourStr, minute] = time.split(':');
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  }
}