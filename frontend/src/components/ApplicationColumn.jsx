import { useMemo } from 'react';
import { Button, Tooltip, theme } from 'antd';
import { InboxOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ApplicationCard } from './ApplicationCard.jsx';
import { STATUS_BY_KEY } from '../constants/applicationStatus.js';

const FALLBACK_COLOR = '#8c8c8c';
const COLUMN_BG = '#eceef4';

// Append an alpha channel to a 6-digit hex color, e.g. tint('#1677ff', 0.1)
const tint = (hex, alpha) =>
  `${hex}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;

const CountPill = ({ count, color }) => (
  <span
    style={{
      minWidth: 24,
      padding: '0 8px',
      lineHeight: '20px',
      borderRadius: 10,
      fontSize: 12,
      fontWeight: 600,
      textAlign: 'center',
      color,
      background: tint(color, 0.12),
    }}
  >
    {count}
  </span>
);

export const ApplicationColumn = ({
  status,
  label,
  applications,
  onCardDeleted,
  onCardOpen,
  collapsed = false,
  onToggleCollapse,
  emptyText = 'No applications yet',
}) => {
  const { token } = theme.useToken();
  const config = STATUS_BY_KEY[status];
  const color = config?.color ?? FALLBACK_COLOR;
  const title = label ?? config?.label ?? status;

  // The droppable id IS the status, so the board knows which column a card landed in.
  // Collapsed columns stay droppable, so cards can still be dragged onto them.
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: { type: 'column', status },
  });

  const itemIds = useMemo(() => applications.map((a) => a.id), [applications]);
  const count = applications.length;

  const shell = {
    display: 'flex',
    flexDirection: 'column',
    background: isOver && collapsed ? tint(color, 0.1) : COLUMN_BG,
    borderRadius: token.borderRadiusLG,
    borderTop: `3px solid ${color}`,
    maxHeight: 'calc(100vh - 260px)',
    transition: 'background 0.15s ease',
  };

  // Collapsed: a narrow vertical strip with the title and count
  if (collapsed) {
    return (
      <section
        ref={setNodeRef}
        aria-label={`${title} column (collapsed), ${count} applications`}
        style={{ ...shell, flex: '0 0 48px', alignItems: 'center', gap: 12, paddingBlock: 10 }}
      >
        <Tooltip title={`Expand ${title}`} placement="right">
          <Button type="text" size="small" icon={<RightOutlined />} onClick={onToggleCollapse} aria-label={`Expand ${title}`} />
        </Tooltip>
        <CountPill count={count} color={color} />
        <span
          style={{
            writingMode: 'vertical-rl',
            fontWeight: 600,
            fontSize: 13,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
            color: token.colorTextSecondary,
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </span>
      </section>
    );
  }

  return (
    <section
      aria-label={`${title} column, ${count} application${count === 1 ? '' : 's'}`}
      style={{ ...shell, flex: '1 0 280px', maxWidth: 360 }}
    >
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 8px 8px 14px',
        }}
      >
        <span
          style={{
            flex: 1,
            fontWeight: 600,
            fontSize: 13,
            color: token.colorText,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </span>
        <CountPill count={count} color={color} />
        {onToggleCollapse && (
          <Tooltip title="Collapse">
            <Button type="text" size="small" icon={<LeftOutlined />} onClick={onToggleCollapse} aria-label={`Collapse ${title}`} />
          </Tooltip>
        )}
      </header>

      {/* Droppable card list */}
      <div
        ref={setNodeRef}
        style={{
          flex: 1,
          minHeight: 160,
          overflowY: 'auto',
          margin: '0 6px 6px',
          padding: 6,
          borderRadius: token.borderRadius,
          border: `2px dashed ${isOver ? color : 'transparent'}`,
          background: isOver ? tint(color, 0.08) : 'transparent',
          transition: 'background 0.15s ease, border-color 0.15s ease',
        }}
      >
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          {count === 0 ? (
            <div
              style={{
                minHeight: 140,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                color: isOver ? color : token.colorTextQuaternary,
                fontSize: 12,
                transition: 'color 0.15s ease',
                pointerEvents: 'none', // Let drops pass through to the droppable parent
                userSelect: 'none',
              }}
            >
              <InboxOutlined style={{ fontSize: 22 }} />
              {isOver ? 'Release to move here' : emptyText}
            </div>
          ) : (
            applications.map((app) => (
              <ApplicationCard key={app.id} application={app} onDeleted={onCardDeleted} onOpen={onCardOpen} />
            ))
          )}
        </SortableContext>
      </div>
    </section>
  );
};
