import { useCallback, useEffect, useMemo, useState } from 'react';
import { Typography, Button, Input, Select, Skeleton, Empty, Card, theme } from 'antd';
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import {
  DndContext,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { applicationApi } from '../api/applications.js';
import { message } from '../lib/feedback.js';
import { PageHeader } from '../components/PageHeader.jsx';
import { ApplicationColumn } from '../components/ApplicationColumn.jsx';
import { ApplicationCardPreview } from '../components/ApplicationCard.jsx';
import { ApplicationFormModal } from '../components/ApplicationFormModal.jsx';
import { APPLICATION_STATUSES as COLUMNS, isStatus } from '../constants/applicationStatus.js';

const COLLAPSED_KEY = 'jobpilot.board.collapsed';
const DEFAULT_COLLAPSED = ['REJECTED'];

const MATCH_FILTERS = [
  { value: 'all', label: 'Any match', test: () => true },
  { value: 'high', label: 'Strong (70%+)', test: (s) => s != null && s >= 70 },
  { value: 'mid', label: 'Partial (40–69%)', test: (s) => s != null && s >= 40 && s < 70 },
  { value: 'low', label: 'Weak (<40%)', test: (s) => s != null && s < 40 },
  { value: 'none', label: 'Not scored', test: (s) => s == null },
];

// Bucket applications by status, preserving their order within each column
const groupByStatus = (apps) => {
  const grouped = Object.fromEntries(COLUMNS.map((c) => [c.status, []]));
  apps.forEach((app) => grouped[app.status]?.push(app));
  return grouped;
};

// Flatten grouped columns back into one list (column order, then card order)
const flatten = (grouped) => COLUMNS.flatMap((c) => grouped[c.status]);

const showLoadError = (err) =>
  message.error(err.response?.data?.error || 'Failed to load applications');

const matchesSearch = (app, query) => {
  if (!query) return true;
  const skills = Array.isArray(app.skillsRequired) ? app.skillsRequired : [];
  return [app.role, app.company, app.location, ...skills]
    .filter(Boolean)
    .some((field) => String(field).toLowerCase().includes(query));
};

const readCollapsed = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(COLLAPSED_KEY));
    return Array.isArray(stored) ? stored : DEFAULT_COLLAPSED;
  } catch {
    return DEFAULT_COLLAPSED;
  }
};

const BoardSkeleton = () => {
  const { token } = theme.useToken();
  return (
    <div style={{ display: 'flex', gap: 16, overflow: 'hidden' }} aria-busy="true" aria-label="Loading applications">
      {COLUMNS.map((c, i) => (
        <div
          key={c.status}
          style={{
            flex: '1 0 280px',
            maxWidth: 360,
            padding: 12,
            borderRadius: token.borderRadiusLG,
            borderTop: `3px solid ${c.color}`,
            background: '#eceef4',
          }}
        >
          <Skeleton.Input active size="small" style={{ width: 100, marginBottom: 16 }} />
          {Array.from({ length: 3 - (i % 3) }, (_, j) => (
            <Skeleton.Node key={j} active style={{ width: '100%', height: 88, marginBottom: 10 }} />
          ))}
        </div>
      ))}
    </div>
  );
};

