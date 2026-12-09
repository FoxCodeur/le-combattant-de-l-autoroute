import React from "react";
import { getStatLabel } from "../../utils/statLabels";
import enduranceUp from "../../assets/images/endurance-up.png";
import enduranceDown from "../../assets/images/endurance-down.png";
import habileteUp from "../../assets/images/habilete-up.png";
import habileteDown from "../../assets/images/habilete-down.png";
import chanceUp from "../../assets/images/chance-up.png";
import chanceDown from "../../assets/images/chance-down.png";
import blindageUp from "../../assets/images/blindage-up.png";
import blindageDown from "../../assets/images/blindage-down.png";
import "./StatChangeNotification.scss";

const STAT_ICONS = {
  endurance: { up: enduranceUp, down: enduranceDown },
  habilete: { up: habileteUp, down: habileteDown },
  chance: { up: chanceUp, down: chanceDown },
  blindage: { up: blindageUp, down: blindageDown },
};

export default function StatChangeNotification({ notifications }) {
  if (!notifications.length) return null;
  return (
    <div className="stat-change-notification" aria-live="polite">
      {notifications.map((notif) => {
        const type = getStatLabel(notif.type);
        const isPositive = notif.value >= 0;
        const iconSet = STAT_ICONS[notif.type];
        const icon = iconSet ? (isPositive ? iconSet.up : iconSet.down) : notif.icon;
        const hasRange =
          typeof notif.old === "number" && typeof notif.new === "number";
        return (
          <div
            key={notif.id}
            className={`notif notif-${String(notif.type || "")
              .toLowerCase()
              .replace(/_/g, "-")} ${
              isPositive ? "notif-up" : "notif-down"
            }${notif.leaving ? " leaving" : ""}`}
          >
            {icon ? (
              <img src={icon} alt="" className="notif-icon" aria-hidden="true" />
            ) : null}
            <span className="notif-value">
              {notif.value > 0 ? `+${notif.value}` : notif.value}
            </span>
            <span className="notif-main">
              <span className="notif-label">{type}</span>
              {hasRange ? (
                <span className="notif-range">
                  {notif.old} → {notif.new}
                </span>
              ) : null}
            </span>
          </div>
        );
      })}
    </div>
  );
}