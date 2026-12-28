import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SidebarComponent } from '../shared/sidebar.component';
import { FirestoreService } from '../../services/firestore.service';
import { AuthService } from '../../services/auth.service';
import { Patient } from '../../models/models';
import { Firestore, collection, query, orderBy, onSnapshot } from '@angular/fire/firestore';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, SidebarComponent],
  template: `
    <div class="app-wrapper">
      <app-sidebar></app-sidebar>
      <div class="main-content">
        <div class="topbar">
          <div class="topbar-title">👥 Patients</div>
          <div class="topbar-date">{{ today }}</div>
        </div>
        <div class="page-content">

          <div *ngIf="successMsg" class="alert alert-success">✅ {{ successMsg }}</div>
          <div *ngIf="errorMsg" class="alert alert-danger">⚠️ {{ errorMsg }}</div>

          <div class="card" style="padding:12px 16px;margin-bottom:18px;">
            <div class="d-flex gap-10">
              <button class="btn" [class.btn-primary]="view==='list'" [class.btn-secondary]="view!='list'"
                (click)="view='list'">📋 Patient List</button>
              <button class="btn" [class.btn-primary]="view==='register'" [class.btn-secondary]="view!='register'"
                (click)="openRegisterForm()">➕ Register New Patient</button>
              <button *ngIf="view==='edit'" class="btn btn-secondary" disabled>✏️ Edit Patient</button>
            </div>
          </div>

          <!-- PATIENT LIST -->
          <div *ngIf="view === 'list'" class="card">
            <div class="card-title">👥 All Registered Patients
              <span *ngIf="isLive" style="font-size:11px;color:#27ae60;margin-left:8px;">🟢 Live</span>
            </div>
            <div class="search-bar" style="margin-bottom:14px;">
              <input type="text" [(ngModel)]="searchTerm" placeholder="Search name or patient ID..."
                (input)="filterPatients()" />
            </div>
            <div *ngIf="loadingList" class="loading"><div class="spinner"></div>Loading patients...</div>
            <div *ngIf="!loadingList">
              <div *ngIf="filteredPatients.length === 0" class="text-muted text-center" style="padding:30px;">
                No patients found.
              </div>
              <div *ngIf="filteredPatients.length > 0" class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Patient ID</th><th>Name</th><th>Age</th><th>Gender</th>
                      <th>Contact</th><th>Blood Type</th><th>Registered</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let p of filteredPatients">
                      <td><span class="patient-id-badge">{{ p.patientId }}</span></td>
                      <td><strong>{{ p.lastName }}, {{ p.firstName }}</strong> {{ p.middleName }}</td>
                      <td>{{ p.age }}</td>
                      <td>{{ p.gender }}</td>
                      <td>{{ p.contactNumber || '—' }}</td>
                      <td><span class="badge badge-info">{{ p.bloodType }}</span></td>
                      <td>{{ formatDate(p.createdAt) }}</td>
                      <td>
                        <div class="d-flex gap-8">
                          <button class="btn btn-secondary btn-sm" (click)="editPatient(p)">✏️ Edit</button>
                          <a [routerLink]="'/records'" [queryParams]="{pid: p.patientId}" class="btn btn-secondary btn-sm">📋 Records</a>
                          <button class="btn btn-danger btn-sm" (click)="confirmDelete(p)">🗑</button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div style="margin-top:10px;font-size:13px;color:#888;">
                Showing {{ filteredPatients.length }} of {{ allPatients.length }} patients
              </div>
            </div>
          </div>

          <!-- REGISTER / EDIT FORM -->
          <div *ngIf="view === 'register' || view === 'edit'" class="card">
            <div class="card-title">{{ view === 'edit' ? '✏️ Edit Patient' : '➕ Register New Patient' }}</div>

            <!-- Draft restored notice -->
            <div *ngIf="draftRestored" class="alert alert-success" style="margin-bottom:14px;">
              📋 Your previous unfinished entry has been restored. You can continue where you left off.
              <button (click)="discardDraft()" style="margin-left:12px;background:none;border:none;color:#c0392b;cursor:pointer;font-size:13px;">✖ Discard Draft</button>
            </div>

            <!-- Duplicate Warning -->
            <div *ngIf="duplicateWarning" class="alert alert-danger" style="margin-bottom:14px;">
              ⚠️ {{ duplicateWarning }}
            </div>

            <div class="form-section-title">👤 Personal Information</div>
            <div class="form-grid-3">
              <div class="form-group">
                <label>Last Name *</label>
                <input type="text" [(ngModel)]="form.lastName" (ngModelChange)="saveDraft()" (blur)="fmtName('lastName')" placeholder="Dela Cruz" />
              </div>
              <div class="form-group">
                <label>First Name *</label>
                <input type="text" [(ngModel)]="form.firstName" (ngModelChange)="saveDraft()" (blur)="fmtName('firstName')" placeholder="Juan" />
              </div>
              <div class="form-group">
                <label>Middle Name <span style="color:#aaa;font-size:11px;">(optional)</span></label>
                <input type="text" [(ngModel)]="form.middleName" (ngModelChange)="saveDraft()" (blur)="fmtName('middleName')" placeholder="Santos" />
              </div>
            </div>
            <div class="form-grid">
              <div class="form-group">
                <label>Date of Birth *</label>
                <input type="date" [(ngModel)]="form.dateOfBirth" (ngModelChange)="saveDraft()" (change)="updateAge()" />
              </div>
              <div class="form-group">
                <label>Age</label>
                <input type="number" [(ngModel)]="form.age" readonly style="background:#F7FBF7;" />
              </div>
              <div class="form-group">
                <label>Gender *</label>
                <select [(ngModel)]="form.gender" (ngModelChange)="saveDraft()">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div class="form-group">
                <label>Civil Status *</label>
                <select [(ngModel)]="form.civilStatus" (ngModelChange)="saveDraft()">
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Widowed">Widowed</option>
                  <option value="Separated">Separated</option>
                </select>
              </div>
            </div>

            <div class="form-section-title">📞 Contact Information</div>
            <div class="form-grid">
              <div class="form-group">
                <label>Address *</label>
                <input type="text" [(ngModel)]="form.address" (ngModelChange)="saveDraft()" placeholder="Purok 1, Barangay..." />
              </div>
              <div class="form-group">
                <label>Contact Number *</label>
                <input type="text" [(ngModel)]="form.contactNumber" (ngModelChange)="saveDraft()" placeholder="09XX-XXX-XXXX" />
              </div>
              <div class="form-group">
                <label>Emergency Contact Name <span style="color:#aaa;font-size:11px;">(optional)</span></label>
                <input type="text" [(ngModel)]="form.emergencyContactName" (ngModelChange)="saveDraft()" (blur)="fmtName('emergencyContactName')" />
              </div>
              <div class="form-group">
                <label>Emergency Contact Number <span style="color:#aaa;font-size:11px;">(optional)</span></label>
                <input type="text" [(ngModel)]="form.emergencyContactNumber" (ngModelChange)="saveDraft()" />
              </div>
            </div>

            <div class="form-section-title">🏥 Medical Information</div>
            <div class="form-grid">
              <div class="form-group">
                <label>Blood Type <span style="color:#aaa;font-size:11px;">(optional)</span></label>
                <select [(ngModel)]="form.bloodType" (ngModelChange)="saveDraft()">
                  <option *ngFor="let bt of bloodTypes" [value]="bt">{{ bt }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>PhilHealth Number <span style="color:#aaa;font-size:11px;">(optional)</span></label>
                <input type="text" [(ngModel)]="form.philhealthNumber" (ngModelChange)="saveDraft()" placeholder="XX-XXXXXXXXX-X" />
              </div>
            </div>

            <div class="d-flex gap-10 mt-2">
              <button class="btn btn-primary" (click)="savePatient()" [disabled]="saving">
                {{ saving ? '⏳ Saving...' : (view === 'edit' ? '💾 Update Patient' : '💾 Register Patient') }}
              </button>
              <button class="btn btn-secondary" (click)="cancelForm()">✖ Cancel</button>
            </div>
          </div>

          <!-- Delete Confirm Modal -->
          <div *ngIf="deleteTarget" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:999;display:flex;align-items:center;justify-content:center;">
            <div class="card" style="max-width:400px;width:90%;margin:0;">
              <div class="card-title" style="color:#c0392b;">🗑 Delete Patient</div>
              <p style="font-size:14px;margin-bottom:16px;">
                Are you sure you want to delete <strong>{{ deleteTarget.lastName }}, {{ deleteTarget.firstName }}</strong>?
                This will also delete all their medical records. This cannot be undone.
              </p>
              <div class="d-flex gap-10">
                <button class="btn btn-danger" (click)="deletePatient()" [disabled]="saving">
                  {{ saving ? 'Deleting...' : 'Yes, Delete' }}
                </button>
                <button class="btn btn-secondary" (click)="deleteTarget = null">Cancel</button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  `
})
export class PatientsComponent implements OnInit, OnDestroy {
  private db = inject(FirestoreService);
  private firestore = inject(Firestore);

