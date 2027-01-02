// Facts row icons (owner 2027-01-02: "make sure the icons all don't have radius"): thin line icons drawn only with
// straight lines and square corners, no rounded corners or curves, on the same 24px grid as lucide. Size, stroke
// width, colour and square line ends come from stats-row.module.css.
import type { ComponentType } from "react";

type IconProps = { className?: string };

function squareIcon(paths: string[]): ComponentType<IconProps> {
  function SquareIcon({ className }: IconProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="square"
        strokeLinejoin="miter"
        className={className}
        aria-hidden="true"
      >
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    );
  }
  return SquareIcon;
}

export const FactPriceIcon = squareIcon(["M2 6h20v12H2z", "M10 10h4v4h-4z", "M5 9v0", "M19 15v0"]);
export const FactApartmentIcon = squareIcon(["M5 2h14v20H5z", "M9 6h1", "M14 6h1", "M9 10h1", "M14 10h1", "M9 14h1", "M14 14h1", "M10 18h4v4h-4z"]);
export const FactHouseIcon = squareIcon(["M3 11 12 3l9 8", "M5 9v12h14V9", "M10 15h4v6h-4z"]);
export const FactBedIcon = squareIcon(["M2 4v16", "M2 9h20v11", "M2 16h20", "M5 9V6h6v3"]);
export const FactBathIcon = squareIcon(["M2 12h20v4H2z", "M4 16v4h16v-4", "M6 12V4h4v2", "M6 20v2", "M18 20v2"]);
export const FactSizeIcon = squareIcon(["M11 19H5v-6", "M13 5h6v6", "M19 5 5 19"]);
export const FactParkingIcon = squareIcon(["M3 11 5 5h14l2 6", "M3 11h18v6H3z", "M5 17v3h3v-3", "M16 17v3h3v-3", "M6 14h2", "M16 14h2"]);
export const FactBalconyIcon = squareIcon(["M8 3h8v9H8z", "M3 12h18", "M3 21h18", "M3 12v9", "M7 12v9", "M12 12v9", "M17 12v9", "M21 12v9"]);
export const FactFloorPlansIcon = squareIcon(["M3 3h7v18H3z", "M14 3h7v7h-7z", "M14 14h7v7h-7z"]);
export const FactEvIcon = squareIcon(["M13 2 4 14h7l-1 8 10-12h-7z"]);
export const FactFloorsIcon = squareIcon(["M3 4h18v4H3z", "M3 10h18v4H3z", "M3 16h18v4H3z"]);
export const FactUnitsIcon = squareIcon(["M3 3h8v8H3z", "M13 3h8v8h-8z", "M3 13h8v8H3z", "M13 13h8v8h-8z"]);
export const FactCalendarIcon = squareIcon(["M3 5h18v16H3z", "M3 10h18", "M8 3v4", "M16 3v4"]);
export const FactLocationIcon = squareIcon(["M12 22 5 12V3h14v9z", "M10 6h4v4h-4z"]);
export const FactDocumentIcon = squareIcon(["M5 2h10l4 4v16H5z", "M15 2v4h4", "M8 11h8", "M8 15h8"]);
export const FactAvailableIcon = squareIcon(["M3 3h18v18H3z", "M7 12l3 3 7-7"]);
export const FactViewIcon = squareIcon(["M3 5h18v14H3z", "M3 12h18", "M12 5v14"]);
export const FactAspectIcon = squareIcon(["M12 2v20", "M2 12h20", "M12 5l3 7-3 7-3-7z"]);
export const FactFurnishingIcon = squareIcon(["M4 10V6h16v4", "M2 10h20v7H2z", "M4 17v3", "M20 17v3"]);
export const FactKeyIcon = squareIcon(["M2 9h8v6H2z", "M10 12h12", "M18 12v4", "M21 12v3"]);
export const FactDoorIcon = squareIcon(["M5 21V3h14v18", "M3 21h18", "M14 12h1"]);
export const FactCornerIcon = squareIcon(["M3 21V3h18", "M3 3h8v8H3z"]);
export const FactGenericIcon = squareIcon(["M4 4h16v16H4z", "M4 10h16", "M10 10v10"]);

/** Facts row icon for each fact; anything not listed gets FactGenericIcon. Beds and Baths keep their original
 * icons (owner 2027-01-02: "Bath is fine. Beds is fine"), see FACTS_ROW_KEEP_ORIGINAL. */
export const FACTS_ROW_KEEP_ORIGINAL = ["Beds", "Baths"];
export const FACTS_ROW_SQUARE_ICON: Record<string, ComponentType<IconProps>> = {
  "Price range": FactPriceIcon,
  "Property type": FactApartmentIcon,
  SqFt: FactSizeIcon,
  Parking: FactParkingIcon,
  "Carpark levels": FactParkingIcon,
  Balcony: FactBalconyIcon,
  "Floor plans": FactFloorPlansIcon,
  "EV charging": FactEvIcon,
  Floors: FactFloorsIcon,
  "Total Units": FactUnitsIcon,
  "Units sold": FactUnitsIcon,
  "Units available": FactAvailableIcon,
  "Move in": FactCalendarIcon,
  "Sales started": FactCalendarIcon,
  District: FactLocationIcon,
  Address: FactLocationIcon,
  Area: FactLocationIcon,
  Ownership: FactDocumentIcon,
  Incentives: FactDocumentIcon,
  "Avg floor area": FactSizeIcon,
  "Avg unit price": FactPriceIcon,
};
