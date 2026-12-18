import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Download,
  FileImage,
  Filter,
  GraduationCap,
  HardHat,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Moon,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Upload,
  UserRound,
  Users,
  Wifi,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  formatDate,
  issueCategories,
  type Complaint,
  type ComplaintStatus,
  type FixItSnapshot,
  type IssueCategory,
  type Priority,
  type Role,
  type StaffMember,
  type UserProfile,
} from "@/lib/fixit-model";

export type WorkspaceView =
  | "overview" | "report" | "complaints" | "details" | "notifications" | "support" | "profile" | "settings"
  | "staff" | "assignments" | "insights" | "analytics" | "tasks" | "in-progress" | "completed";

export type NewComplaintInput = Pick<Complaint, "title" | "description" | "category" | "location" | "building" | "room" | "remarks" | "imageData">;

type WorkspaceProps = {
  role: Role;
  profile: UserProfile;
  snapshot: FixItSnapshot;
  view: WorkspaceView;
  selectedComplaintId: string | null;
  dark: boolean;
  onNavigate: (view: WorkspaceView) => void;
  onSelectComplaint: (id: string) => void;
  onSubmitComplaint: (input: NewComplaintInput) => void;
  onUpdateComplaint: (id: string, patch: Partial<Complaint>, activity: string) => void;
  onProfileSave: (profile: UserProfile) => void;
  onStaffSave: (staff: StaffMember[]) => void;
  onNotificationRead: (id: string) => void;
  onThemeToggle: () => void;
  onLogout: () => void;
  onReturnToRoles: () => void;
};

type NavItem = { id: WorkspaceView; label: string; icon: LucideIcon };

const roleAccent: Record<Role, { name: string; accentText: string; accentBg: string; accentBorder: string }> = {
  student: { name: "Student", accentText: "text-student", accentBg: "bg-student", accentBorder: "border-student/25" },
  administrator: { name: "Administrator", accentText: "text-admin", accentBg: "bg-admin", accentBorder: "border-admin/25" },
  staff: { name: "Maintenance", accentText: "text-staff", accentBg: "bg-staff", accentBorder: "border-staff/25" },
};

const navigation: Record<Role, NavItem[]> = {
  student: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "report", label: "Report an issue", icon: Plus },
    { id: "complaints", label: "My complaints", icon: MessageSquareText },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "support", label: "Help & support", icon: CircleHelp },
    { id: "profile", label: "Profile & settings", icon: UserRound },
  ],
  administrator: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "complaints", label: "All complaints", icon: MessageSquareText },
    { id: "staff", label: "Staff management", icon: Users },
    { id: "assignments", label: "Task assignments", icon: Wrench },
    { id: "insights", label: "AI insights", icon: Sparkles },
    { id: "analytics", label: "Analytics & reports", icon: Activity },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "settings", label: "Settings", icon: Settings2 },
  ],
  staff: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "tasks", label: "Assigned tasks", icon: Wrench },
    { id: "in-progress", label: "In progress", icon: Activity },
    { id: "completed", label: "Completed tasks", icon: CheckCircle2 },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "profile", label: "Profile & settings", icon: UserRound },
  ],
};

const statusColors: Record<ComplaintStatus, string> = {
  Pending: "border-warning/25 bg-warning/10 text-warning",
  "Under Review": "border-primary/20 bg-primary/10 text-primary",
  Assigned: "border-admin/20 bg-admin/10 text-admin",
  "In Progress": "border-staff/20 bg-staff/10 text-staff",
  Resolved: "border-success/20 bg-success/10 text-success",
  Closed: "border-success/20 bg-success/10 text-success",
  Reopened: "border-error/20 bg-error/10 text-error",
};

const priorityColors: Record<Priority, string> = {
  Low: "bg-muted text-muted-foreground",
  Medium: "bg-warning/10 text-warning",
  High: "bg-error/10 text-error",
  Critical: "bg-error text-primary-foreground",
};

const categoryIcon: Record<IssueCategory, LucideIcon> = {
  "Wi-Fi & Internet": Wifi,
  Electricity: Activity,
  "Water Supply": Activity,
  Cleanliness: Sparkles,
  "Hostel Maintenance": Building2,
  "Classroom Maintenance": GraduationCap,
  Infrastructure: Building2,
  Other: CircleHelp,
};

function StatusBadge({ status }: { status: ComplaintStatus }) {
  return <Badge variant="outline" className={`whitespace-nowrap border px-2.5 py-1 font-semibold ${statusColors[status]}`}>{status}</Badge>;
}

