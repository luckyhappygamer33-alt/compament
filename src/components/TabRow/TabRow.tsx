import { type MouseEvent, type ReactNode, useState } from "react";

import type { LucideIcon } from "lucide-react";

import OverflowLabel from "../OverflowLabel/OverflowLabel";

import "./TabRow.css";

export interface TabRowAction {
  title: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}

interface TabRowProps {
  name: string;
  subtitle?: string;
  active: boolean;
  visual: ReactNode;
  actions: TabRowAction[];
  compact?: boolean;
  disabled?: boolean;
  onSelect: (event: MouseEvent<HTMLDivElement>) => void;
  onRename?: (name: string) => void;
}

export default function TabRowProps({
  name,
  subtitle,
  active,
  visual,
  actions,
  compact = false,
  disabled = false,
  onSelect,
  onRename,
}: TabRowProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState("");

  function finishRenaming() {
    const value = draftName.trim();

    if (value) onRename?.(value);

    setEditing(false);
  }

  return (
    <div
      className={`tab-row${active ? " active" : ""}`}
      data-compact={compact}
      data-disabled={disabled}
      onClick={(event) => {
        if (!disabled) onSelect(event);
      }}
    >
      {visual}

      <div className="tab-row-info">
        {editing && onRename ? (
          <input
            autoFocus
            className="tab-row-name-input"
            aria-label={`Rename ${name}`}
            value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            onClick={(event) => event.stopPropagation()}
            onDoubleClick={(event) => event.stopPropagation()}
            onBlur={finishRenaming}
            onKeyDown={(event) => {
              event.stopPropagation();

              if (event.key === "Enter") {
                event.currentTarget.blur();
              }

              if (event.key === "Escape") {
                setEditing(false);
              }
            }}
          />
        ) : (
          <span
            className="tab-row-name"
            onDoubleClick={(event) => {
              if (!onRename || disabled) return;

              event.stopPropagation();
              setDraftName(name);
              setEditing(true);
            }}
          >
            <OverflowLabel text={name} className="tab-row-name" />
          </span>
        )}

        <div className="tab-row-btn-group">
          {subtitle && (
            <span className="tab-row-subtitle" title={subtitle}>
              {subtitle}
            </span>
          )}
          {actions.map((action) => {
            const Icon = action.icon;

            return (
              <button
                key={action.title}
                type="button"
                title={action.title}
                aria-label={action.title}
                className={action.danger ? "btn-delete" : undefined}
                disabled={disabled || action.disabled}
                onClick={(event) => {
                  event.stopPropagation();
                  action.onClick();
                }}
              >
                <Icon size={13} strokeWidth={2} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
