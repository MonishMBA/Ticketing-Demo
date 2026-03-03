import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useProjects } from "@/context/ProjectContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TicketCheck, LayoutDashboard, FolderKanban, LogOut, Plus, Archive } from "lucide-react";
import { toast } from "sonner";

export default function AppLayout() {
  const { currentUser, logout, isManager } = useAuth();
  const { activeProjects, closedProjects, addProject } = useProjects();
  const navigate = useNavigate();
  const location = useLocation();
  const [showNewProject, setShowNewProject] = useState(false);
  const [newName, setNewName] = useState("");
  const [newKey, setNewKey] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [showClosed, setShowClosed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path: string) => location.pathname === path;

  const handleCreateProject = () => {
    if (!newName || !newKey) {
      toast.error("Name and key are required");
      return;
    }
    addProject({
      id: `p${Date.now()}`,
      name: newName,
      key: newKey.toUpperCase(),
      description: newDesc,
      status: "active",
    });
    setNewName("");
    setNewKey("");
    setNewDesc("");
    setShowNewProject(false);
    toast.success("Project created");
  };

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border shrink-0">
        <div className="p-4 flex items-center gap-2 border-b border-sidebar-border">
          <div className="h-8 w-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <TicketCheck className="h-4 w-4 text-sidebar-primary-foreground" />
          </div>
          <span className="font-bold text-sidebar-accent-foreground">TicketFlow</span>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <button onClick={() => navigate("/dashboard")}
            className={`w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${isActive("/dashboard") ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/50"}`}>
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </button>

          <div className="pt-3 pb-1 px-3 flex items-center justify-between">
            <span className="text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider">Projects</span>
            {isManager && (
              <Dialog open={showNewProject} onOpenChange={setShowNewProject}>
                <DialogTrigger asChild>
                  <button className="text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors">
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Project</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label>Project Name *</Label>
                      <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Platform Redesign" />
                    </div>
                    <div className="space-y-2">
                      <Label>Project Key *</Label>
                      <Input value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="e.g. PLT" maxLength={5} className="uppercase" />
                      <p className="text-xs text-muted-foreground">Short prefix for ticket keys</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Project description..." rows={3} />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" onClick={() => setShowNewProject(false)}>Cancel</Button>
                      <Button onClick={handleCreateProject}>Create Project</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>

          {activeProjects.map((p) => (
            <button key={p.id} onClick={() => navigate(`/projects/${p.id}`)}
              className={`w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${isActive(`/projects/${p.id}`) ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/50"}`}>
              <FolderKanban className="h-4 w-4" /> {p.name}
            </button>
          ))}

          {closedProjects.length > 0 && (
            <>
              <button onClick={() => setShowClosed(!showClosed)}
                className="w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors">
                <Archive className="h-4 w-4" /> Closed ({closedProjects.length})
              </button>
              {showClosed && closedProjects.map((p) => (
                <button key={p.id} onClick={() => navigate(`/projects/${p.id}`)}
                  className={`w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors opacity-60 ${isActive(`/projects/${p.id}`) ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/50"}`}>
                  <FolderKanban className="h-4 w-4" /> {p.name}
                </button>
              ))}
            </>
          )}
        </nav>

        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-2 mb-3 px-2">
            <div className="h-8 w-8 rounded-full bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground text-xs font-medium">
              {currentUser?.avatar}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-sidebar-accent-foreground truncate">{currentUser?.name}</p>
              <p className="text-xs text-sidebar-foreground/50 capitalize">{currentUser?.role}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" /> Sign out
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
