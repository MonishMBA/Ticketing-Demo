import { SLAStatus, TicketStatus } from "@/data/mockData";
import { Badge } from "@/components/ui/badge";

export function SLABadge({ status }: { status: SLAStatus }) {
  const variant = status === "On-Time" ? "slaOntime" : status === "Approaching" ? "slaApproaching" : "slaBreached";
  return <Badge variant={variant}>{status}</Badge>;
}

export function StatusBadge({ status }: { status: TicketStatus }) {
  const variant = status === "Pending" ? "statusPending" : status === "In Progress" ? "statusInprogress" : "statusCompleted";
  return <Badge variant={variant}>{status}</Badge>;
}
