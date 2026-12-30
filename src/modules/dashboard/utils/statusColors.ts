import * as React from "react";

interface IStatusColors {
  color: string;
  bgColor: string;
  borderColor?: string;
}

// Status colours shared by the dashboard table and the Request Info badge.
export const STATUS_COLORS = {
  pendingManager: { color: "#a16207", bgColor: "#fef3c7" },
  pendingCeo: { color: "#5b5bd6", bgColor: "#ecebff" },
  rejectedManager: { color: "#c2410c", bgColor: "#ffedd5" },
  rejectedCeo: { color: "#b42318", bgColor: "#fee4e2" },
  onHold: { color: "#d4ac0d", bgColor: "#fff3b0" },
  scheduled: { color: "#2471a3", bgColor: "#c3daec" },
  cancelled: { color: "#ef0a07", bgColor: "#fcd6d5" },
  completed: { color: "#229954", bgColor: "#d0f5e0" },
  partiallyPaid: {
    color: "#233447",
    bgColor: "#d8f6f5",
    borderColor: "#77dcda",
  },
  toBePaid: { color: "#ca6f1e", bgColor: "#f9e3d0" },
  unknown: { color: "#6b7280", bgColor: "#f3f4f6" },
};

// Request Info words some statuses differently from the table.
const COLORS_BY_BADGE_TEXT: { [text: string]: IStatusColors } = {
  "Pending with CEO": STATUS_COLORS.pendingCeo,
  "Rejected by CEO": STATUS_COLORS.rejectedCeo,
  "Partially Paid": STATUS_COLORS.partiallyPaid,
  "Payment On Hold": STATUS_COLORS.onHold,
  "Payment Cancelled": STATUS_COLORS.cancelled,
  "Pending for Payment": STATUS_COLORS.toBePaid,
  "Payment Completed": STATUS_COLORS.completed,
};

// Returns the inline style for the Request Info status badge.
export const getStatusBadgeStyle = (text: string): React.CSSProperties => {
  // Covers both "Scheduled" and "Scheduled On <date>".
  const colors: IStatusColors = text.startsWith("Scheduled")
    ? STATUS_COLORS.scheduled
    : (COLORS_BY_BADGE_TEXT[text] ?? STATUS_COLORS.unknown);

  return {
    color: colors.color,
    backgroundColor: colors.bgColor,
    borderColor: colors.borderColor ?? "transparent",
  };
};