  view: 'list' | 'register' | 'edit' = 'list';
  today = new Date().toLocaleDateString('en-PH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  loadingList = true;
  saving = false;
  successMsg = '';
  errorMsg = '';
  duplicateWarning = '';
  searchTerm = '';
  allPatients: Patient[] = [];
  filteredPatients: Patient[] = [];
  deleteTarget: Patient | null = null;
  editingId: string | null = null;
  isLive = false;
  draftRestored = false;
  bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'N/A'];
  form: any = this.emptyForm();

  private unsubscribePatients: (() => void) | null = null;

  ngOnInit() {
    this.startRealtimeListener();
  }

  ngOnDestroy() {
    if (this.unsubscribePatients) {
      this.unsubscribePatients();
    }
  }

  startRealtimeListener() {
    this.loadingList = true;
    const q = query(
      collection(this.firestore, 'patients'),
      orderBy('createdAt', 'desc')
    );

    this.unsubscribePatients = onSnapshot(q,
      (snapshot) => {
        this.allPatients = snapshot.docs.map(d => ({
          id: d.id,
          ...(d.data() as any)
        } as Patient));
        this.filterPatients();
        this.loadingList = false;
        this.isLive = true;
      },
      (error) => {
        console.warn('Snapshot error:', error);
        this.loadPatients();
      }
    );
  }

