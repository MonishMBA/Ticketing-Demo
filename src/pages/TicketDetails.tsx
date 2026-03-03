import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useTickets } from "@/context/TicketContext";
import { useProjects } from "@/context/ProjectContext";
import { getUserById } from "@/data/mockData";
import { SLABadge, StatusBadge } from "@/components/TicketBadges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Paperclip, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import type { TicketStatus } from "@/data/mockData";

export default function TicketDetails() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const { currentUser, isManager } = useAuth();
  const { tickets, updateTicketStatus, deleteTicket } = useTickets();
  const { getProjectById } = useProjects();

  const ticket = tickets.find((t) => t.id === ticketId);
  const subTickets = tickets.filter((t) => t.parentTicketId === ticketId);
  const parentTicket = ticket?.parentTicketId ? tickets.find((t) => t.id === ticket.parentTicketId) : null;
  const project = ticket ? getProjectById(ticket.projectId) : null;

  if (!ticket) return <div className="p-8 text-center text-muted-foreground">Ticket not found</div>;

  const isAssigned = ticket.assigneeIds.includes(currentUser?.id || "");
  const canEditStatus = isAssigned || isManager;
  const hasPendingSubs = subTickets.some((s) => s.status !== "Completed");

  const handleStatusChange = (status: string) => {
    if (hasPendingSubs && status === "Completed") {
      toast.error("Cannot complete: sub-tickets are still pending");
      return;
    }
    updateTicketStatus(ticket.id, status as TicketStatus);
    toast.success(`Status updated to ${status}`);
  };

  const handleDelete = () => {
    deleteTicket(ticket.id);
    toast.success("Ticket deleted");
    navigate("/dashboard");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}><ArrowLeft className="h-4 w-4" /></Button>
        <span className="text-sm font-mono text-muted-foreground">{ticket.key}</span>
        <div className="ml-auto flex gap-2">
          {canEditStatus && (
            <Select value={ticket.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          )}
          {isManager && (
            <Button variant="destructive" size="icon" onClick={handleDelete}><Trash2 className="h-4 w-4" /></Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-xl">{ticket.title}</CardTitle>
              {parentTicket && (
                <p className="text-sm text-muted-foreground mt-1">
                  Sub-ticket of{" "}
                  <button className="text-primary hover:underline" onClick={() => navigate(`/tickets/${parentTicket.id}`)}>
                    {parentTicket.key}
                  </button>
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <StatusBadge status={ticket.status} />
              <SLABadge status={ticket.slaStatus} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Description</h3>
            <p className="text-sm">{ticket.description}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Project</h3>
              <button className="text-sm text-primary hover:underline" onClick={() => navigate(`/projects/${ticket.projectId}`)}>{project?.name}</button>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">SLA</h3>
              <p className="text-sm">{ticket.slaHours}h</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Due Date</h3>
              <p className="text-sm">{ticket.dueDate}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Created</h3>
              <p className="text-sm">{ticket.createdAt}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Assignees</h3>
            <div className="flex flex-wrap gap-2">
              {ticket.assigneeIds.map((id) => {
                const u = getUserById(id);
                return u ? (
                  <div key={id} className="flex items-center gap-2 bg-secondary rounded-full pl-1 pr-3 py-1">
                    <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-medium">{u.avatar}</div>
                    <span className="text-sm">{u.name}</span>
                  </div>
                ) : null;
              })}
            </div>
          </div>

          {ticket.attachments.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Attachments</h3>
              <div className="flex flex-wrap gap-2">
                {ticket.attachments.map((a, i) => (
                  <div key={i} className="flex items-center gap-1.5 bg-secondary rounded-md px-3 py-1.5 text-sm">
                    <Paperclip className="h-3 w-3" />{a}
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTickets.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-sm font-medium text-muted-foreground">Sub-Tickets</h3>
                {hasPendingSubs && (
                  <Badge variant="slaApproaching" className="text-[10px]">
                    <AlertCircle className="h-3 w-3 mr-1" /> Waiting for sub-tickets
                  </Badge>
                )}
              </div>
              <div className="space-y-2">
                {subTickets.map((sub) => (
                  <Card key={sub.id} className="cursor-pointer hover:shadow-sm transition-shadow" onClick={() => navigate(`/tickets/${sub.id}`)}>
                    <CardContent className="p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {sub.status === "Completed" ? <CheckCircle2 className="h-4 w-4 text-status-completed" /> : <AlertCircle className="h-4 w-4 text-status-pending" />}
                        <span className="text-xs font-mono text-muted-foreground">{sub.key}</span>
                        <span className="text-sm">{sub.title}</span>
                      </div>
                      <div className="flex gap-2">
                        <StatusBadge status={sub.status} />
                        <SLABadge status={sub.slaStatus} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
