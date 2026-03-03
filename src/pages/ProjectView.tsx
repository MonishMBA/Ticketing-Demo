import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useTickets } from "@/context/TicketContext";
import { useProjects } from "@/context/ProjectContext";
import { users, getUserById } from "@/data/mockData";
import { SLABadge, StatusBadge } from "@/components/TicketBadges";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, Plus, Settings, Archive, RotateCcw, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function ProjectView() {
  const { projectId } = useParams();
  const { tickets } = useTickets();
  const { getProjectById, updateProject, closeProject, reopenProject } = useProjects();
  const { isManager } = useAuth();
  const navigate = useNavigate();
  const project = getProjectById(projectId || "");
  const [statusFilter, setStatusFilter] = useState("all");
  const [slaFilter, setSlaFilter] = useState("all");
  const [userFilter, setUserFilter] = useState("all");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editName, setEditName] = useState("");
  const [editKey, setEditKey] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const projectTickets = useMemo(() => {
    let result = tickets.filter((t) => t.projectId === projectId);
    if (statusFilter !== "all") result = result.filter((t) => t.status === statusFilter);
    if (slaFilter !== "all") result = result.filter((t) => t.slaStatus === slaFilter);
    if (userFilter !== "all") result = result.filter((t) => t.assigneeIds.includes(userFilter));
    return result;
  }, [tickets, projectId, statusFilter, slaFilter, userFilter]);

  if (!project) return <div className="p-8 text-center text-muted-foreground">Project not found</div>;

  const isClosed = project.status === "closed";

  const openEditDialog = () => {
    setEditName(project.name);
    setEditKey(project.key);
    setEditDesc(project.description);
    setShowEditDialog(true);
  };

  const handleSaveEdit = () => {
    if (!editName || !editKey) {
      toast.error("Name and key are required");
      return;
    }
    updateProject(project.id, { name: editName, key: editKey.toUpperCase(), description: editDesc });
    setShowEditDialog(false);
    toast.success("Project updated");
  };

  const handleClose = () => {
    closeProject(project.id);
    toast.success("Project closed");
  };

  const handleReopen = () => {
    reopenProject(project.id);
    toast.success("Project reopened");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}><ArrowLeft className="h-4 w-4" /></Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{project.name}</h1>
            {isClosed && (
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border">Closed</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{project.description}</p>
        </div>
        <div className="flex gap-2">
          {isManager && (
            <>
              <Button variant="outline" size="sm" onClick={openEditDialog}>
                <Settings className="h-4 w-4 mr-1" /> Edit
              </Button>
              {isClosed ? (
                <Button variant="outline" size="sm" onClick={handleReopen}>
                  <RotateCcw className="h-4 w-4 mr-1" /> Reopen
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={handleClose} className="text-destructive hover:text-destructive">
                  <Archive className="h-4 w-4 mr-1" /> Close
                </Button>
              )}
            </>
          )}
          {!isClosed && (
            <Button onClick={() => navigate("/tickets/new")}><Plus className="h-4 w-4 mr-1" /> New Ticket</Button>
          )}
        </div>
      </div>

      {isClosed && (
        <Card className="border-dashed">
          <CardContent className="pt-4 flex items-center gap-3 text-muted-foreground">
            <AlertTriangle className="h-5 w-5" />
            <p className="text-sm">This project is closed. Tickets are read-only and shown for history purposes.</p>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap gap-3">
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
        <Select value={userFilter} onValueChange={setUserFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Assignee" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Users</SelectItem>
            {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3">
        {projectTickets.length === 0 && <p className="text-center text-muted-foreground py-8">No tickets found</p>}
        {projectTickets.map((ticket) => (
          <Card key={ticket.id} className={`cursor-pointer hover:shadow-md transition-shadow ${isClosed ? "opacity-75" : ""}`} onClick={() => navigate(`/tickets/${ticket.id}`)}>
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-muted-foreground">{ticket.key}</span>
                  <StatusBadge status={ticket.status} />
                </div>
                <p className="font-medium truncate">{ticket.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  {ticket.assigneeIds.map((id) => {
                    const u = getUserById(id);
                    return u ? <span key={id} className="text-xs text-muted-foreground">{u.name}</span> : null;
                  })}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <SLABadge status={ticket.slaStatus} />
                <span className="text-xs text-muted-foreground">{ticket.dueDate}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>Project Name *</Label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Project Key *</Label>
              <Input value={editKey} onChange={(e) => setEditKey(e.target.value)} maxLength={5} className="uppercase" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={3} />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
              <Button onClick={handleSaveEdit}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
