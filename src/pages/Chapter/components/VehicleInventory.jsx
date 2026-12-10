import React from "react";
import roquetteImg from "../../../assets/images/roquette.webp";
import clousImg from "../../../assets/images/clous.webp";
// import huileImg from "../../../assets/images/huile.webp";
import bidonEssenceImg from "../../../assets/images/bidon_Essence.webp";
import roueSecoursImg from "../../../assets/images/roue_De_Secours.webp";
import surcompresseurImg from "../../../assets/images/surcompresseur.webp";

// ============================================================
// VehicleInventory — inventaire véhicule (roquette, clous,
// bidon d'essence, roue de secours, surcompresseur) affiché
// sous le portrait de l'Interceptor.
// Extrait de Chapter.jsx (VEHICLE_ITEMS + VehicleItemStatus +
// renderVehicleInventory) sans changement de rendu ni de données.
// ============================================================

// Mapping pour l'affichage
const VEHICLE_ITEMS = [
  {
    key: "roquette",
    label: "Roquette",
    image: roquetteImg,
    source: "interceptor",
  },
  {
    key: "clous",
    label: "Clous",
    image: clousImg,
    source: "interceptor",
  },
  // {
  //   key: "huile",
  //   label: "Huile",
  //   image: huileImg,
  //   source: "interceptor",
  // },
  {
    key: "bidon_Essence",
    label: "Bidon d'essence",
    image: bidonEssenceImg,
    source: "accessoires",
  },
  {
    key: "roue_De_Secours",
    label: "Roue de secours",
    image: roueSecoursImg,
    source: "accessoires",
  },
  {
    key: "surcompresseur",
    label: "Surcompresseur",
    image: surcompresseurImg,
    source: "accessoires",
  },
];

// Composant d'affichage avec infobulle personnalisée
const VehicleItemStatus = ({ label, value, icon }) => (
  <div className="vehicle-item-status">
    <span className="tooltip">
      <img src={icon} alt={label} className="vehicle-item-icon" />
      <span className="tooltiptext">{label}</span>
    </span>
    <span className="vehicle-item-value">{value}</span>
  </div>
);

const VehicleInventory = ({ characterData }) => (
  <div className="vehicle-inventory-block">
    <div className="vehicle-inventory-row">
      {VEHICLE_ITEMS.slice(0, 3).map((item) => (
        <VehicleItemStatus
          key={item.key}
          label={item.label}
          value={characterData?.[item.source]?.[item.key] ?? 0}
          icon={item.image}
        />
      ))}
    </div>
    <div className="vehicle-inventory-row">
      {VEHICLE_ITEMS.slice(3, 5).map((item) => (
        <VehicleItemStatus
          key={item.key}
          label={item.label}
          value={characterData?.[item.source]?.[item.key] ?? 0}
          icon={item.image}
        />
      ))}
    </div>
  </div>
);

export default VehicleInventory;