export const ApplicationBoardPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeId, setActiveId] = useState(null); // ID of the card being dragged

  // Modal: `application` set = edit mode. Kept while closing so the close animation doesn't flicker.
  const [modal, setModal] = useState({ open: false, application: null });
  const openAdd = () => setModal({ open: true, application: null });

  // Filters
  const [search, setSearch] = useState('');
  const [matchFilter, setMatchFilter] = useState('all');

  const [collapsed, setCollapsed] = useState(readCollapsed);

  const sensors = useSensors(
    // Small distance before a mouse drag starts, so clicks still open the card
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // Press-and-hold on touch, so the board can still be scrolled
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    // Space to pick up, arrows to move, Space/Enter to drop (Enter on a resting card opens it)
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const loadApplications = useCallback(
    () => applicationApi.list().then(setApplications, showLoadError),
    []
  );

  // Initial load — state is only set inside promise callbacks
  useEffect(() => {
    let cancelled = false;
    applicationApi
      .list()
      .then((apps) => !cancelled && setApplications(apps), showLoadError)
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadApplications();
    setRefreshing(false);
  };

  // Full columns drive drag/drop maths; filtered columns are what's rendered
  const grouped = useMemo(() => groupByStatus(applications), [applications]);

  const query = search.trim().toLowerCase();
  const isFiltering = Boolean(query) || matchFilter !== 'all';
  const visible = useMemo(() => {
    if (!isFiltering) return applications;
    const { test } = MATCH_FILTERS.find((f) => f.value === matchFilter);
    return applications.filter((a) => matchesSearch(a, query) && test(a.matchScore));
  }, [applications, isFiltering, query, matchFilter]);
  const visibleGrouped = useMemo(() => groupByStatus(visible), [visible]);

  const activeApplication = applications.find((a) => a.id === activeId);

  const toggleCollapsed = useCallback((status) => {
    setCollapsed((prev) => {
      const next = prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status];
      try {
        localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
      } catch {
        // Storage unavailable (private mode etc.) — collapse still works for this session
      }
      return next;
    });
  }, []);

  const handleDragStart = ({ active }) => setActiveId(active.id);
  const handleDragCancel = () => setActiveId(null);

  const handleDragEnd = async ({ active, over }) => {
    setActiveId(null);
    if (!over) return;

    const dragged = applications.find((a) => a.id === active.id);
    if (!dragged) return;

    const sourceStatus = dragged.status;
    // `over.id` is either a column status (dropped on empty space) or another card's id
    const targetStatus = isStatus(over.id)
      ? over.id
      : applications.find((a) => a.id === over.id)?.status;
    if (!targetStatus) return;

    // Indices are computed against the full (unfiltered) columns
    const next = { ...grouped };
    const sourceIndex = grouped[sourceStatus].findIndex((a) => a.id === active.id);
    let targetIndex;

    if (sourceStatus === targetStatus) {
      targetIndex = isStatus(over.id)
        ? grouped[targetStatus].length - 1
        : grouped[targetStatus].findIndex((a) => a.id === over.id);
      if (targetIndex === sourceIndex) return; // Nothing changed
      next[targetStatus] = arrayMove(grouped[targetStatus], sourceIndex, targetIndex);
    } else {
      // Insert above the card it was dropped on, or at the end of the column
      const target = [...grouped[targetStatus]];
      const overIndex = target.findIndex((a) => a.id === over.id);
      targetIndex = overIndex === -1 ? target.length : overIndex;
      target.splice(targetIndex, 0, { ...dragged, status: targetStatus });
      next[targetStatus] = target;
      next[sourceStatus] = grouped[sourceStatus].filter((a) => a.id !== active.id);
    }

    // Optimistic update, then sync with the server
    setApplications(flatten(next));

    try {
      const saved = await applicationApi.updateStatus(active.id, targetStatus, targetIndex);
      // Pick up server-side changes (e.g. appliedDate set when moved to Applied)
      if (saved) {
        setApplications((prev) => prev.map((a) => (a.id === saved.id ? { ...a, ...saved } : a)));
      }
    } catch {
      message.error('Failed to save change — refreshing');
      loadApplications(); // Roll back to server truth
    }
  };

  const handleCardDeleted = useCallback((id) => {
    setApplications((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleCardOpen = useCallback((application) => setModal({ open: true, application }), []);

  const handleSaved = useCallback((saved, isEdit) => {
    setApplications((prev) => {
      if (!isEdit) return [...prev, saved];
      const existing = prev.find((a) => a.id === saved.id);
      const merged = { ...existing, ...saved };
      // Stage changed in the form → server appended it, so move it to the end of the new column
      if (existing && existing.status !== saved.status) {
        return [...prev.filter((a) => a.id !== saved.id), merged];
      }
      return prev.map((a) => (a.id === saved.id ? merged : a));
    });
  }, []);

  const clearFilters = () => {
    setSearch('');
    setMatchFilter('all');
  };

  return (
    <div>
      <PageHeader
        title="Applications"
        subtitle={
          loading
            ? 'Loading your board…'
            : `${applications.length} total · ${grouped.INTERVIEWING.length} interviewing · ${grouped.OFFER.length} offer${grouped.OFFER.length === 1 ? '' : 's'}`
        }
        actions={
          <>
            <Button icon={<ReloadOutlined />} loading={refreshing} onClick={handleRefresh} disabled={loading} aria-label="Refresh" />
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
              Add application
            </Button>
          </>
        }
      />

      {/* Toolbar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 16 }}>
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="Search role, company, location or skill"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: '1 1 260px', maxWidth: 380 }}
          aria-label="Search applications"
        />
        <Select
          value={matchFilter}
          onChange={setMatchFilter}
          options={MATCH_FILTERS.map(({ value, label }) => ({ value, label }))}
          style={{ width: 170 }}
          aria-label="Filter by match score"
        />
        {isFiltering && (
          <>
            <Typography.Text type="secondary">
              Showing {visible.length} of {applications.length}
            </Typography.Text>
            <Button type="link" size="small" onClick={clearFilters}>
              Clear filters
            </Button>
          </>
        )}
      </div>

      {loading ? (
        <BoardSkeleton />
      ) : (
        <>
          {applications.length === 0 && (
            <Card className="soft-card" style={{ marginBottom: 16 }}>
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <>
                    <Typography.Text strong style={{ display: 'block' }}>Your board is empty</Typography.Text>
                    <Typography.Text type="secondary">Paste a job link and we&apos;ll fill in the details for you.</Typography.Text>
                  </>
                }
              >
                <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
                  Add your first application
                </Button>
              </Empty>
            </Card>
          )}

          {/* Kanban board */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 16, alignItems: 'flex-start' }}>
              {COLUMNS.map((col) => (
                <ApplicationColumn
                  key={col.status}
                  status={col.status}
                  label={col.label}
                  applications={visibleGrouped[col.status]}
                  onCardDeleted={handleCardDeleted}
                  onCardOpen={handleCardOpen}
                  collapsed={collapsed.includes(col.status)}
                  onToggleCollapse={() => toggleCollapsed(col.status)}
                  emptyText={isFiltering ? 'No matches' : 'No applications yet'}
                />
              ))}
            </div>

            {/* Floating preview that follows the cursor while dragging */}
            <DragOverlay dropAnimation={{ duration: 180, easing: 'ease-out' }}>
              {activeApplication ? <ApplicationCardPreview application={activeApplication} /> : null}
            </DragOverlay>
          </DndContext>
        </>
      )}

      <ApplicationFormModal
        key={modal.application?.id ?? 'new'}
        open={modal.open}
        application={modal.application}
        onClose={() => setModal((m) => ({ ...m, open: false }))}
        onSaved={handleSaved}
      />
    </div>
  );
};
