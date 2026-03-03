import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTickets } from "@/context/TicketContext";
import { useProjects } from "@/context/ProjectContext";
import { users, tickets as allTickets } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Paperclip } from "lucide-react";
import { toast } from "sonner";

export default function TicketForm() {
  const navigate = useNavigate();
  const { addTicket } = useTickets();
  const { activeProjects } = useProjects();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
  const [parentTicketId, setParentTicketId] = useState("");
  const [slaHours, setSlaHours] = useState("");
  const [dueDate, setDueDate] = useState("");

  const toggleAssignee = (id: string) => {
    setAssigneeIds((prev) => prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !projectId || assigneeIds.length === 0) {
      toast.error("Please fill in required fields");
      return;
    }

    const project = activeProjects.find((p) => p.id === projectId);
    const calculatedDue = dueDate || new Date(Date.now() + (parseInt(slaHours || "48") * 3600000)).toISOString().split("T")[0];

    const ticket = {
      id: `t${Date.now()}`,
      key: `${project?.key || "TIK"}-${Math.floor(Math.random() * 900) + 100}`,
      title,
      description,
      status: "Pending" as const,
      projectId,
      assigneeIds,
      parentTicketId: parentTicketId || undefined,
      slaHours: parseInt(slaHours || "48"),
      dueDate: calculatedDue,
      slaStatus: "On-Time" as const,
      createdAt: new Date().toISOString().split("T")[0],
      attachments: [],
    };

    addTicket(ticket);
    toast.success("Ticket created successfully");
    navigate("/dashboard");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}><ArrowLeft className="h-4 w-4" /></Button>
        <h1 className="text-2xl font-bold">Create Ticket</h1>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ticket title" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="desc">Description</Label>
              <Textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the ticket..." rows={4} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Project *</Label>
                <Select value={projectId} onValueChange={setProjectId}>
                  <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                  <SelectContent>
                    {activeProjects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Parent Ticket (optional)</Label>
                <Select value={parentTicketId} onValueChange={setParentTicketId}>
                  <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {allTickets.filter((t) => !t.parentTicketId).map((t) => <SelectItem key={t.id} value={t.id}>{t.key} — {t.title}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Assign Users *</Label>
              <div className="flex flex-wrap gap-2">
                {users.map((u) => (
                  <button key={u.id} type="button" onClick={() => toggleAssignee(u.id)}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${assigneeIds.includes(u.id) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary text-secondary-foreground border-border hover:bg-accent"}`}>
                    {u.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sla">SLA (hours)</Label>
                <Input id="sla" type="number" value={slaHours} onChange={(e) => setSlaHours(e.target.value)} placeholder="48" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="due">Due Date (auto-calculated if empty)</Label>
                <Input id="due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Attachments</Label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center text-muted-foreground hover:border-primary/50 transition-colors cursor-pointer">
                <Paperclip className="h-6 w-6 mx-auto mb-2" />
                <p className="text-sm">Click to upload or drag files here</p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit">Save Ticket</Button>
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
