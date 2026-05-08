"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FiBell, FiX } from "react-icons/fi";
import "./headerNotifications.css";

export function HeaderNotifications() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const notifications = useMemo(
    () => [
      { id: "n1", title: "Market alert: BTC volatility increased", meta: "2 min ago" },
      { id: "n2", title: "Assembly vote window opens in 45 minutes", meta: "10 min ago" },
      { id: "n3", title: "Reporter queue updated with 6 new briefs", meta: "17 min ago" },
      { id: "n4", title: "Treasury reserve snapshot published", meta: "31 min ago" },
    ],
    [],
  );

  useEffect(() => {
    if (!open) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [open]);

  return (
    <div ref={rootRef} className="headerNotificationsRoot">
      {open ? <button type="button" className="headerNotificationsBackdrop" aria-label="Close notifications" onClick={() => setOpen(false)} /> : null}
      <button
        type="button"
        className="headerNotificationsTrigger"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <FiBell size={15} aria-hidden="true" />
        <span className="headerNotificationsBadge">4</span>
      </button>
      {open ? (
        <div className="headerNotificationsPanel" role="dialog" aria-label="Notifications">
          <div className="headerNotificationsHead">
            <h3>Notifications</h3>
            <button type="button" className="headerNotificationsClose" aria-label="Close notifications" onClick={() => setOpen(false)}>
              <FiX size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="headerNotificationsList">
            {notifications.map((notification) => (
              <article key={notification.id} className="headerNotificationsItem">
                <p className="headerNotificationsItemTitle">{notification.title}</p>
                <p className="headerNotificationsItemMeta">{notification.meta}</p>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