function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold ${priorityColors[priority]}`}><span className={`size-1.5 rounded-full ${priority === "Critical" || priority === "High" ? "bg-error" : priority === "Medium" ? "bg-warning" : "bg-muted-foreground"}`} />{priority}</span>;
}

function PageTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div>{eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">{eyebrow}</p>}<h1 className="font-display text-[26px] font-semibold leading-tight text-foreground">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}</div>{action}</div>;
}

function TextInput({ label, value, onChange, placeholder, type = "text", required = false }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; type?: string; required?: boolean }) {
  return <label className="block space-y-2"><span className="text-sm font-semibold text-foreground">{label}</span><input type={type} required={required} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10" /></label>;
}

function NativeSelect({ label, value, onChange, options }: { label?: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="block space-y-2">{label && <span className="text-sm font-semibold text-foreground">{label}</span>}<span className="relative block"><select value={value} onChange={(event) => onChange(event.target.value)} className="h-10 w-full appearance-none rounded-md border border-input bg-background px-3 pr-9 text-sm text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/10">{options.map((option) => <option key={option} value={option}>{option}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /></span></label>;
}

function ComplaintRow({ complaint, onOpen, showStudent = false }: { complaint: Complaint; onOpen: () => void; showStudent?: boolean }) {
  const CategoryIcon = categoryIcon[complaint.category] ?? CircleHelp;
  return <tr className="border-b border-border/70 last:border-0 hover:bg-muted/40">
    <td className="whitespace-nowrap px-4 py-4 font-mono text-xs font-semibold text-primary">{complaint.id}</td>
    <td className="min-w-[220px] px-4 py-4"><button type="button" className="text-left font-semibold text-foreground transition hover:text-primary" onClick={onOpen}>{complaint.title}</button><p className="mt-1 text-xs text-muted-foreground">{complaint.location}</p></td>
    {showStudent && <td className="px-4 py-4 text-sm text-foreground">{complaint.studentName}</td>}
    <td className="whitespace-nowrap px-4 py-4"><span className="flex items-center gap-2 text-sm text-muted-foreground"><CategoryIcon className="size-4" />{complaint.category}</span></td>
    <td className="whitespace-nowrap px-4 py-4"><PriorityBadge priority={complaint.priority} /></td>
    <td className="whitespace-nowrap px-4 py-4"><StatusBadge status={complaint.status} /></td>
    <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">{formatDate(complaint.createdAt)}</td>
    <td className="px-4 py-4 text-right"><Button variant="ghost" size="sm" onClick={onOpen}>View <ArrowRight /></Button></td>
  </tr>;
}

function MetricTile({ title, value, caption, icon: Icon, tone, trend }: { title: string; value: string | number; caption: string; icon: LucideIcon; tone: string; trend?: string | undefined }) {
  return <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
    <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-muted-foreground">{title}</p><p className="mt-2 font-display text-[27px] font-semibold leading-none text-foreground">{value}</p></div><span className={`grid size-10 place-items-center rounded-lg ${tone}`}><Icon className="size-5" /></span></div>
    <div className="mt-4 flex items-center justify-between gap-2 text-xs"><span className="text-muted-foreground">{caption}</span>{trend && <span className="flex items-center gap-1 font-semibold text-success"><ArrowUpRight className="size-3.5" />{trend}</span>}</div>
  </div>;
}

function EmptyState({ title, detail, action }: { title: string; detail: string; action?: React.ReactNode }) {
  return <div className="grid min-h-56 place-items-center rounded-lg border border-dashed border-border bg-card px-6 py-10 text-center"><div className="max-w-sm"><span className="mx-auto grid size-12 place-items-center rounded-xl bg-muted text-muted-foreground"><MessageSquareText className="size-5" /></span><h3 className="mt-4 font-display text-base font-semibold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{detail}</p>{action && <div className="mt-5">{action}</div>}</div></div>;
}

function Overview({ role, profile, complaints, staff, onNavigate, onOpenComplaint }: { role: Role; profile: UserProfile; complaints: Complaint[]; staff: StaffMember[]; onNavigate: (view: WorkspaceView) => void; onOpenComplaint: (id: string) => void }) {
  const accent = roleAccent[role];
  const visible = role === "student" ? complaints.filter((item) => item.studentEmail === profile.email) : role === "staff" ? complaints.filter((item) => item.staffId === "STAFF001") : complaints;
  const pending = visible.filter((item) => item.status === "Pending" || item.status === "Under Review" || item.status === "Reopened").length;
  const working = visible.filter((item) => item.status === "Assigned" || item.status === "In Progress").length;
  const resolved = visible.filter((item) => item.status === "Resolved" || item.status === "Closed").length;
  const topCategories = issueCategories.map((category) => ({ name: category.split(" ")[0], total: visible.filter((item) => item.category === category).length }));
  const byStatus = [
    { name: "Pending", value: pending, fill: "var(--warning)" },
    { name: "In progress", value: working, fill: "var(--staff)" },
    { name: "Resolved", value: resolved, fill: "var(--success)" },
  ];
  const weekly = [
    { day: "Mon", submitted: 8, resolved: 5 }, { day: "Tue", submitted: 11, resolved: 8 }, { day: "Wed", submitted: 7, resolved: 6 },
    { day: "Thu", submitted: 13, resolved: 9 }, { day: "Fri", submitted: 10, resolved: 8 }, { day: "Sat", submitted: 5, resolved: 4 }, { day: "Sun", submitted: 3, resolved: 2 },
  ];
  const activeStaff = staff.find((member) => member.id === "STAFF001");
  const title = role === "student" ? `Good morning, ${profile.name.split(" ")[0]}` : role === "administrator" ? "Campus operations overview" : `Good morning, ${activeStaff?.name.split(" ")[0] ?? "Marcus"}`;

  return <>
    <PageTitle eyebrow={`${accent.name} workspace · ${new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date())}`} title={title} description={role === "student" ? "Everything you have reported, all in one place." : role === "administrator" ? "A live view of reports, response times, and the teams keeping campus moving." : "Your work for today, organized by what needs attention first."} action={role === "student" ? <Button onClick={() => onNavigate("report")}><Plus /> Report an issue</Button> : role === "administrator" ? <Button onClick={() => onNavigate("complaints")}><Filter /> Review complaints</Button> : <Button onClick={() => onNavigate("tasks")}><Wrench /> View assigned tasks</Button>} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricTile title={role === "student" ? "Total complaints" : "Total complaints"} value={visible.length} caption={role === "student" ? "Submitted by you" : "Across campus"} icon={MessageSquareText} tone={`${accent.accentText} ${accent.accentBg}/10`} trend={role !== "student" ? "+12% this month" : undefined} />
      <MetricTile title={role === "administrator" ? "Needs review" : "Awaiting action"} value={pending} caption="Pending or under review" icon={Clock3} tone="text-warning bg-warning/10" />
      <MetricTile title="In progress" value={working} caption={role === "staff" ? "Assigned to your team" : "Currently being resolved"} icon={Wrench} tone="text-staff bg-staff/10" />
      <MetricTile title="Resolved" value={resolved} caption={role === "student" ? "Ready for your confirmation" : "Closed successfully"} icon={CheckCircle2} tone="text-success bg-success/10" trend={role === "administrator" ? "89% on time" : undefined} />
    </div>
    {role === "administrator" && <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><MetricTile title="Overdue" value={visible.filter((item) => item.deadline && new Date(item.deadline) < new Date() && item.status !== "Resolved" && item.status !== "Closed").length} caption="Past target date" icon={AlertCircle} tone="text-error bg-error/10" /><MetricTile title="Avg. resolution" value="2.4 days" caption="Across the last 30 days" icon={Activity} tone="text-admin bg-admin/10" /><MetricTile title="Available staff" value={staff.filter((member) => member.availability !== "Off duty").length} caption="Ready for assignment" icon={Users} tone="text-staff bg-staff/10" /><MetricTile title="High priority" value={visible.filter((item) => item.priority === "High" || item.priority === "Critical").length} caption="Requires close attention" icon={AlertCircle} tone="text-error bg-error/10" /></div>}
    <div className="mt-5 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
      <section className="rounded-lg border border-border bg-card p-5">
        <div className="mb-4 flex items-start justify-between"><div><h2 className="font-display text-base font-semibold text-foreground">{role === "student" ? "Complaint activity" : "Weekly activity"}</h2><p className="mt-1 text-xs text-muted-foreground">{role === "student" ? "Your reports by current status" : "Reports received and resolved this week"}</p></div><Button variant="ghost" size="sm" onClick={() => onNavigate(role === "student" ? "complaints" : "analytics")}>Details <ArrowRight /></Button></div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {role === "student" ? <PieChart><Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={4} stroke="none">{byStatus.map((slice) => <Cell key={slice.name} fill={slice.fill} />)}</Pie><Tooltip /><text x="50%" y="48%" textAnchor="middle" className="fill-foreground" fontSize="25" fontWeight="600">{visible.length}</text><text x="50%" y="58%" textAnchor="middle" className="fill-muted-foreground" fontSize="11">total reports</text></PieChart> : <BarChart data={weekly} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} /><Tooltip cursor={{ fill: "var(--muted)" }} /><Bar dataKey="submitted" name="Reports" fill={role === "administrator" ? "var(--admin)" : "var(--staff)"} radius={[4, 4, 0, 0]} /><Bar dataKey="resolved" name="Resolved" fill="var(--success)" radius={[4, 4, 0, 0]} /></BarChart>}
          </ResponsiveContainer>
        </div>
        {role === "student" && <div className="mt-2 flex flex-wrap justify-center gap-4">{byStatus.map((slice) => <span key={slice.name} className="flex items-center gap-2 text-xs text-muted-foreground"><span className="size-2 rounded-full" style={{ backgroundColor: slice.fill }} />{slice.name}<b className="text-foreground">{slice.value}</b></span>)}</div>}
        {role !== "student" && <div className="mt-2 flex justify-center gap-5"><span className="flex items-center gap-2 text-xs text-muted-foreground"><span className="size-2 rounded-full bg-admin" />Reports received</span><span className="flex items-center gap-2 text-xs text-muted-foreground"><span className="size-2 rounded-full bg-success" />Resolved</span></div>}
      </section>
      <section className="rounded-lg border border-border bg-card p-5">
        <div className="mb-4 flex items-start justify-between"><div><h2 className="font-display text-base font-semibold text-foreground">Recent updates</h2><p className="mt-1 text-xs text-muted-foreground">Latest activity across your workspace</p></div><span className="grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground"><Activity className="size-4" /></span></div>
        <div className="space-y-0">
          {visible.slice(0, 4).map((complaint, index) => <button key={complaint.id} type="button" onClick={() => onOpenComplaint(complaint.id)} className="flex w-full gap-3 border-l border-border py-3 pl-4 text-left transition hover:bg-muted/40">
            <span className={`-ml-[21px] mt-1.5 size-2.5 shrink-0 rounded-full border-2 border-card ${index === 0 ? "bg-primary" : "bg-muted-foreground/50"}`} />
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-foreground">{complaint.title}</span><span className="mt-1 block text-xs text-muted-foreground">{complaint.id} · {complaint.status}</span></span><ChevronRight className="mt-2 size-4 shrink-0 text-muted-foreground" />
          </button>)}
          {visible.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No activity yet. New updates will appear here.</p>}
        </div>
      </section>
    </div>
    <div className="mt-5 grid gap-4 xl:grid-cols-[1.65fr_1fr]">
      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4"><div><h2 className="font-display text-base font-semibold text-foreground">{role === "student" ? "Recent complaints" : role === "staff" ? "Your assigned work" : "Latest campus complaints"}</h2><p className="mt-1 text-xs text-muted-foreground">A quick look at the latest reports</p></div><Button variant="outline" size="sm" onClick={() => onNavigate(role === "staff" ? "tasks" : "complaints")}>View all <ArrowRight /></Button></div>
        {visible.length ? <div className="overflow-x-auto"><table className="w-full min-w-[780px] text-left"><thead className="bg-muted/50 text-[11px] font-bold uppercase tracking-wide text-muted-foreground"><tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Issue</th>{role === "administrator" && <th className="px-4 py-3">Student</th>}<th className="px-4 py-3">Category</th><th className="px-4 py-3">Priority</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Submitted</th><th /></tr></thead><tbody>{visible.slice(0, 5).map((complaint) => <ComplaintRow key={complaint.id} complaint={complaint} onOpen={() => onOpenComplaint(complaint.id)} showStudent={role === "administrator"} />)}</tbody></table></div> : <div className="p-5"><EmptyState title="No complaints to show" detail="Once a report is submitted, it will appear here with its latest status." action={role === "student" ? <Button size="sm" onClick={() => onNavigate("report")}><Plus /> Report an issue</Button> : undefined} /></div>}
      </section>
      <aside className="rounded-lg border border-border bg-card p-5">
        <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary"><Sparkles className="size-4" /></span><div><h2 className="font-display text-base font-semibold text-foreground">{role === "student" ? "A quick reporting tip" : "Campus signal"}</h2><p className="mt-0.5 text-xs text-muted-foreground">{role === "student" ? "Make your report actionable" : "Simulated insight"}</p></div></div>
        {role === "student" ? <><p className="mt-4 text-sm leading-6 text-muted-foreground">A precise location and a short description help the right team respond sooner. Add a photo when it helps show the issue.</p><Button variant="link" className="mt-3 h-auto p-0" onClick={() => onNavigate("report")}>Start a clear report <ArrowRight /></Button></> : <><p className="mt-4 text-sm leading-6 text-muted-foreground">{visible.filter((item) => item.category === "Wi-Fi & Internet").length} network reports have been logged recently. A clustered review may prevent repeat visits.</p><Button variant="link" className="mt-3 h-auto p-0" onClick={() => onNavigate(role === "administrator" ? "insights" : "tasks")}>{role === "administrator" ? "Open AI insights" : "Review today's work"} <ArrowRight /></Button></>}
      </aside>
    </div>
    {role === "student" && <div className="mt-5 grid gap-3 sm:grid-cols-4">{(["Wi-Fi & Internet", "Water Supply", "Electricity", "Cleanliness"] as IssueCategory[]).map((category) => { const Icon = categoryIcon[category]; return <button type="button" key={category} onClick={() => onNavigate("report")} className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 text-left transition hover:border-primary/35 hover:shadow-sm"><span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-4" /></span><span className="text-sm font-semibold text-foreground">{category}</span><ArrowRight className="ml-auto size-4 text-muted-foreground" /></button>; })}</div>}
  </>;
}

function ReportForm({ onSubmit, onCancel }: { onSubmit: (data: NewComplaintInput) => void; onCancel: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IssueCategory>("Other");
  const [building, setBuilding] = useState("");
  const [room, setRoom] = useState("");
  const [location, setLocation] = useState("");
  const [remarks, setRemarks] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const recommendation: IssueCategory = /wifi|wi-fi|internet|network|connection/i.test(description) ? "Wi-Fi & Internet" : /water|leak|tap|faucet|drain/i.test(description) ? "Water Supply" : /light|power|electric|socket|outlet/i.test(description) ? "Electricity" : /clean|trash|garbage|spill/i.test(description) ? "Cleanliness" : /projector|classroom|desk|chair|board/i.test(description) ? "Classroom Maintenance" : "Other";

  const addImages = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, 3 - images.length);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") setImages((current) => [...current, reader.result as string].slice(0, 3));
      };
      reader.readAsDataURL(file);
    });
    event.target.value = "";
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !description.trim() || !building.trim() || !location.trim()) return;
    onSubmit({ title: title.trim(), description: description.trim(), category, building: building.trim(), room: room.trim(), location: `${building.trim()}${room.trim() ? ` · ${room.trim()}` : ""}${location.trim() ? ` · ${location.trim()}` : ""}`, remarks: remarks.trim(), imageData: images });
    setSubmitted(true);
  };

  if (submitted) return <div className="mx-auto max-w-xl rounded-lg border border-success/20 bg-card px-7 py-12 text-center"><span className="mx-auto grid size-14 place-items-center rounded-full bg-success/10 text-success"><CheckCircle2 className="size-7" /></span><h2 className="mt-5 font-display text-2xl font-semibold text-foreground">Report received</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Your complaint is now in the campus queue. You can follow updates from My complaints.</p><Button className="mt-6" onClick={onCancel}>View my complaints <ArrowRight /></Button></div>;

  return <>
    <PageTitle eyebrow="STUDENT WORKSPACE" title="Report an issue" description="Share what is happening and where. The campus team will take it from here." />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(250px,0.8fr)]">
      <form className="space-y-5 rounded-lg border border-border bg-card p-5 sm:p-6" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><TextInput label="Complaint title" value={title} onChange={setTitle} placeholder="A short summary of the issue" required /></div>
          <label className="block space-y-2 sm:col-span-2"><span className="text-sm font-semibold text-foreground">Detailed description</span><textarea required value={description} onChange={(event) => setDescription(event.target.value)} rows={5} placeholder="What is happening? When did you first notice it?" className="w-full resize-y rounded-md border border-input bg-background px-3 py-2.5 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10" /></label>
          <NativeSelect label="Issue category" value={category} onChange={(value) => setCategory(value as IssueCategory)} options={[...issueCategories]} />
          <TextInput label="Building or residence" value={building} onChange={setBuilding} placeholder="e.g. Maple Hall" required />
          <TextInput label="Room or area" value={room} onChange={setRoom} placeholder="e.g. 3rd floor, Room 312" />
          <TextInput label="Specific location" value={location} onChange={setLocation} placeholder="e.g. east wing study area" required />
          <label className="block space-y-2 sm:col-span-2"><span className="text-sm font-semibold text-foreground">Additional remarks <span className="font-normal text-muted-foreground">(optional)</span></span><textarea value={remarks} onChange={(event) => setRemarks(event.target.value)} rows={3} placeholder="Anything else the team should know?" className="w-full resize-y rounded-md border border-input bg-background px-3 py-2.5 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10" /></label>
        </div>
        <div className="border-t border-border pt-5"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold text-foreground">Photos</p><p className="mt-1 text-xs text-muted-foreground">Add up to 3 images to help explain the issue.</p></div><input ref={fileRef} className="sr-only" type="file" accept="image/*" multiple onChange={addImages} /><Button type="button" variant="outline" size="sm" disabled={images.length >= 3} onClick={() => fileRef.current?.click()}><Upload /> Add photos</Button></div>
          {images.length > 0 && <div className="mt-4 flex flex-wrap gap-3">{images.map((image, index) => <div key={`${image.slice(0, 20)}-${index}`} className="relative size-20 overflow-hidden rounded-md border border-border"><img src={image} alt={`Issue upload ${index + 1}`} className="size-full object-cover" /><Button type="button" variant="secondary" size="icon" className="absolute right-1 top-1 size-6" onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label="Remove photo"><X className="size-3.5" /></Button></div>)}</div>}
        </div>
        <div className="flex flex-col-reverse justify-end gap-2 border-t border-border pt-5 sm:flex-row"><Button type="button" variant="outline" onClick={onCancel}>Cancel</Button><Button type="submit"><Plus /> Submit complaint</Button></div>
      </form>
      <aside className="space-y-4">
        <section className="rounded-lg border border-admin/20 bg-card p-5"><div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-lg bg-admin/10 text-admin"><Sparkles className="size-4" /></span><div><h2 className="text-sm font-bold text-foreground">AI category suggestion</h2><p className="mt-0.5 text-[11px] text-muted-foreground">Simulated demonstration</p></div></div><div className="mt-4 border-t border-border pt-4"><p className="text-xs text-muted-foreground">Based on your description</p><p className="mt-2 text-sm font-semibold text-foreground">{recommendation}</p><Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => setCategory(recommendation)}>Use suggestion <ArrowRight /></Button></div><p className="mt-4 text-xs leading-5 text-muted-foreground">This suggestion is simulated and may be incorrect. You choose the final category.</p></section>
        <section className="rounded-lg border border-border bg-muted/40 p-5"><h2 className="font-display text-sm font-semibold text-foreground">A few details go a long way</h2><ul className="mt-3 space-y-3 text-xs leading-5 text-muted-foreground"><li className="flex gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-success" />Name the building and a nearby landmark.</li><li className="flex gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-success" />Describe what you observed, not just the impact.</li><li className="flex gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-success" />Avoid including personal or sensitive information.</li></ul></section>
      </aside>
    </div>
  </>;
}

function ComplaintList({ role, profile, complaints, view, onOpenComplaint }: { role: Role; profile: UserProfile; complaints: Complaint[]; view: WorkspaceView; onOpenComplaint: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [category, setCategory] = useState("All categories");
  const [layout, setLayout] = useState<"table" | "cards">("table");
  const admin = role === "administrator";
  const staff = role === "staff";
  const filtered = complaints.filter((item) => {
    if (role === "student" && item.studentEmail !== profile.email) return false;
    if (staff && item.staffId !== "STAFF001") return false;
    if (view === "assignments" && !["Pending", "Under Review", "Reopened"].includes(item.status)) return false;
    if (view === "tasks" && ["Resolved", "Closed"].includes(item.status)) return false;
    if (view === "in-progress" && item.status !== "In Progress") return false;
    if (view === "completed" && !["Resolved", "Closed"].includes(item.status)) return false;
    if (status !== "All statuses" && item.status !== status) return false;
    if (category !== "All categories" && item.category !== category) return false;
    const term = query.toLowerCase();
    return !term || [item.id, item.title, item.category, item.location, item.studentName, item.staffName ?? ""].some((value) => value.toLowerCase().includes(term));
  });
  const title = view === "tasks" ? "Assigned tasks" : view === "in-progress" ? "In progress" : view === "completed" ? "Completed tasks" : view === "assignments" ? "Task assignments" : admin ? "All complaints" : "My complaints";
  const descriptor = admin ? "Review incoming reports and coordinate the next action." : staff ? "Your maintenance queue, with deadlines and issue details at a glance." : "See every report you have made and where it stands.";

  return <>
    <PageTitle eyebrow={roleAccent[role].name.toUpperCase()} title={title} description={descriptor} />
    <div className="mb-4 flex flex-col gap-3 rounded-lg border border-border bg-card p-4 lg:flex-row lg:items-center">
      <label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search issue, ID, location…" className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10" /></label>
      <div className="grid grid-cols-2 gap-2 sm:flex"><NativeSelect value={category} onChange={setCategory} options={["All categories", ...issueCategories]} /><NativeSelect value={status} onChange={setStatus} options={["All statuses", "Pending", "Under Review", "Assigned", "In Progress", "Resolved", "Closed", "Reopened"]} /></div>
      <div className="flex items-center justify-between gap-3"><span className="text-xs text-muted-foreground">{filtered.length} results</span><div className="flex rounded-md border border-border p-0.5"><Button variant={layout === "table" ? "secondary" : "ghost"} size="sm" className="h-8 px-2.5" onClick={() => setLayout("table")}>Table</Button><Button variant={layout === "cards" ? "secondary" : "ghost"} size="sm" className="h-8 px-2.5" onClick={() => setLayout("cards")}>Cards</Button></div></div>
    </div>
    {filtered.length === 0 ? <EmptyState title="No matching complaints" detail="Try changing a filter, or submit a new report to get started." /> : layout === "table" ? <div className="overflow-hidden rounded-lg border border-border bg-card"><div className="overflow-x-auto"><table className="w-full min-w-[920px] text-left"><thead className="bg-muted/50 text-[11px] font-bold uppercase tracking-wide text-muted-foreground"><tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Issue</th>{admin && <th className="px-4 py-3">Student</th>}<th className="px-4 py-3">Category</th><th className="px-4 py-3">Priority</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Submitted</th><th /></tr></thead><tbody>{filtered.map((complaint) => <ComplaintRow key={complaint.id} complaint={complaint} showStudent={admin} onOpen={() => onOpenComplaint(complaint.id)} />)}</tbody></table></div><div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground"><span>Showing {filtered.length} of {filtered.length} complaints</span><div className="flex gap-1"><Button variant="outline" size="icon" className="size-7" disabled aria-label="Previous page"><ChevronLeft /></Button><Button variant="outline" size="icon" className="size-7" aria-label="Next page" disabled><ChevronRight /></Button></div></div></div> : <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{filtered.map((complaint) => <button type="button" key={complaint.id} onClick={() => onOpenComplaint(complaint.id)} className="rounded-lg border border-border bg-card p-4 text-left transition hover:border-primary/35 hover:shadow-sm"><div className="flex items-start justify-between gap-2"><span className="font-mono text-xs font-semibold text-primary">{complaint.id}</span><StatusBadge status={complaint.status} /></div><h3 className="mt-3 font-display text-sm font-semibold text-foreground">{complaint.title}</h3><p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{complaint.location}</p><div className="mt-4 flex items-center justify-between border-t border-border pt-3"><span className="text-xs text-muted-foreground">{complaint.category}</span><PriorityBadge priority={complaint.priority} /></div></button>)}</div>}
  </>;
}

function ComplaintDetails({ role, complaint, staff, onBack, onUpdate }: { role: Role; complaint: Complaint; staff: StaffMember[]; onBack: () => void; onUpdate: (patch: Partial<Complaint>, activity: string) => void }) {
  const [notes, setNotes] = useState(complaint.resolutionNotes);
  const [reopenReason, setReopenReason] = useState("");
  const [proof, setProof] = useState(complaint.resolutionProof);
  const [adminRemarks, setAdminRemarks] = useState(complaint.remarks);
  const [deadline, setDeadline] = useState(complaint.deadline);
  const [reopenOpen, setReopenOpen] = useState(false);
  const [message, setMessage] = useState("");
  const proofRef = useRef<HTMLInputElement>(null);
  const selectedStaff = staff.find((member) => member.id === complaint.staffId);
  const stepLabels = ["Pending", "Under Review", "Assigned", "In Progress", "Resolved", "Closed"];
  const currentStep = complaint.status === "Reopened" ? 1 : Math.max(0, stepLabels.indexOf(complaint.status));
  const onProofSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setProof((current) => [...current, reader.result as string]);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };
  const staffAction = (status: ComplaintStatus, label: string) => {
    onUpdate({ status, ...(status === "Resolved" ? { resolutionNotes: notes, resolutionProof: proof } : {}) }, label);
    setMessage(label);
  };

  return <>
    <Button variant="ghost" size="sm" className="mb-5 -ml-3" onClick={onBack}><ArrowLeft /> Back to complaints</Button>
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs font-bold text-primary">{complaint.id}</span><StatusBadge status={complaint.status} /><PriorityBadge priority={complaint.priority} /></div><h1 className="mt-3 font-display text-[26px] font-semibold leading-tight text-foreground">{complaint.title}</h1><p className="mt-2 text-sm text-muted-foreground">Submitted {formatDate(complaint.createdAt)} by {complaint.studentName}</p></div><Button variant="outline" size="sm" onClick={() => window.print()}><Download /> Save details</Button></div>
    {message && <div role="status" className="mb-4 rounded-md border border-success/20 bg-success/10 px-4 py-3 text-sm font-medium text-success">{message}</div>}
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.8fr)]">
      <div className="space-y-5">
        <section className="rounded-lg border border-border bg-card p-5"><h2 className="font-display text-base font-semibold text-foreground">Issue details</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{complaint.description}</p><div className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-3"><div><p className="text-xs font-medium text-muted-foreground">Category</p><p className="mt-1.5 text-sm font-semibold text-foreground">{complaint.category}</p></div><div><p className="text-xs font-medium text-muted-foreground">Location</p><p className="mt-1.5 text-sm font-semibold text-foreground">{complaint.location}</p></div><div><p className="text-xs font-medium text-muted-foreground">Target date</p><p className="mt-1.5 text-sm font-semibold text-foreground">{complaint.deadline ? formatDate(complaint.deadline) : "Not set"}</p></div></div>{complaint.remarks && <div className="mt-4 border-t border-border pt-4"><p className="text-xs font-medium text-muted-foreground">Additional remarks</p><p className="mt-1.5 text-sm text-foreground">{complaint.remarks}</p></div>}
          {complaint.imageData.length > 0 && <div className="mt-5 border-t border-border pt-4"><p className="mb-3 text-xs font-semibold text-muted-foreground">STUDENT PHOTOS</p><div className="flex flex-wrap gap-3">{complaint.imageData.map((image, index) => <img key={`${image.slice(0, 18)}-${index}`} src={image} alt={`Complaint photo ${index + 1}`} className="size-24 rounded-md border border-border object-cover" />)}</div></div>}
        </section>
        <section className="rounded-lg border border-border bg-card p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="font-display text-base font-semibold text-foreground">Progress history</h2><p className="mt-1 text-xs text-muted-foreground">Updates from report to resolution</p></div><span className="text-xs font-semibold text-muted-foreground">{Math.min(currentStep + 1, stepLabels.length)} of {stepLabels.length} steps</span></div>
          <div className="mt-5 space-y-0">{complaint.timeline.map((item, index) => <div key={`${item.label}-${item.at}-${index}`} className="relative flex gap-4 pb-5 last:pb-0"><div className="flex w-5 shrink-0 flex-col items-center"><span className={`z-10 grid size-5 place-items-center rounded-full border ${index === complaint.timeline.length - 1 ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground"}`}>{index === complaint.timeline.length - 1 ? <Check className="size-3" /> : <span className="size-1.5 rounded-full bg-current" />}</span>{index < complaint.timeline.length - 1 && <span className="absolute bottom-0 top-5 w-px bg-border" />}</div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-foreground">{item.label}</p><p className="mt-1 text-sm leading-5 text-muted-foreground">{item.detail}</p><p className="mt-1.5 text-xs text-muted-foreground">{formatDate(item.at)}</p></div></div>)}</div>
        </section>
        {complaint.resolutionNotes && <section className="rounded-lg border border-success/20 bg-success/5 p-5"><h2 className="font-display text-base font-semibold text-foreground">Resolution notes</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{complaint.resolutionNotes}</p>{complaint.resolutionProof.length > 0 && <div className="mt-4 flex flex-wrap gap-3">{complaint.resolutionProof.map((image, index) => <img key={`${image.slice(0, 18)}-${index}`} src={image} alt={`Resolution proof ${index + 1}`} className="size-24 rounded-md border border-border object-cover" />)}</div>}</section>}
      </div>
      <aside className="space-y-4">
        <section className="rounded-lg border border-border bg-card p-5"><h2 className="font-display text-base font-semibold text-foreground">Assigned team</h2>{selectedStaff ? <div className="mt-4 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-staff/10 text-sm font-bold text-staff">{selectedStaff.name.split(" ").map((part) => part[0]).join("")}</span><div><p className="text-sm font-semibold text-foreground">{selectedStaff.name}</p><p className="mt-0.5 text-xs text-muted-foreground">{selectedStaff.specialty}</p></div></div> : <p className="mt-3 text-sm text-muted-foreground">No maintenance staff assigned yet.</p>}<div className="mt-4 border-t border-border pt-4"><p className="text-xs text-muted-foreground">Reporter</p><p className="mt-1 text-sm font-semibold text-foreground">{complaint.studentName}</p><p className="mt-0.5 text-xs text-muted-foreground">{complaint.studentEmail}</p></div></section>
        {role === "administrator" && <section className="space-y-4 rounded-lg border border-admin/20 bg-card p-5"><div className="flex items-center gap-2"><Sparkles className="size-4 text-admin" /><h2 className="font-display text-base font-semibold text-foreground">Review & assign</h2></div><p className="text-xs leading-5 text-muted-foreground">Simulated category suggestion: <strong className="text-foreground">{complaint.category}</strong>. You make the final decision.</p><NativeSelect label="Priority" value={complaint.priority} onChange={(value) => onUpdate({ priority: value as Priority }, `Priority changed to ${value}`)} options={["Low", "Medium", "High", "Critical"]} /><NativeSelect label="Assign staff" value={complaint.staffId ?? "Unassigned"} onChange={(value) => { const member = staff.find((person) => person.id === value); onUpdate({ staffId: member?.id ?? null, staffName: member?.name ?? null, status: member ? "Assigned" : complaint.status }, member ? `Assigned to ${member.name}` : "Assignment removed"); }} options={["Unassigned", ...staff.map((member) => member.id)]} /><TextInput label="Resolution deadline" type="date" value={deadline} onChange={setDeadline} /><label className="block space-y-2"><span className="text-sm font-semibold text-foreground">Administrative note</span><textarea rows={3} value={adminRemarks} onChange={(event) => setAdminRemarks(event.target.value)} placeholder="Add context for the assigned team" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/10" /></label><NativeSelect label="Status" value={complaint.status} onChange={(value) => onUpdate({ status: value as ComplaintStatus }, `Status changed to ${value}`)} options={["Pending", "Under Review", "Assigned", "In Progress", "Resolved", "Closed", "Reopened"]} /><Button className="w-full" onClick={() => { onUpdate({ deadline, remarks: adminRemarks }, "Assignment details saved"); setMessage("Assignment details saved."); }}>Save assignment</Button></section>}
        {role === "staff" && <section className="rounded-lg border border-staff/20 bg-card p-5"><div className="flex items-center gap-2"><Wrench className="size-4 text-staff" /><h2 className="font-display text-base font-semibold text-foreground">Work update</h2></div><p className="mt-2 text-xs leading-5 text-muted-foreground">Add your notes and a photo of the completed work before marking this resolved.</p><label className="mt-4 block space-y-2"><span className="text-sm font-semibold text-foreground">Work notes</span><textarea rows={4} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Describe the work completed or next steps" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/10" /></label><input ref={proofRef} className="sr-only" type="file" accept="image/*" onChange={onProofSelect} /><Button className="mt-3 w-full" variant="outline" onClick={() => proofRef.current?.click()}><Upload /> Upload resolution proof</Button>{proof.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{proof.map((image, index) => <img key={`${image.slice(0, 18)}-${index}`} src={image} alt={`Proof image ${index + 1}`} className="size-14 rounded border border-border object-cover" />)}</div>}<div className="mt-4 grid gap-2">{complaint.status === "Assigned" && <Button variant="secondary" onClick={() => staffAction("In Progress", "Work started")}>Start work <ArrowRight /></Button>}{complaint.status !== "Resolved" && complaint.status !== "Closed" && <Button disabled={!notes.trim() || proof.length === 0} onClick={() => staffAction("Resolved", "Marked as resolved. Waiting for student confirmation.")}>Mark as resolved <CheckCircle2 /></Button>}</div><p className="mt-3 text-[11px] leading-5 text-muted-foreground">A work note and at least one proof photo are required to resolve the task.</p></section>}
        {role === "student" && complaint.status === "Resolved" && <section className="rounded-lg border border-success/20 bg-success/5 p-5"><h2 className="font-display text-base font-semibold text-foreground">Is this issue fixed?</h2><p className="mt-2 text-sm leading-5 text-muted-foreground">Review the team's notes and photo, then confirm or send it back for another look.</p><Button className="mt-4 w-full" onClick={() => { onUpdate({ status: "Closed" }, "Resolution confirmed by student"); setMessage("Thanks for confirming. This complaint is now closed."); }}>Confirm resolution <Check /></Button><Button className="mt-2 w-full" variant="outline" onClick={() => setReopenOpen((current) => !current)}>Reopen complaint</Button>{reopenOpen && <div className="mt-3 space-y-2"><textarea rows={3} value={reopenReason} onChange={(event) => setReopenReason(event.target.value)} placeholder="Tell the team what still needs attention" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/10" /><Button variant="destructive" className="w-full" disabled={!reopenReason.trim()} onClick={() => { onUpdate({ status: "Reopened", reopenReason }, "Complaint reopened by student"); setReopenOpen(false); setMessage("Your complaint has been reopened for another review."); }}>Send back to team</Button></div>}</section>}
      </aside>
    </div>
  </>;
}

function StaffDirectory({ staff, complaints, onSave }: { staff: StaffMember[]; complaints: Complaint[]; onSave: (staff: StaffMember[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [id, setId] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [notice, setNotice] = useState("");
  const addStaff = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (staff.some((member) => member.id.toLowerCase() === id.toLowerCase())) { setNotice("That staff ID is already in use."); return; }
    onSave([...staff, { id: id.toUpperCase(), name, specialty, email: `${id.toLowerCase()}@northlake.edu`, availability: "Available" }]);
    setName(""); setId(""); setSpecialty(""); setAdding(false); setNotice("Staff member added to the demonstration directory.");
  };
  return <>
    <PageTitle eyebrow="ADMINISTRATION" title="Staff management" description="See who is available, where they specialize, and how work is distributed." action={<Button onClick={() => setAdding((current) => !current)}><Plus /> Add staff member</Button>} />
    {notice && <p role="status" className="mb-4 rounded-md bg-success/10 px-4 py-3 text-sm text-success">{notice}</p>}
    {adding && <form onSubmit={addStaff} className="mb-5 grid gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-4"><TextInput label="Full name" value={name} onChange={setName} placeholder="e.g. Sam Rivera" required /><TextInput label="Staff ID" value={id} onChange={setId} placeholder="STAFF005" required /><TextInput label="Specialty" value={specialty} onChange={setSpecialty} placeholder="e.g. HVAC" required /><div className="flex items-end gap-2"><Button type="submit">Save staff</Button><Button type="button" variant="outline" onClick={() => setAdding(false)}>Cancel</Button></div></form>}
    <div className="overflow-hidden rounded-lg border border-border bg-card"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="bg-muted/50 text-[11px] font-bold uppercase tracking-wide text-muted-foreground"><tr><th className="px-4 py-3">Staff member</th><th className="px-4 py-3">Specialization</th><th className="px-4 py-3">Availability</th><th className="px-4 py-3">Active tasks</th><th className="px-4 py-3">Completed</th><th className="px-4 py-3">Capacity</th></tr></thead><tbody>{staff.map((member) => { const assigned = complaints.filter((complaint) => complaint.staffId === member.id && !["Resolved", "Closed"].includes(complaint.status)).length; const completed = complaints.filter((complaint) => complaint.staffId === member.id && ["Resolved", "Closed"].includes(complaint.status)).length; return <tr key={member.id} className="border-t border-border"><td className="px-4 py-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-admin/10 text-xs font-bold text-admin">{member.name.split(" ").map((part) => part[0]).join("")}</span><div><p className="text-sm font-semibold text-foreground">{member.name}</p><p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{member.id}</p></div></div></td><td className="px-4 py-4 text-sm text-muted-foreground">{member.specialty}</td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${member.availability === "Off duty" ? "bg-muted text-muted-foreground" : member.availability === "On site" ? "bg-staff/10 text-staff" : "bg-success/10 text-success"}`}>{member.availability}</span></td><td className="px-4 py-4 text-sm font-semibold text-foreground">{assigned}</td><td className="px-4 py-4 text-sm font-semibold text-foreground">{completed}</td><td className="px-4 py-4"><div className="flex items-center gap-2"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted"><span className={`block h-full rounded-full ${assigned >= 3 ? "bg-warning" : "bg-staff"}`} style={{ width: `${Math.min(assigned * 25, 100)}%` }} /></div><span className="text-xs text-muted-foreground">{assigned}/4</span></div></td></tr>; })}</tbody></table></div></div>
  </>;
}

function Insights({ complaints }: { complaints: Complaint[] }) {
  const wifi = complaints.filter((complaint) => complaint.category === "Wi-Fi & Internet");
  const categories = issueCategories.map((category) => ({ name: category, total: complaints.filter((item) => item.category === category).length })).filter((item) => item.total > 0).sort((a, b) => b.total - a.total);
  return <>
    <PageTitle eyebrow="SIMULATED DEMONSTRATION" title="AI insights" description="A practical view of patterns that could help campus teams prevent repeat issues. All recommendations here are simulated." />
    <div className="mb-5 flex items-start gap-3 rounded-lg border border-admin/20 bg-admin/5 p-4"><Sparkles className="mt-0.5 size-5 shrink-0 text-admin" /><p className="text-sm leading-6 text-muted-foreground"><strong className="text-foreground">Advisory only.</strong> These examples use mock data and simple matching rules. Administrators retain final control over categories, urgency, and assignments.</p></div>
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="rounded-lg border border-border bg-card p-5"><div className="flex items-center gap-2"><Wifi className="size-4 text-admin" /><h2 className="font-display text-base font-semibold text-foreground">Recurring issue detection</h2></div><p className="mt-1 text-xs text-muted-foreground">Reports grouped by category and campus location</p>{wifi.length > 0 ? <div className="mt-5 rounded-md border border-admin/20 bg-admin/5 p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-foreground">Network reports may be clustering</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{wifi.length} Wi-Fi report{wifi.length === 1 ? "" : "s"} in the demonstration data. Review access points near Maple Hall.</p></div><Badge variant="outline" className="border-admin/25 bg-admin/10 text-admin">Simulated signal</Badge></div><div className="mt-4 flex items-end gap-1.5">{[2, 4, 3, 5, 3, 6, 4, wifi.length].map((value, index) => <span key={`${value}-${index}`} className="flex-1 rounded-t bg-admin/70" style={{ height: `${18 + value * 7}px` }} />)}</div><p className="mt-2 text-[10px] text-muted-foreground">Recent report frequency · illustrative only</p></div> : <EmptyState title="No repeated category yet" detail="A recurring pattern will appear once reports share a category or location." />}</section>
      <section className="rounded-lg border border-border bg-card p-5"><div className="flex items-center gap-2"><Sparkles className="size-4 text-admin" /><h2 className="font-display text-base font-semibold text-foreground">Suggested preventive actions</h2></div><p className="mt-1 text-xs text-muted-foreground">Based on the mock issues logged</p><div className="mt-4 divide-y divide-border">{[
        [Wifi, "Check access points in Maple Hall", "Inspect the east wing access point and review coverage near the study area."],
        [Building2, "Schedule a facilities walk-through", "Combine small maintenance reports by building to reduce repeat visits."],
        [CalendarDays, "Review deadline coverage", "Confirm a target date for every high-priority report before assignment."],
      ].map(([Icon, title, description]) => { const InsightIcon = Icon as LucideIcon; return <div key={title as string} className="flex gap-3 py-4 first:pt-1"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><InsightIcon className="size-4" /></span><div><p className="text-sm font-semibold text-foreground">{title as string}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{description as string}</p></div></div>; })}</div></section>
      <section className="rounded-lg border border-border bg-card p-5"><h2 className="font-display text-base font-semibold text-foreground">Category mix</h2><p className="mt-1 text-xs text-muted-foreground">Current demonstration complaint volume</p><div className="mt-4 h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={categories} layout="vertical" margin={{ left: 15, right: 20 }}><CartesianGrid horizontal={false} stroke="var(--border)" /><XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} /><YAxis type="category" dataKey="name" width={135} axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} /><Tooltip /><Bar dataKey="total" fill="var(--admin)" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></div></section>
      <section className="rounded-lg border border-border bg-card p-5"><h2 className="font-display text-base font-semibold text-foreground">Similar complaints</h2><p className="mt-1 text-xs text-muted-foreground">Simple text-based demonstration matches</p><div className="mt-4 space-y-3">{categories.slice(0, 4).map((item) => <div key={item.name} className="flex items-center justify-between gap-3 rounded-md border border-border p-3"><div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-lg bg-admin/10 text-admin"><Sparkles className="size-4" /></span><div><p className="text-sm font-semibold text-foreground">{item.name}</p><p className="text-xs text-muted-foreground">{item.total} related demonstration report{item.total === 1 ? "" : "s"}</p></div></div><span className="text-xs font-semibold text-admin">Review group</span></div>)}</div></section>
    </div>
  </>;
}

function Analytics({ complaints, staff }: { complaints: Complaint[]; staff: StaffMember[] }) {
  const [period, setPeriod] = useState("Last 30 days");
  const rows = [
    { period: "Week 1", submitted: 21, resolved: 17 }, { period: "Week 2", submitted: 28, resolved: 22 }, { period: "Week 3", submitted: 24, resolved: 19 }, { period: "Week 4", submitted: complaints.length + 18, resolved: complaints.filter((item) => ["Resolved", "Closed"].includes(item.status)).length + 14 },
  ];
  const exportCsv = () => {
    const headings = ["Complaint ID", "Title", "Category", "Priority", "Status", "Location", "Student", "Staff", "Created"];
    const values = complaints.map((item) => [item.id, item.title, item.category, item.priority, item.status, item.location, item.studentName, item.staffName ?? "Unassigned", formatDate(item.createdAt)]);
    const csv = [headings, ...values].map((row) => row.map((field) => `"${field.replaceAll('"', '""')}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "fixit-campus-report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const resolvedPercent = complaints.length ? Math.round((complaints.filter((item) => ["Resolved", "Closed"].includes(item.status)).length / complaints.length) * 100) : 0;
  return <>
    <PageTitle eyebrow="OPERATIONS REPORTING" title="Analytics & reports" description="Track report volume, resolution progress, and team workload across campus." action={<Button variant="outline" onClick={exportCsv}><Download /> Export CSV</Button>} />
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4"><div className="flex items-center gap-2 text-sm font-semibold text-foreground"><CalendarDays className="size-4 text-admin" />Reporting period</div><NativeSelect value={period} onChange={setPeriod} options={["Last 7 days", "Last 30 days", "This semester", "All time"]} /></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><MetricTile title="Reports received" value={complaints.length} caption={period} icon={MessageSquareText} tone="text-admin bg-admin/10" /><MetricTile title="Resolution rate" value={`${resolvedPercent}%`} caption="Resolved or closed" icon={CheckCircle2} tone="text-success bg-success/10" trend="+6% vs prior period" /><MetricTile title="Average resolution" value="2.4 days" caption="Mock service metric" icon={Clock3} tone="text-primary bg-primary/10" /><MetricTile title="Staff on roster" value={staff.length} caption="Across facilities teams" icon={Users} tone="text-staff bg-staff/10" /></div>
    <div className="mt-5 grid gap-4 xl:grid-cols-[1.4fr_1fr]"><section className="rounded-lg border border-border bg-card p-5"><h2 className="font-display text-base font-semibold text-foreground">Reports received and resolved</h2><p className="mt-1 text-xs text-muted-foreground">A sample trend for the selected period</p><div className="mt-4 h-72"><ResponsiveContainer width="100%" height="100%"><LineChart data={rows} margin={{ top: 8, right: 16, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" /><XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="submitted" name="Received" stroke="var(--admin)" strokeWidth={2.5} dot={{ r: 3 }} /><Line type="monotone" dataKey="resolved" name="Resolved" stroke="var(--success)" strokeWidth={2.5} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></div></section><section className="rounded-lg border border-border bg-card p-5"><h2 className="font-display text-base font-semibold text-foreground">Workload by staff</h2><p className="mt-1 text-xs text-muted-foreground">Open reports currently assigned</p><div className="mt-5 space-y-5">{staff.map((member) => { const amount = complaints.filter((item) => item.staffId === member.id && !["Resolved", "Closed"].includes(item.status)).length; return <div key={member.id}><div className="mb-2 flex justify-between gap-2 text-sm"><span className="font-medium text-foreground">{member.name}</span><span className="text-muted-foreground">{amount} active</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${amount > 2 ? "bg-warning" : "bg-admin"}`} style={{ width: `${Math.min(Math.max(amount * 22, 8), 100)}%` }} /></div></div>; })}</div></section></div>
    <div className="mt-5 rounded-lg border border-border bg-card p-5"><div className="flex items-center gap-2"><AlertCircle className="size-4 text-warning" /><h2 className="font-display text-base font-semibold text-foreground">Deadline watch</h2></div><div className="mt-4 grid gap-3 sm:grid-cols-3"><div className="rounded-md bg-warning/10 p-4"><p className="text-xs font-semibold text-warning">Approaching deadlines</p><p className="mt-1 font-display text-2xl font-semibold text-foreground">{complaints.filter((item) => item.deadline && new Date(item.deadline).getTime() - Date.now() < 3 * 86_400_000 && new Date(item.deadline) > new Date() && !["Resolved", "Closed"].includes(item.status)).length}</p><p className="mt-1 text-xs text-muted-foreground">Due in the next 3 days</p></div><div className="rounded-md bg-error/10 p-4"><p className="text-xs font-semibold text-error">Overdue</p><p className="mt-1 font-display text-2xl font-semibold text-foreground">{complaints.filter((item) => item.deadline && new Date(item.deadline) < new Date() && !["Resolved", "Closed"].includes(item.status)).length}</p><p className="mt-1 text-xs text-muted-foreground">Past target date</p></div><div className="rounded-md bg-success/10 p-4"><p className="text-xs font-semibold text-success">Reminder actions</p><Button variant="link" className="mt-1 h-auto p-0 text-foreground" onClick={() => window.alert("Reminder queued in this demonstration.")}>Simulate reminder <ArrowRight /></Button><p className="mt-1 text-xs text-muted-foreground">No message will be sent</p></div></div></div>
  </>;
}

function Notifications({ complaints, readNotifications, onRead, onOpenComplaint }: { complaints: Complaint[]; readNotifications: string[]; onRead: (id: string) => void; onOpenComplaint: (id: string) => void }) {
  const updates = complaints.slice(0, 8).map((complaint) => ({ id: `${complaint.id}-${complaint.status}`, complaint, label: `${complaint.title} is ${complaint.status.toLowerCase()}.` }));
  return <>
    <PageTitle eyebrow="UPDATES" title="Notifications" description="Recent activity and status changes for your campus reports." action={<Button variant="outline" onClick={() => updates.forEach((item) => onRead(item.id))}>Mark all as read <Check /></Button>} />
    {updates.length === 0 ? <EmptyState title="You're all caught up" detail="New activity will appear here when a report is submitted or updated." /> : <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">{updates.map(({ id, complaint, label }) => <div key={id} className={`flex items-start gap-4 px-4 py-4 sm:px-5 ${readNotifications.includes(id) ? "" : "bg-primary/[0.035]"}`}><span className={`mt-1 grid size-9 shrink-0 place-items-center rounded-full ${readNotifications.includes(id) ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"}`}><Bell className="size-4" /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-foreground">{label}</p><p className="mt-1 text-xs text-muted-foreground">{complaint.id} · {formatDate(complaint.updatedAt)}</p><Button variant="link" size="sm" className="mt-2 h-auto p-0" onClick={() => { onRead(id); onOpenComplaint(complaint.id); }}>View complaint <ArrowRight /></Button></div>{!readNotifications.includes(id) && <span className="mt-2 size-2 rounded-full bg-primary" aria-label="Unread" />}</div>)}</div>}
  </>;
}

function ProfileSettings({ role, profile, onSave, onReturnToRoles }: { role: Role; profile: UserProfile; onSave: (profile: UserProfile) => void; onReturnToRoles: () => void }) {
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);
  const update = (key: keyof UserProfile, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));
  return <>
    <PageTitle eyebrow="PERSONAL" title={role === "administrator" ? "Workspace settings" : "Profile & settings"} description="Keep your contact details and update preferences current." />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(270px,0.8fr)]"><form className="space-y-5 rounded-lg border border-border bg-card p-5 sm:p-6" onSubmit={(event) => { event.preventDefault(); onSave(form); setSaved(true); }}><div className="flex items-center gap-4 border-b border-border pb-5"><span className="grid size-14 place-items-center rounded-full bg-primary/10 font-display text-lg font-bold text-primary">{form.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><div><p className="font-display text-base font-semibold text-foreground">{form.name}</p><p className="mt-1 text-xs text-muted-foreground">{form.email}</p></div></div><div className="grid gap-4 sm:grid-cols-2"><TextInput label="Full name" value={form.name} onChange={(value) => update("name", value)} required /><TextInput label="Email address" value={form.email} onChange={(value) => update("email", value)} type="email" required /><TextInput label="University roll number" value={form.rollNumber} onChange={(value) => update("rollNumber", value)} placeholder="e.g. NL-2024-0182" /><TextInput label="Department" value={form.department} onChange={(value) => update("department", value)} placeholder="e.g. Computer Science" /><TextInput label="Phone number" value={form.phone} onChange={(value) => update("phone", value)} placeholder="Optional" /></div><div className="flex items-center justify-between border-t border-border pt-4"><p className="text-sm font-semibold text-foreground">Email updates</p><Checkbox checked={form.emailUpdates} onCheckedChange={(value) => update("emailUpdates", value === true)} /></div><div className="flex items-center justify-between border-t border-border pt-4"><div><p className="text-sm font-semibold text-foreground">Status notifications</p><p className="mt-1 text-xs text-muted-foreground">Get notified when a complaint changes status.</p></div><Checkbox checked={form.statusUpdates} onCheckedChange={(value) => update("statusUpdates", value === true)} /></div><div className="flex items-center justify-between gap-3 border-t border-border pt-4">{saved && <span role="status" className="text-sm font-medium text-success">Changes saved.</span>}<Button className="ml-auto" type="submit">Save profile <Check /></Button></div></form><aside className="space-y-4"><section className="rounded-lg border border-border bg-card p-5"><h2 className="font-display text-base font-semibold text-foreground">Your workspace</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">You are viewing FixIt as a <strong className="text-foreground">{roleAccent[role].name}</strong>. Your role affects which reports and tools are visible in this demonstration.</p><Button variant="outline" className="mt-4 w-full" onClick={onReturnToRoles}>Switch role <ArrowRight /></Button></section><section className="rounded-lg border border-warning/20 bg-warning/5 p-5"><div className="flex items-center gap-2"><ShieldCheck className="size-4 text-warning" /><h2 className="font-display text-sm font-semibold text-foreground">Demonstration account</h2></div><p className="mt-2 text-xs leading-5 text-muted-foreground">Profile and workflow changes are stored in this browser only. This demonstration does not provide production-level security or connect to a campus system.</p></section></aside></div>
  </>;
}

function HelpSupport() {
  const [topic, setTopic] = useState("Reporting an issue");
  return <><PageTitle eyebrow="SUPPORT" title="Help & support" description="A quick guide to common FixIt workflows." /><div className="grid gap-4 lg:grid-cols-[280px_1fr]"><nav className="space-y-1 rounded-lg border border-border bg-card p-2">{["Reporting an issue", "Tracking a complaint", "Resolution confirmation", "Privacy & safety"].map((item) => <Button key={item} variant={topic === item ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => setTopic(item)}>{item}</Button>)}</nav><section className="rounded-lg border border-border bg-card p-6"><span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary"><CircleHelp className="size-5" /></span><h2 className="mt-4 font-display text-lg font-semibold text-foreground">{topic}</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">{topic === "Reporting an issue" ? "Choose a clear title, the closest category, and an exact campus location. A photo can help the maintenance team understand what to bring." : topic === "Tracking a complaint" ? "Open My complaints at any time to see the latest status and timeline. If a team is assigned, their name and specialty will appear with the report." : topic === "Resolution confirmation" ? "When a staff member marks a complaint resolved, review their notes and proof photo. Confirm the fix if it is complete, or reopen the report with a short explanation." : "Please do not include passwords, financial details, or sensitive personal information in a report. This demonstration stores data only in the current browser."}</p><div className="mt-5 rounded-md bg-muted/50 p-4"><p className="text-xs font-semibold text-foreground">Still need help?</p><p className="mt-1 text-xs text-muted-foreground">Contact the campus facilities office during regular campus hours.</p></div></section></div></>;
}

function InsightsWorkspace({ role, snapshot, view, selectedComplaintId, dark, onNavigate, onSelectComplaint, onSubmitComplaint, onUpdateComplaint, onProfileSave, onStaffSave, onNotificationRead, onThemeToggle, onLogout, onReturnToRoles }: WorkspaceProps) {
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const activeNav = navigation[role].find((item) => item.id === view) ?? (view === "details" ? { id: "complaints" as WorkspaceView, label: "Complaint details", icon: MessageSquareText } : undefined);
  const complaintsForRole = useMemo(() => role === "student" ? snapshot.complaints.filter((item) => item.studentEmail === snapshot.profile?.email) : role === "staff" ? snapshot.complaints.filter((item) => item.staffId === "STAFF001") : snapshot.complaints, [role, snapshot.complaints, snapshot.profile?.email]);
  const searchResults = query.trim() ? complaintsForRole.filter((item) => [item.id, item.title, item.category, item.location].some((value) => value.toLowerCase().includes(query.toLowerCase()))).slice(0, 5) : [];
  const updateView = (next: WorkspaceView) => { onNavigate(next); setMobileOpen(false); setNotificationsOpen(false); };
  const unread = complaintsForRole.filter((item) => !snapshot.readNotifications.includes(`${item.id}-${item.status}`)).length;
  const recentNotifications = complaintsForRole.slice(0, 4);
  const activeComplaint = selectedComplaintId ? snapshot.complaints.find((item) => item.id === selectedComplaintId) : undefined;

  const sidebar = <aside className={`flex h-full flex-col border-r border-border bg-card transition-[width] duration-200 ${collapsed ? "w-[76px]" : "w-[250px]"}`}>
    <div className={`flex h-[72px] items-center border-b border-border ${collapsed ? "justify-center px-2" : "justify-between px-5"}`}><div className="flex items-center gap-3"><span className={`grid size-9 shrink-0 place-items-center rounded-lg text-primary-foreground ${roleAccent[role].accentBg}`}><Wrench className="size-5" /></span>{!collapsed && <div><p className="font-display text-lg font-bold leading-tight text-foreground">FixIt</p><p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Campus workspace</p></div>}</div>{!collapsed && <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${roleAccent[role].accentText} ${roleAccent[role].accentBg}/10`}>{roleAccent[role].name}</span>}</div>
    <div className={`px-3 pt-5 ${collapsed ? "px-2" : ""}`}><p className={`mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground ${collapsed ? "sr-only" : ""}`}>Workspace</p><nav className="space-y-1">{navigation[role].map(({ id, label, icon: Icon }) => <Button key={id} variant={view === id || (view === "details" && id === "complaints") ? "secondary" : "ghost"} className={`h-10 w-full ${collapsed ? "justify-center px-0" : "justify-start"} ${view === id ? `${roleAccent[role].accentText} bg-muted` : "text-muted-foreground"}`} onClick={() => updateView(id)} aria-label={collapsed ? label : undefined} title={collapsed ? label : undefined}><Icon className="size-[18px] shrink-0" />{!collapsed && <span className="truncate">{label}</span>}{!collapsed && id === "notifications" && unread > 0 && <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-error px-1 text-[10px] font-bold text-primary-foreground">{unread}</span>}</Button>)}</nav></div>
    <div className="mt-auto space-y-1 border-t border-border p-3">{!collapsed && <div className="mb-2 rounded-md bg-muted/50 p-3"><p className="text-[11px] font-semibold text-foreground">Report. Resolve. Improve.</p><p className="mt-1 text-[10px] leading-4 text-muted-foreground">Every update helps campus work better.</p></div>}<Button variant="ghost" className={`h-10 w-full text-muted-foreground ${collapsed ? "justify-center px-0" : "justify-start"}`} onClick={onReturnToRoles} title={collapsed ? "Switch role" : undefined}><Users className="size-[18px]" />{!collapsed && "Switch role"}</Button><Button variant="ghost" className={`h-10 w-full text-muted-foreground ${collapsed ? "justify-center px-0" : "justify-start"}`} onClick={onLogout} title={collapsed ? "Sign out" : undefined}><LogOut className="size-[18px]" />{!collapsed && "Sign out"}</Button></div>
  </aside>;

  const currentTitle = activeNav?.label ?? (view === "details" ? "Complaint details" : "Workspace");
  const viewContent = () => {
    if (view === "overview") return <Overview role={role} profile={snapshot.profile ?? { name: "Jordan Lee", email: "", rollNumber: "", department: "", phone: "", emailUpdates: true, statusUpdates: true }} complaints={snapshot.complaints} staff={snapshot.staff} onNavigate={updateView} onOpenComplaint={(id) => { onSelectComplaint(id); updateView("details"); }} />;
    if (view === "report") return <ReportForm onSubmit={onSubmitComplaint} onCancel={() => updateView("complaints")} />;
    if (["complaints", "assignments", "tasks", "in-progress", "completed"].includes(view)) return <ComplaintList role={role} profile={snapshot.profile ?? { name: "", email: "", rollNumber: "", department: "", phone: "", emailUpdates: true, statusUpdates: true }} complaints={snapshot.complaints} view={view} onOpenComplaint={(id) => { onSelectComplaint(id); updateView("details"); }} />;
    if (view === "details") return activeComplaint ? <ComplaintDetails key={`${activeComplaint.id}-${activeComplaint.status}`} role={role} complaint={activeComplaint} staff={snapshot.staff} onBack={() => updateView(role === "staff" ? "tasks" : role === "administrator" ? "complaints" : "complaints")} onUpdate={(patch, activity) => onUpdateComplaint(activeComplaint.id, patch, activity)} /> : <EmptyState title="Complaint not found" detail="This report may have been removed from the demonstration data." action={<Button onClick={() => updateView("complaints")}>Back to complaints</Button>} />;
    if (view === "staff") return <StaffDirectory staff={snapshot.staff} complaints={snapshot.complaints} onSave={onStaffSave} />;
    if (view === "insights") return <Insights complaints={snapshot.complaints} />;
    if (view === "analytics") return <Analytics complaints={snapshot.complaints} staff={snapshot.staff} />;
    if (view === "notifications") return <Notifications complaints={complaintsForRole} readNotifications={snapshot.readNotifications} onRead={onNotificationRead} onOpenComplaint={(id) => { onSelectComplaint(id); updateView("details"); }} />;
    if (view === "support") return <HelpSupport />;
    if (view === "profile" || view === "settings") return <ProfileSettings role={role} profile={snapshot.profile ?? { name: "Jordan Lee", email: "", rollNumber: "", department: "", phone: "", emailUpdates: true, statusUpdates: true }} onSave={onProfileSave} onReturnToRoles={onReturnToRoles} />;
    return null;
  };

  return <div className={`min-h-screen bg-background text-foreground ${dark ? "dark" : ""}`}>
    <div className="flex min-h-screen">
      <div className="hidden shrink-0 md:block">{sidebar}</div>
      {mobileOpen && <div className="fixed inset-0 z-50 flex md:hidden"><button type="button" aria-label="Close navigation" className="absolute inset-0 bg-foreground/40" onClick={() => setMobileOpen(false)} /><div className="relative z-10 shadow-xl">{sidebar}</div><Button variant="secondary" size="icon" className="absolute left-[266px] top-4 z-20" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X /></Button></div>}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <Button variant="ghost" size="icon" className="hidden md:inline-flex" onClick={() => setCollapsed((current) => !current)} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}><Menu /></Button>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu /></Button>
          <div className="hidden items-center gap-2 text-sm sm:flex"><span className="text-muted-foreground">Workspace</span><ChevronRight className="size-3.5 text-muted-foreground" /><span className="font-semibold text-foreground">{currentTitle}</span></div>
          <div className="relative ml-auto hidden w-full max-w-[330px] md:block"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && searchResults[0]) { onSelectComplaint(searchResults[0].id); updateView("details"); setQuery(""); } }} placeholder="Search complaints…" className="h-9 w-full rounded-md border border-input bg-card pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10" />{searchResults.length > 0 && <div className="absolute left-0 right-0 top-11 overflow-hidden rounded-md border border-border bg-popover shadow-lg">{searchResults.map((item) => <button type="button" key={item.id} className="block w-full border-b border-border px-3 py-2.5 text-left last:border-0 hover:bg-muted" onClick={() => { onSelectComplaint(item.id); updateView("details"); setQuery(""); }}><span className="block truncate text-sm font-medium text-foreground">{item.title}</span><span className="mt-0.5 block text-xs text-muted-foreground">{item.id} · {item.location}</span></button>)}</div>}</div>
          <Button variant="ghost" size="icon" onClick={onThemeToggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title="Toggle theme">{dark ? <Sun /> : <Moon />}</Button>
          <div className="relative"><Button variant="ghost" size="icon" onClick={() => { setNotificationsOpen((current) => !current); setProfileMenuOpen(false); }} aria-label="Open notifications"><Bell />{unread > 0 && <span className="absolute right-1 top-1 size-2 rounded-full bg-error ring-2 ring-background" />}</Button>{notificationsOpen && <div className="absolute right-0 top-11 z-40 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-lg border border-border bg-popover shadow-xl"><div className="flex items-center justify-between border-b border-border px-4 py-3"><div><p className="text-sm font-semibold text-foreground">Notifications</p><p className="text-xs text-muted-foreground">{unread} unread updates</p></div><Button variant="ghost" size="sm" onClick={() => updateView("notifications")}>See all</Button></div>{recentNotifications.length ? recentNotifications.map((item) => <button key={item.id} type="button" className="flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left last:border-0 hover:bg-muted/50" onClick={() => { onSelectComplaint(item.id); updateView("details"); }}><span className="mt-1 size-2 shrink-0 rounded-full bg-primary" /><span><span className="block text-sm font-medium text-foreground">{item.title}</span><span className="mt-1 block text-xs text-muted-foreground">Status: {item.status}</span></span></button>) : <p className="px-4 py-5 text-sm text-muted-foreground">No updates yet.</p>}</div>}</div>
          <div className="relative"><Button variant="ghost" className="h-10 gap-2 px-1.5" onClick={() => { setProfileMenuOpen((current) => !current); setNotificationsOpen(false); }} aria-label="Open profile menu"><span className={`grid size-8 place-items-center rounded-full text-xs font-bold text-primary-foreground ${roleAccent[role].accentBg}`}>{(snapshot.profile?.name ?? "JL").split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span className="hidden text-left sm:block"><span className="block max-w-[110px] truncate text-xs font-semibold text-foreground">{snapshot.profile?.name}</span><span className="block text-[10px] text-muted-foreground">{roleAccent[role].name}</span></span><ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" /></Button>{profileMenuOpen && <div className="absolute right-0 top-12 z-40 w-52 rounded-lg border border-border bg-popover p-1.5 shadow-xl"><Button variant="ghost" className="w-full justify-start" onClick={() => updateView(role === "administrator" ? "settings" : "profile")}><UserRound /> Profile & settings</Button><Button variant="ghost" className="w-full justify-start" onClick={onReturnToRoles}><Users /> Switch workspace</Button><Button variant="ghost" className="w-full justify-start text-error" onClick={onLogout}><LogOut /> Sign out</Button></div>}</div>
        </header>
        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{viewContent()}</main>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-4 text-[11px] text-muted-foreground sm:px-6 lg:px-8"><span>FixIt · Campus issue resolution</span><span>Frontend demonstration · Changes stay in this browser</span></footer>
      </div>
    </div>
  </div>;
}

export function Workspace(props: WorkspaceProps) {
  return <InsightsWorkspace {...props} />;
}