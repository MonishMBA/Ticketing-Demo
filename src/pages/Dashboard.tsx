import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useTickets } from "@/context/TicketContext";
import { useProjects } from "@/context/ProjectContext";
import { users, getUserById } from "@/data/mockData";
import { SLABadge, StatusBadge } from "@/components/TicketBadges";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TicketCheck, AlertTriangle, Clock, CheckCircle2, Plus, Search } from "lucide-react";

export default function Dashboard() {
  const { currentUser, isManager } = useAuth();
  const { tickets } = useTickets();
  const { activeProjects, getProjectById } = useProjects();
  const navigate = useNavigate();
  const [projectFilter, setProjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [slaFilter, setSlaFilter] = useState("all");
  const [userFilter, setUserFilter] = useState("all");
  const [search, setSearch] = useState("");

  const activeProjectIds = useMemo(() => new Set(activeProjects.map((p) => p.id)), [activeProjects]);

  const filteredTickets = useMemo(() => {
    let result = tickets.filter((t) => activeProjectIds.has(t.projectId));
    if (!isManager) result = result.filter((t) => t.assigneeIds.includes(currentUser?.id || ""));
    if (projectFilter !== "all") result = result.filter((t) => t.projectId === projectFilter);
    if (statusFilter !== "all") result = result.filter((t) => t.status === statusFilter);
    if (slaFilter !== "all") result = result.filter((t) => t.slaStatus === slaFilter);
    if (isManager && userFilter !== "all") result = result.filter((t) => t.assigneeIds.includes(userFilter));
    if (search) result = result.filter((t) => t.title.toLowerCase().includes(search.toLowerCase()) || t.key.toLowerCase().includes(search.toLowerCase()));
    return result;
  }, [tickets, projectFilter, statusFilter, slaFilter, userFilter, search, isManager, currentUser, activeProjectIds]);

  const stats = useMemo(() => {
    let base = tickets.filter((t) => activeProjectIds.has(t.projectId));
    if (!isManager) base = base.filter((t) => t.assigneeIds.includes(currentUser?.id || ""));
    return {
      total: base.length,
      pending: base.filter((t) => t.status === "Pending").length,
      inProgress: base.filter((t) => t.status === "In Progress").length,
      breached: base.filter((t) => t.slaStatus === "Breached").length,
    };
  }, [tickets, isManager, currentUser, activeProjectIds]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">{isManager ? "Manager view — all tickets" : "Your assigned tickets"}</p>
        </div>
        <Button onClick={() => navigate("/tickets/new")}><Plus className="h-4 w-4 mr-1" /> New Ticket</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4 flex items-center gap-3"><TicketCheck className="h-8 w-8 text-primary" /><div><p className="text-2xl font-bold">{stats.total}</p><p className="text-xs text-muted-foreground">Total</p></div></CardContent></Card>
        <Card><CardContent className="pt-4 flex items-center gap-3"><Clock className="h-8 w-8 text-status-pending" /><div><p className="text-2xl font-bold">{stats.pending}</p><p className="text-xs text-muted-foreground">Pending</p></div></CardContent></Card>
        <Card><CardContent className="pt-4 flex items-center gap-3"><CheckCircle2 className="h-8 w-8 text-status-inprogress" /><div><p className="text-2xl font-bold">{stats.inProgress}</p><p className="text-xs text-muted-foreground">In Progress</p></div></CardContent></Card>
        <Card><CardContent className="pt-4 flex items-center gap-3"><AlertTriangle className="h-8 w-8 text-sla-breached" /><div><p className="text-2xl font-bold">{stats.breached}</p><p className="text-xs text-muted-foreground">SLA Breached</p></div></CardContent></Card>
      </div>

      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-3">
            {isManager && (
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search tickets..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            )}
            <Select value={projectFilter} onValueChange={setProjectFilter}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Project" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                {activeProjects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={slaFilter} onValueChange={setSlaFilter}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="SLA" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All SLA</SelectItem>
                <SelectItem value="On-Time">On-Time</SelectItem>
                <SelectItem value="Approaching">Approaching</SelectItem>
                <SelectItem value="Breached">Breached</SelectItem>
              </SelectContent>
            </Select>
            {isManager && (
              <Select value={userFilter} onValueChange={setUserFilter}>
                <SelectTrigger className="w-[160px]"><SelectValue placeholder="Assignee" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Key</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Title</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Project</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Assignees</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Due Date</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">SLA</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.length === 0 && (
                  <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No tickets found</td></tr>
                )}
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="border-b hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => navigate(`/tickets/${ticket.id}`)}>
                    <td className="p-3 font-mono text-xs text-muted-foreground">{ticket.key}</td>
                    <td className="p-3 font-medium">{ticket.title}</td>
                    <td className="p-3 text-muted-foreground">{getProjectById(ticket.projectId)?.name}</td>
                    <td className="p-3"><StatusBadge status={ticket.status} /></td>
                    <td className="p-3">
                      <div className="flex -space-x-1">
                        {ticket.assigneeIds.map((id) => {
                          const u = getUserById(id);
                          return u ? (
                            <div key={id} className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-medium border-2 border-card" title={u.name}>{u.avatar}</div>
                          ) : null;
                        })}
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground text-xs">{ticket.dueDate}</td>
                    <td className="p-3"><SLABadge status={ticket.slaStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
