
import {
  Plus,
  MessageSquare,
  BriefcaseBusiness,
  Bot,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";

function Sidebar({
  onNewChat,
  onAnalyzeClick,
  collapsed,
  onToggle,
  mobileOpen,
  onClose,
  history,
  onSelectChat,
}) {
  const handleSidebarButton = () => {
    if (window.innerWidth <= 800) {
      onClose();
    } else {
      onToggle();
    }
  };

  return (
    <>
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside
        className={`sidebar ${
          collapsed ? "sidebar-collapsed" : ""
        } ${mobileOpen ? "sidebar-mobile-open" : ""}`}
      >
        <div className="sidebar-header">
  {!collapsed && (
    <div className="sidebar-brand">
      <Bot size={25} />
      <span>AI Portfolio</span>
    </div>
  )}

  <button
    className="sidebar-collapse-btn"
    onClick={onToggle}
    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
  >
    {collapsed ? (
      <PanelLeftOpen size={20} />
    ) : (
      <PanelLeftClose size={20} />
    )}
  </button>
</div>

        <div className="sidebar-actions">
          <button className="sidebar-action active" onClick={onNewChat}>
            <Plus size={19} />
            {!collapsed && <span>New chat</span>}
          </button>

          <button className="sidebar-action" onClick={onAnalyzeClick}>
            <BriefcaseBusiness size={19} />
            {!collapsed && <span>Analyze a JD</span>}
          </button>
        </div>

        {!collapsed && (
          <div className="history-section">
            <p className="sidebar-label">RECENT CHATS</p>

            {history.length === 0 ? (
              <p className="empty-history">
                Your conversations will appear here.
              </p>
            ) : (
              history.map((chat) => (
                <button
                  className="history-item"
                  key={chat.id}
                  onClick={() => onSelectChat(chat.id)}
                  title={chat.title}
                >
                  <MessageSquare size={16} />
                  <span>{chat.title}</span>
                </button>
              ))
            )}
          </div>
        )}

        <div className="sidebar-footer">
          <div className="profile-avatar">A</div>

          {!collapsed && (
            <div className="profile-info">
              <strong>User</strong>
              <span>AI Portfolio Assistant</span>
              
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