  async loadPatients() {
    this.loadingList = true;
    try {
      this.allPatients = await this.db.getAllPatients();
      this.filterPatients();
    } catch (e) {
      console.error(e);
      this.errorMsg = 'Failed to load patients.';
    }
    this.loadingList = false;
  }

  filterPatients() {
    const t = this.searchTerm.toLowerCase();
    this.filteredPatients = t
      ? this.allPatients.filter(p =>
          p.firstName?.toLowerCase().includes(t) ||
          p.lastName?.toLowerCase().includes(t) ||
          p.patientId?.toLowerCase().includes(t)
        )
      : [...this.allPatients];
  }

  openRegisterForm() {
    this.editingId = null;
    this.duplicateWarning = '';
    this.draftRestored = false;
    this.clearAlerts();

    const saved = localStorage.getItem('patientDraft');
    if (saved) {
      this.form = JSON.parse(saved);
      this.draftRestored = true; // ← shows the "draft restored" notice
    } else {
      this.form = this.emptyForm();
    }

    this.view = 'register';
  }

  editPatient(p: Patient) {
    this.form = { ...p };
    this.editingId = p.id!;
    this.duplicateWarning = '';
    this.draftRestored = false;
    this.view = 'edit';
    this.clearAlerts();
  }

  updateAge() {
    if (this.form.dateOfBirth) {
      this.form.age = this.db.calcAge(this.form.dateOfBirth);
      this.saveDraft();
    }
  }

  saveDraft() {
    if (this.view === 'register') {
      localStorage.setItem('patientDraft', JSON.stringify(this.form));
    }
  }

  clearDraft() {
    localStorage.removeItem('patientDraft');
    this.draftRestored = false;
  }

  discardDraft() {
    this.clearDraft();
    this.form = this.emptyForm();
  }

  cancelForm() {
    this.view = 'list';
    // Draft is kept on cancel so brownout mid-cancel is still safe
  }

