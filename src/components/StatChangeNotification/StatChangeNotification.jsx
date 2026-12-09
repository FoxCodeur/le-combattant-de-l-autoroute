import React from "react";
import { getStatLabel } from "../../utils/statLabels";
import "./StatChangeNotification.scss";

export default function StatChangeNotification({ notifications }) {
  if (!notifications.length) return null;
  return (
    <div className="stat-change-notification">
      {notifications.map((notif) => {
        // Libellé propre (ex. « Trousse de secours ») au lieu de la clé brute
        const type = getStatLabel(notif.type);
        const isPositive = notif.value >= 0;
        return (
          <div
            key={notif.id}
            className={`notif notif-${notif.type.toLowerCase()} ${
              isPositive ? "notif-up" : "notif-down"
            }${notif.leaving ? " leaving" : ""}`}
          >
            <span className="stat-text">
              {isPositive ? "+" : ""}
              {notif.value} {type}
            </span>
          </div>
        );
      })}
    </div>
  );
}
