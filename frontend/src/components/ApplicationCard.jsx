import { memo } from 'react';
import { Card, Tag, Tooltip, Dropdown, Button } from 'antd';
import {
  EnvironmentOutlined,
  ClockCircleOutlined,
  LinkOutlined,
  MoreOutlined,
  DeleteOutlined,
  EditOutlined,
} from '@ant-design/icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { applicationApi } from '../api/applications.js';
import { message, modal } from '../lib/feedback.js';

const MAX_SKILLS = 4;

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : null;

const matchColor = (score) => (score >= 70 ? 'green' : score >= 40 ? 'orange' : 'red');

// Stops events on interactive children from starting a drag or opening the card.
// Note: React events bubble through portals, so this also covers the dropdown menu.
const stopDrag = {
  onPointerDown: (e) => e.stopPropagation(),
  onKeyDown: (e) => e.stopPropagation(),
  onClick: (e) => e.stopPropagation(),
};

// Presentational card: no drag logic, so it can also be used in the DragOverlay
const CardContent = ({ application, onDelete, onEdit, overlay = false }) => {
  const skills = Array.isArray(application.skillsRequired) ? application.skillsRequired : [];

  return (
    <Card
      size="small"
      hoverable={!overlay}
      styles={{ body: { padding: 12 } }}
      style={{
        borderColor: '#e5e7eb',
        boxShadow: overlay ? '0 14px 32px rgba(17,24,39,0.2)' : '0 1px 2px rgba(16,24,40,0.05)',
        ...(overlay && { transform: 'rotate(2deg)', cursor: 'grabbing' }),
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2, overflowWrap: 'anywhere' }}>
            {application.role}
          </div>
          <div style={{ color: '#6b7280', fontSize: 13 }}>{application.company}</div>
        </div>

        {onDelete && (
          <div {...stopDrag}>
            <Dropdown
              menu={{
                items: [
                  ...(onEdit ? [{ key: 'edit', icon: <EditOutlined />, label: 'Edit', onClick: onEdit }] : []),
                  { key: 'delete', icon: <DeleteOutlined />, danger: true, label: 'Delete', onClick: onDelete },
                ],
              }}
              trigger={['click']}
            >
              <Button type="text" size="small" icon={<MoreOutlined />} aria-label="Card actions" />
            </Dropdown>
          </div>
        )}
      </div>

      {(application.location || application.appliedDate) && (
        <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 12, color: '#888' }}>
          {application.location && (
            <span>
              <EnvironmentOutlined /> {application.location}
            </span>
          )}
          {application.appliedDate && (
            <Tooltip title={new Date(application.appliedDate).toLocaleDateString()}>
              <span>
                <ClockCircleOutlined /> {formatDate(application.appliedDate)}
              </span>
            </Tooltip>
          )}
        </div>
      )}

      {skills.length > 0 && (
        <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {skills.slice(0, MAX_SKILLS).map((s) => (
            <Tag key={s} style={{ fontSize: 11, margin: 0 }}>
              {s}
            </Tag>
          ))}
          {skills.length > MAX_SKILLS && (
            <Tooltip title={skills.slice(MAX_SKILLS).join(', ')}>
              <Tag style={{ fontSize: 11, margin: 0 }}>+{skills.length - MAX_SKILLS}</Tag>
            </Tooltip>
          )}
        </div>
      )}

      {(application.sourceUrl || application.matchScore != null) && (
        <div
          style={{
            marginTop: 8,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12,
          }}
        >
          {application.sourceUrl ? (
            <a
              href={application.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              {...stopDrag}
              onClick={(e) => e.stopPropagation()}
            >
              <LinkOutlined /> Job posting
            </a>
          ) : (
            <span />
          )}
          {application.matchScore != null && (
            <Tag color={matchColor(application.matchScore)} style={{ margin: 0 }}>
              {application.matchScore}% match
            </Tag>
          )}
        </div>
      )}
    </Card>
  );
};

// Floating copy shown under the cursor while dragging
export const ApplicationCardPreview = ({ application }) => (
  <CardContent application={application} overlay />
);

// Sortable card used inside the columns
export const ApplicationCard = memo(({ application, onDeleted, onOpen }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: application.id,
    data: { type: 'application', status: application.status },
  });

  const handleDelete = () => {
    modal.confirm({
      title: 'Delete this application?',
      content: `${application.role} at ${application.company}`,
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await applicationApi.remove(application.id);
          message.success('Deleted');
          onDeleted(application.id);
        } catch (err) {
          message.error(err.response?.data?.error || 'Failed to delete');
        }
      },
    });
  };

  const handleOpen = onOpen ? () => onOpen(application) : undefined;

  // Enter opens the card; Space (and arrows while dragging) go to dnd-kit
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && handleOpen && !isDragging) {
      e.preventDefault();
      handleOpen();
      return;
    }
    listeners?.onKeyDown?.(e);
  };

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onKeyDown={handleKeyDown}
      onClick={handleOpen}
      aria-label={`${application.role} at ${application.company}. Press Enter to open, Space to move.`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.35 : 1,
        cursor: 'grab',
        marginBottom: 10,
        touchAction: 'manipulation',
        borderRadius: 8,
      }}
    >
      <CardContent application={application} onDelete={handleDelete} onEdit={handleOpen} />
    </div>
  );
});

ApplicationCard.displayName = 'ApplicationCard';
