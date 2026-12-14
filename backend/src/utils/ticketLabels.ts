export type StatusValue = "OPEN" | "PENDING" | "RESOLVED" | "CLOSED";
export type PriorityValue = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

// These words appear in the ticket history, for example "Status changed to Resolved".
// If your React app uses different words, change them here.
export const STATUS_LABELS: Record<StatusValue, string> = {
  OPEN: "Open",
  PENDING: "Pending",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export const PRIORITY_LABELS: Record<PriorityValue, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};