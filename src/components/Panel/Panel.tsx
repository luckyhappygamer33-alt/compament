import {
  Children,
  isValidElement,
  type ReactNode,
  useId,
  useState,
} from "react";

import TabContainer, {
  type TabContainerProps,
} from "./../TabContainer/TabContainer";

import "./Panel.css";

interface PanelProps {
  side: "left" | "right";
  children: ReactNode;
}

export default function Panel({ side, children }: PanelProps) {
  const panelId = useId();

  const tabs = Children.toArray(children).filter(
    (child): child is React.ReactElement<TabContainerProps> =>
      isValidElement<TabContainerProps>(child) && child.type === TabContainer,
  );

  const [activeTabId, setActiveTabId] = useState<string | null>(null);

  const activeTab = tabs.find((tab) => tab.props.id === activeTabId) ?? tabs[0];

  if (!activeTab) return null;

  const hasMultipleTabs = tabs.length > 1;

  return (
    <div className={`floating-panel panel--${side}`}>
      <div className="panel-header panel-container-header">
        {hasMultipleTabs ? (
          <div className="panel-tabs" role="tablist" aria-label="Panel tabs">
            {tabs.map((tab, index) => {
              const { id, label } = tab.props;
              const active = id === activeTab.props.id;

              return (
                <button
                  key={id}
                  id={`${panelId}-tab-${id}`}
                  type="button"
                  role="tab"
                  className={`panel-tab${active ? " active" : ""}`}
                  aria-selected={active}
                  aria-controls={`${panelId}-content-${id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveTabId(id)}
                  onKeyDown={(event) => {
                    let nextIndex: number;

                    switch (event.key) {
                      case "ArrowRight":
                        nextIndex = (index + 1) % tabs.length;
                        break;
                      case "ArrowLeft":
                        nextIndex = (index - 1 + tabs.length) % tabs.length;
                        break;
                      case "Home":
                        nextIndex = 0;
                        break;
                      case "End":
                        nextIndex = tabs.length - 1;
                        break;
                      default:
                        return;
                    }

                    event.preventDefault();

                    setActiveTabId(tabs[nextIndex].props.id);

                    const tabButtons =
                      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                        '[role="tab"]',
                      );

                    tabButtons?.[nextIndex]?.focus();
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        ) : (
          <span>{activeTab.props.label}</span>
        )}

        {activeTab.props.headerActions && (
          <div className="panel-header-actions">
            {activeTab.props.headerActions}
          </div>
        )}
      </div>

      {tabs.map((tab) => {
        const { id } = tab.props;
        const active = id === activeTab.props.id;

        return (
          <div
            key={id}
            id={`${panelId}-content-${id}`}
            className="panel-tab-content"
            hidden={!active}
            role={hasMultipleTabs ? "tabpanel" : undefined}
            aria-labelledby={
              hasMultipleTabs ? `${panelId}-tab-${id}` : undefined
            }
          >
            {tab}
          </div>
        );
      })}
    </div>
  );
}
