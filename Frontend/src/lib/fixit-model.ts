export type Role = "student" | "administrator" | "staff";

export type ComplaintStatus =
  | "Pending"
  | "Under Review"
  | "Assigned"
  | "In Progress"
  | "Resolved"
  | "Closed"
  | "Reopened";

export type Priority = "Low" | "Medium" | "High" | "Critical";

export const issueCategories = [
  "Wi-Fi & Internet",
  "Electricity",
  "Water Supply",
  "Cleanliness",
  "Hostel Maintenance",
  "Classroom Maintenance",
  "Infrastructure",
  "Other",
] as const;

export type IssueCategory = (typeof issueCategories)[number];

export type UserProfile = {
  name: string;
  email: string;
  rollNumber: string;
  department: string;
  phone: string;
  emailUpdates: boolean;
  statusUpdates: boolean;
};

export type TimelineItem = {
  label: string;
  detail: string;
  at: string;
};

export type Complaint = {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  priority: Priority;
  status: ComplaintStatus;
  studentName: string;
  studentEmail: string;
  location: string;
  building: string;
  room: string;
  remarks: string;
  imageData: string[];
  resolutionProof: string[];
  staffId: string | null;
  staffName: string | null;
  deadline: string;
  resolutionNotes: string;
  reopenReason: string;
  createdAt: string;
  updatedAt: string;
  timeline: TimelineItem[];
};

export type StaffMember = {
  id: string;
  name: string;
  specialty: string;
  email: string;
  availability: "Available" | "On site" | "Off duty";
};

export type DemoAccount = {
  name: string;
  email: string;
  password: string;
};

export type FixItSnapshot = {
  account: DemoAccount | null;
  role: Role | null;
  profile: UserProfile | null;
  complaints: Complaint[];
  accounts: DemoAccount[];
  staff: StaffMember[];
  readNotifications: string[];
};

export const demoStaff: StaffMember[] = [
  { id: "STAFF001", name: "Marcus Reed", specialty: "Electrical & lighting", email: "marcus.reed@northlake.edu", availability: "On site" },
  { id: "STAFF002", name: "Priya Nair", specialty: "Network & IT", email: "priya.nair@northlake.edu", availability: "Available" },
  { id: "STAFF003", name: "Daniel Kim", specialty: "Plumbing & water", email: "daniel.kim@northlake.edu", availability: "Available" },
  { id: "STAFF004", name: "Elena Torres", specialty: "Facilities & cleaning", email: "elena.torres@northlake.edu", availability: "Off duty" },
];

const demoAccount: DemoAccount = {
  name: "Jordan Lee",
  email: "student@northlake.edu",
  password: "FixIt2026",
};

export function createEmptySnapshot(): FixItSnapshot {
  return {
    account: null,
    role: null,
    profile: null,
    complaints: [],
    accounts: [demoAccount],
    staff: demoStaff,
    readNotifications: [],
  };
}

export function loadFixItSnapshot(): FixItSnapshot {
  if (typeof window === "undefined") return createEmptySnapshot();
  try {
    const raw = window.localStorage.getItem("fixit-demo-v1");
    if (!raw) return createEmptySnapshot();
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object") return createEmptySnapshot();
    const snapshot = parsed as Partial<FixItSnapshot>;
    const fallback = createEmptySnapshot();
    return {
      account: snapshot.account ?? null,
      role: snapshot.role ?? null,
      profile: snapshot.profile ?? null,
      complaints: Array.isArray(snapshot.complaints) ? snapshot.complaints : [],
      accounts: Array.isArray(snapshot.accounts) ? snapshot.accounts : fallback.accounts,
      staff: Array.isArray(snapshot.staff) ? snapshot.staff : fallback.staff,
      readNotifications: Array.isArray(snapshot.readNotifications) ? snapshot.readNotifications : [],
    };
  } catch {
    return createEmptySnapshot();
  }
}

export function saveFixItSnapshot(snapshot: FixItSnapshot): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem("fixit-demo-v1", JSON.stringify(snapshot));
  }
}

export function seedComplaints(email: string, studentName: string): Complaint[] {
  const now = Date.now();
  const daysAgo = (days: number) => new Date(now - days * 86_400_000).toISOString();
  const entry = (
    id: string,
    title: string,
    category: IssueCategory,
    status: ComplaintStatus,
    priority: Priority,
    building: string,
    room: string,
    location: string,
    description: string,
    staffId: string | null,
    staffName: string | null,
    days: number,
  ): Complaint => {
    const createdAt = daysAgo(days);
    return {
      id,
      title,
      description,
      category,
      priority,
      status,
      studentName,
      studentEmail: email,
      location,
      building,
      room,
      remarks: "",
      imageData: [],
      resolutionProof: [],
      staffId,
      staffName,
      deadline: new Date(now + 3 * 86_400_000).toISOString().slice(0, 10),
      resolutionNotes: status === "Resolved" ? "Replaced the faulty part and tested the fixture." : "",
      reopenReason: "",
      createdAt,
      updatedAt: createdAt,
      timeline: [
        { label: "Complaint submitted", detail: "Your report was received by campus facilities.", at: createdAt },
        ...(status !== "Pending"
          ? [{ label: status, detail: "The campus team updated this complaint.", at: createdAt }]
          : []),
      ],
    };
  };

  return [
    entry("FX-2048", "Unstable Wi-Fi in the east wing", "Wi-Fi & Internet", "Under Review", "High", "Maple Hall", "3rd floor", "Maple Hall · East Wing", "Wi-Fi drops every few minutes in the east wing study area, especially in the evening.", null, null, 1),
    entry("FX-2041", "Leaking faucet near the laundry room", "Water Supply", "In Progress", "Medium", "Cedar Residence", "Ground floor", "Cedar Residence · Laundry", "The faucet beside the laundry room sink continues to drip and the floor is getting slippery.", "STAFF003", "Daniel Kim", 3),
    entry("FX-2035", "Projector not connecting in Room 214", "Classroom Maintenance", "Assigned", "Low", "North Science Building", "214", "North Science Building · Room 214", "The projector powers on but does not detect a laptop through either HDMI input.", "STAFF002", "Priya Nair", 5),
    entry("FX-2029", "Desk light flickering", "Electricity", "Resolved", "Low", "Maple Hall", "312", "Maple Hall · Room 312", "The desk light has started to flicker when switched on.", "STAFF001", "Marcus Reed", 8),
  ];
}

export function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export function getRoleLabel(role: Role): string {
  if (role === "administrator") return "Administrator";
  if (role === "staff") return "Maintenance staff";
  return "Student";
}