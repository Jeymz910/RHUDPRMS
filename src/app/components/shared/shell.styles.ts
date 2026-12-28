/*
 * Shared look for the Admin and Doctor pages (same design as the Staff dashboard):
 * rounded white shell + collapsible sidebar + white header + mint panels.
 * Imported by manage-staff.component.ts and doctor-dashboard.component.ts.
 */
export const SHELL_STYLES = `
  :host {
    --emerald: #109C51; --emerald-dark: #0D8544; --mint-soft: #E8F8F0; --mint-surface: #F4FAF7;
    --border: #E2F1E9; --ink: #1A2B22; --muted: #5C7266;
    display: block; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: var(--ink);
  }
  svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
  svg.i-sm { width: 14px; height: 14px; }
  h1, h2, h3, .kpi-num, .kpi-t, .qbtn, .btn-emerald, .btn-soft, .btn-line, .quick-t, .soft-badge, .appt-time, .sec-title { font-family: 'Plus Jakarta Sans', sans-serif; }
  h1, h2, h3, h4, p { margin: 0; }

  /* Shell */
  .dash-page { padding: 24px; min-height: 100vh; }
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

  /* Body layouts */
  .body { flex: 1; padding: 24px; display: flex; flex-direction: column; gap: 20px; min-width: 0; }
  .grid { display: grid; gap: 24px; align-items: start; }
  .grid-2 { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); }
  .grid-main { grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); }
  .left { min-width: 0; background: var(--mint-surface); border: 1px solid var(--border); border-radius: 24px; padding: 24px; display: flex; flex-direction: column; gap: 20px; }
  .col { min-width: 0; display: flex; flex-direction: column; gap: 20px; }

  .sec-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
  .sec-head h2 { font-weight: 700; font-size: 18px; }
  .sec-head p { font-size: 12px; color: var(--muted); }

  /* Buttons */
  .btn-emerald, .btn-soft, .btn-line, .btn-del, .btn-key { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border-radius: 12px; text-decoration: none; cursor: pointer; font-weight: 700; font-size: 13px; transition: all .2s; border: 1px solid transparent; font-family: 'Plus Jakarta Sans', sans-serif; }
  .btn-emerald { padding: 10px 16px; background: var(--emerald); color: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.08); }
  .btn-emerald:hover:not(:disabled) { background: var(--emerald-dark); }
  .btn-soft { padding: 9px 14px; background: var(--mint-soft); color: var(--emerald); font-size: 12px; }
  .btn-soft:hover:not(:disabled) { background: var(--emerald); color: #fff; }
  .btn-line { padding: 9px 14px; background: #fff; color: var(--muted); border-color: var(--border); font-size: 12px; }
  .btn-line:hover:not(:disabled) { background: var(--mint-surface); color: var(--ink); }
  .btn-del { width: 34px; height: 34px; padding: 0; background: #fff; color: var(--muted); border-color: var(--border); }
  .btn-key { width: 34px; height: 34px; padding: 0; background: #fff; color: var(--muted); border-color: var(--border); }
  .btn-key svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .btn-key:hover { background: var(--mint-surface); border-color: var(--emerald); color: var(--emerald); }
  .btn-del:hover { background: #fdecea; border-color: #f5c6cb; color: #c0392b; }
  .btn-emerald:disabled, .btn-soft:disabled, .btn-line:disabled { opacity: .65; cursor: not-allowed; }
  .btn-block { width: 100%; }

  /* KPI */
  .kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
  .kpis.k3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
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
  .qbtn { display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 12px; border: none; background: var(--mint-soft); color: var(--ink); cursor: pointer; font-weight: 600; font-size: 12px; transition: all .2s; }
  .qbtn:hover { background: var(--emerald); color: #fff; }

  /* Panels */
  .panel { background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 16px; min-width: 0; }
  .panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
  .panel-title { display: flex; align-items: center; gap: 10px; }
  .panel-title h3 { font-weight: 700; font-size: 16px; }
  .mini-ico { width: 32px; height: 32px; border-radius: 12px; background: var(--mint-soft); color: var(--emerald); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .soft-badge { font-size: 12px; font-weight: 700; color: var(--emerald); background: var(--mint-soft); padding: 4px 12px; border-radius: 999px; flex-shrink: 0; }
  .soft-badge.sm { font-size: 11px; padding: 4px 10px; }
  .sec-title { font-weight: 700; font-size: 13px; color: var(--emerald); display: flex; align-items: center; gap: 8px; }

  /* Tables */
  .table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 12px; }
  table { width: 100%; border-collapse: collapse; text-align: left; }
  thead tr { background: var(--mint-surface); border-bottom: 1px solid var(--border); }
  th { padding: 12px 16px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); white-space: nowrap; }
  td { padding: 12px 16px; font-size: 14px; font-weight: 500; border-top: 1px solid rgba(226,241,233,.7); vertical-align: middle; }
  tbody tr:first-child td { border-top: none; }
  tbody tr:hover { background: rgba(244,250,247,.8); }
  td.nm { font-weight: 600; white-space: nowrap; }
  td.mut, .mut { color: var(--muted); }
  .pid { display: inline-block; font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 8px; background: var(--mint-soft); color: var(--emerald); white-space: nowrap; }
  .blood { display: inline-block; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: #fdecea; color: #c0392b; }
  .empty-line { padding: 12px 0; font-size: 13px; color: var(--muted); }

  /* Status + role badges */
  .st { font-size: 10.5px; font-weight: 700; padding: 3px 9px; border-radius: 999px; flex-shrink: 0; white-space: nowrap; display: inline-block; }
  .st-scheduled { background: var(--mint-soft); color: var(--emerald); }
  .st-completed { background: #d5f5e3; color: #1e8449; }
  .st-cancelled { background: #fadbd8; color: #c0392b; }
  .st-noshow { background: #fef9e7; color: #b7950b; }
  .st-draft { background: #fff4cc; color: #8a6d00; }
  .st-final { background: #d5f5e3; color: #1e8449; }
  .rb { font-size: 10.5px; font-weight: 700; padding: 3px 9px; border-radius: 999px; display: inline-block; }
  .rb-admin { background: #fadbd8; color: #c0392b; }
  .rb-doctor { background: #d5f5e3; color: #1e8449; }
  .rb-nurse { background: #fef9e7; color: #b7950b; }
  .rb-staff { background: var(--mint-soft); color: var(--emerald); }

  /* Messages */
  .msg { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border-radius: 12px; font-size: 13px; line-height: 1.45; }
  .msg svg { margin-top: 2px; }
  .msg-ok { background: var(--mint-soft); border: 1px solid #B0DAAD; color: #1B3B2B; }
  .msg-err { background: #fdecea; border: 1px solid #f5c6cb; color: #c0392b; }
  .msg-info { background: var(--mint-surface); border: 1px solid var(--border); color: var(--muted); font-size: 12px; }

  /* Forms */
  .fld { margin-bottom: 14px; }
  .fld label { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 600; color: var(--ink); }
  .fld input, .fld select, .fld textarea, .search-in {
    display: block; width: 100%; padding: 11px 14px; font: inherit; font-size: 14px; color: var(--ink);
    background: rgba(244,250,247,.9); border: 1px solid var(--border); border-radius: 12px; outline: none; transition: all .2s;
  }
  .fld textarea { resize: vertical; min-height: 64px; }
  .fld input::placeholder, .fld textarea::placeholder, .search-in::placeholder { color: rgba(92,114,102,.55); }
  .fld input:focus, .fld select:focus, .fld textarea:focus, .search-in:focus { background: #fff; border-color: var(--emerald); box-shadow: 0 0 0 3px rgba(16,156,81,.15); }
  .pw-wrap { position: relative; }
  .pw-wrap input { padding-right: 44px; }
  .pw-eye { position: absolute; top: 0; bottom: 0; right: 0; padding: 0 14px; display: flex; align-items: center; background: none; border: none; color: rgba(92,114,102,.7); cursor: pointer; }
  .pw-eye:hover { color: var(--ink); }
  .fgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .search-row { display: flex; gap: 10px; flex-wrap: wrap; }
  .search-row .search-in { flex: 1; min-width: 200px; }
  .row-sel { padding: 7px 10px; font: inherit; font-size: 12px; font-weight: 600; color: var(--ink); background: #fff; border: 1px solid var(--border); border-radius: 10px; outline: none; cursor: pointer; }
  .row-sel:focus { border-color: var(--emerald); }

  /* Staff list rows */
  .s-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px; border: 1px solid var(--border); border-radius: 14px; background: var(--mint-surface); }
  .s-main { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .s-av { width: 38px; height: 38px; border-radius: 50%; background: var(--mint-soft); color: var(--emerald); font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; font-size: 13px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; border: 1px solid var(--border); }
  .s-name { font-weight: 700; font-size: 14px; }
  .s-sub { margin-top: 2px; font-size: 12px; color: var(--muted); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .s-act { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .list { display: flex; flex-direction: column; gap: 10px; }
  .note-box { padding: 12px 14px; background: var(--mint-surface); border: 1px solid var(--border); border-radius: 12px; font-size: 12.5px; color: var(--muted); line-height: 1.5; }
  .note-box b { color: var(--ink); }

  /* Appointments (compact list) */
  .appt-list { display: flex; flex-direction: column; gap: 10px; }
  .appt { padding: 12px; border-radius: 16px; background: var(--mint-surface); border: 1px solid var(--border); }
  .appt-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .appt-time { padding: 2px 8px; border-radius: 6px; background: var(--mint-soft); color: var(--emerald); font-size: 11px; font-weight: 700; flex-shrink: 0; }
  .appt-name { font-size: 13px; font-weight: 700; }
  .appt-sub { margin-top: 6px; font-size: 12px; color: var(--muted); }
  .empty-box { border-radius: 16px; background: var(--mint-surface); border: 1px dashed rgba(16,156,81,.35); padding: 24px 16px; text-align: center; }
  .empty-ico { width: 36px; height: 36px; margin: 0 auto 8px; border-radius: 50%; background: #fff; color: var(--emerald); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; }
  .empty-t { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 700; }
  .empty-s { margin-top: 4px; font-size: 12px; color: var(--muted); line-height: 1.5; }
  .date-card { display: flex; align-items: center; gap: 12px; padding: 16px 20px; border-radius: 16px; background: var(--mint-surface); border: 1px solid var(--border); }
  .date-card p { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); }
  .date-card h3 { margin-top: 2px; font-size: 14px; font-weight: 700; }

  /* Patient banner + records */
  .p-banner { border-radius: 16px; padding: 18px 20px; background: linear-gradient(135deg, var(--emerald), var(--emerald-dark)); color: #fff; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .p-banner h3 { font-size: 18px; font-weight: 800; }
  .p-banner p { margin-top: 4px; font-size: 13px; color: rgba(255,255,255,.85); }
  .btn-white { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,.4); background: rgba(255,255,255,.15); color: #fff; font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 700; font-size: 12px; cursor: pointer; transition: background .2s; }
  .btn-white:hover { background: rgba(255,255,255,.28); }
  .rec { border-radius: 14px; padding: 14px 16px; border: 1px solid var(--border); background: #fff; }
  .rec.draft { border: 1.5px solid #f2d36b; background: #fffdf3; }
  .rec.final { border-color: #a9dfbf; }
  .rec-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
  .rec-date { font-weight: 700; font-size: 14px; color: var(--emerald); }
  .rec-by { font-size: 12px; color: var(--muted); margin-left: 8px; }
  .vit-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; font-size: 13px; }
  .vit-grid b, .rec-line b { color: var(--ink); font-weight: 700; }
  .rec-line { margin-top: 8px; font-size: 13px; color: #33443b; }
  .finalize { border-radius: 16px; border: 1.5px solid #a9dfbf; background: #f3fbf6; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
  .vit-box { padding: 12px 14px; border-radius: 12px; background: #fff; border: 1px solid var(--border); }
  .vit-box .sec-title { margin-bottom: 8px; }
  .btn-row { display: flex; gap: 10px; flex-wrap: wrap; }

  .loading-row { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 24px; font-size: 13px; color: var(--muted); }
  .spin { width: 16px; height: 16px; border: 2px solid var(--border); border-top-color: var(--emerald); border-radius: 50%; animation: spin .7s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--emerald); flex-shrink: 0; display: inline-block; }

  /* Footer */
  .foot { padding: 12px 24px; border-top: 1px solid #f1f5f9; background: rgba(244,250,247,.6); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
  .foot-l { display: flex; align-items: center; gap: 8px; font-weight: 500; }
  .foot-l b { color: var(--emerald); font-weight: 700; }
  .foot .b { font-weight: 600; }

  /* Responsive */
  @media (max-width: 1279px) { .kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); } .kpis.k3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 1023px) { .grid-2, .grid-main { grid-template-columns: minmax(0, 1fr); } }
  @media (max-width: 767px) {
    .dash-page { padding: 12px; }
    .shell { flex-direction: column; border-radius: 22px; }
    .body { padding: 16px; }
    .left { padding: 16px; }
    .head { padding: 14px 16px; }
    .head h1 { font-size: 20px; }
    .fgrid { grid-template-columns: minmax(0, 1fr); }
    .vit-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .s-row { flex-direction: column; align-items: stretch; }
    .s-act { justify-content: space-between; }
    .kpis.k3 { grid-template-columns: minmax(0, 1fr); }
  }
  @media (max-width: 479px) { .kpis { grid-template-columns: minmax(0, 1fr); } }
`;
