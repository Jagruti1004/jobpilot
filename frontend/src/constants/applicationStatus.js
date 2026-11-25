// Single source of truth for the Kanban columns: order, label and accent color.
// Used by the board (column order / drop targets) and each column (styling).
export const APPLICATION_STATUSES = [
  { status: 'SAVED', label: 'Saved', color: '#8c8c8c' },
  { status: 'APPLIED', label: 'Applied', color: '#1677ff' },
  { status: 'IN_CONTACT', label: 'In Contact', color: '#722ed1' },
  { status: 'INTERVIEWING', label: 'Interviewing', color: '#fa8c16' },
  { status: 'REJECTED', label: 'Rejected', color: '#ff4d4f' },
  { status: 'OFFER', label: 'Offer', color: '#52c41a' },
];

export const STATUS_BY_KEY = Object.fromEntries(
  APPLICATION_STATUSES.map((s) => [s.status, s])
);

export const isStatus = (id) => id in STATUS_BY_KEY;