  async savePatient() {
    this.form = this.db.formatPatientNames(this.form);
    const patientData = { ...this.form };
    this.duplicateWarning = '';

    if (!patientData.lastName?.trim()) { this.errorMsg = '⚠️ Last Name is required!'; return; }
    if (!patientData.firstName?.trim()) { this.errorMsg = '⚠️ First Name is required!'; return; }
    if (!patientData.dateOfBirth) { this.errorMsg = '⚠️ Date of Birth is required!'; return; }
    if (!patientData.gender) { this.errorMsg = '⚠️ Gender is required!'; return; }
    if (!patientData.civilStatus) { this.errorMsg = '⚠️ Civil Status is required!'; return; }
    if (!patientData.address?.trim()) { this.errorMsg = '⚠️ Address is required!'; return; }
    if (!patientData.contactNumber?.trim()) { this.errorMsg = '⚠️ Contact Number is required!'; return; }
    if (!patientData.bloodType || patientData.bloodType === 'Unknown') { patientData.bloodType = 'N/A'; }
    const age = this.db.calcAge(patientData.dateOfBirth);
    if (age < 0 || age > 150) { this.errorMsg = '⚠️ Invalid Date of Birth!'; return; }

    if (this.view === 'register') {
      const duplicate = this.allPatients.find(p =>
        p.firstName?.toLowerCase().trim() === patientData.firstName?.toLowerCase().trim() &&
        p.lastName?.toLowerCase().trim() === patientData.lastName?.toLowerCase().trim() &&
        p.dateOfBirth === patientData.dateOfBirth
      );
      if (duplicate) {
        this.duplicateWarning = `Patient already exists! "${duplicate.lastName}, ${duplicate.firstName}" is already registered as ${duplicate.patientId}.`;
        return;
      }
    }

    this.saving = true;
    this.clearAlerts();

    try {
      if (this.view === 'edit' && this.editingId) {
        await this.db.updatePatient(this.editingId, this.form);
        this.successMsg = navigator.onLine ? 'Patient updated successfully!' : 'Patient updated offline — it will sync when you are back online.';
      } else {
        const patientId = await this.db.generatePatientId();
        const fullPatient = { ...this.form, patientId };
        const docId = await this.db.addPatientAtomic(fullPatient);
        await this.db.verifyPatientSaved(docId);
        this.successMsg = navigator.onLine
          ? `Patient registered! ID: ${patientId}`
          : `Patient registered offline! ID: ${patientId} — it will sync when you are back online.`;
        this.clearDraft(); // ← clears the draft only after successful registration
      }
      this.view = 'list';
    } catch (e) {
      console.error('SAVE ERROR:', e);
      this.errorMsg = 'Failed to save patient. Nothing was saved — please try again.';
    } finally {
      this.saving = false;
    }
  }

  confirmDelete(p: Patient) {
    this.deleteTarget = p;
  }

  async deletePatient() {
    if (!this.deleteTarget?.id || !this.deleteTarget?.patientId) return;
    this.saving = true;
    try {
      await this.db.deletePatientAtomic(this.deleteTarget.id, this.deleteTarget.patientId);
      this.successMsg = 'Patient and all records deleted successfully.';
      this.deleteTarget = null;
    } catch (e) {
      console.error(e);
      this.errorMsg = 'Failed to delete. Transaction was rolled back.';
    }
    this.saving = false;
  }

  formatDate(ts: any): string {
    if (!ts) return '—';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString('en-PH');
  }

  /** Formal capitalization: "juan dela cruz" -> "Juan Dela Cruz" */
  fmtName(key: 'lastName' | 'firstName' | 'middleName' | 'emergencyContactName') {
    const f: any = this.form;
    if (typeof f[key] === 'string') {
      f[key] = this.db.toTitleCase(f[key]);
      this.saveDraft();
    }
  }

  clearAlerts() { this.successMsg = ''; this.errorMsg = ''; this.duplicateWarning = ''; }

  emptyForm() {
    return {
      lastName: '', firstName: '', middleName: '',
      dateOfBirth: '', age: 0, gender: 'Male',
      civilStatus: 'Single', address: '',
      contactNumber: '', emergencyContactName: '',
      emergencyContactNumber: '', bloodType: 'N/A',
      philhealthNumber: ''
    };
  }
}