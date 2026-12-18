import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AuthScreens, type AuthView } from "@/components/fixit/AuthScreens";
import { Workspace, type NewComplaintInput, type WorkspaceView } from "@/components/fixit/Workspace";
import {
  createEmptySnapshot,
  loadFixItSnapshot,
  saveFixItSnapshot,
  seedComplaints,
  type Complaint,
  type FixItSnapshot,
  type Role,
  type UserProfile,
} from "@/lib/fixit-model";

type Screen = AuthView | "workspace";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FixIt — Campus issue reporting and resolution" },
      { name: "description", content: "Report campus issues, follow transparent progress, and coordinate resolutions with FixIt." },
      { property: "og:title", content: "FixIt — Campus issue reporting and resolution" },
      { property: "og:description", content: "A connected campus workspace for issue reports, maintenance tasks, and resolutions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FixItApp,
});

function makeProfile(name: string, email: string): UserProfile {
  return {
    name,
    email,
    rollNumber: "",
    department: "",
    phone: "",
    emailUpdates: true,
    statusUpdates: true,
  };
}

function FixItApp() {
  const [snapshot, setSnapshot] = useState<FixItSnapshot>(() => createEmptySnapshot());
  const [screen, setScreen] = useState<Screen>("login");
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("overview");
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = loadFixItSnapshot();
    setSnapshot(saved);
    setScreen(saved.account ? (saved.role ? "workspace" : "roles") : "login");
    setDark(window.localStorage.getItem("fixit-theme") === "dark");
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveFixItSnapshot(snapshot);
  }, [snapshot, hydrated]);

  const authenticate = (
    action: "login" | "signup" | "forgot",
    values: { name: string; email: string; password: string },
  ): { error?: string; message?: string } => {
    const email = values.email.trim().toLowerCase();
    if (action === "forgot") {
      return { message: "If this address belongs to an account, a reset link would be sent in a connected campus system." };
    }
    if (action === "signup") {
      if (values.name.trim().length < 2) return { error: "Enter your full name to continue." };
      if (values.password.length < 8) return { error: "Use a password with at least 8 characters." };
      if (snapshot.accounts.some((account) => account.email.toLowerCase() === email)) return { error: "An account with this email already exists. Try signing in instead." };
      const account = { name: values.name.trim(), email, password: values.password };
      const profile = makeProfile(account.name, account.email);
      const seeded = snapshot.complaints.some((complaint) => complaint.studentEmail === email)
        ? snapshot.complaints
        : [...snapshot.complaints, ...seedComplaints(email, account.name)];
      setSnapshot((current) => ({ ...current, account, role: null, profile, accounts: [...current.accounts, account], complaints: seeded }));
      setScreen("roles");
      return {};
    }

    const account = snapshot.accounts.find((item) => item.email.toLowerCase() === email);
    if (!account || account.password !== values.password) return { error: "The email or password doesn't match an account. Try the demo access or create an account." };
    const profile = snapshot.profile?.email.toLowerCase() === email ? snapshot.profile : makeProfile(account.name, account.email);
    const seeded = snapshot.complaints.some((complaint) => complaint.studentEmail === email)
      ? snapshot.complaints
      : [...snapshot.complaints, ...seedComplaints(email, account.name)];
    setSnapshot((current) => ({ ...current, account, role: null, profile, complaints: seeded }));
    setScreen("roles");
    setWorkspaceView("overview");
    return {};
  };

  const chooseRole = (role: Role) => {
    if (role === "student") {
      setSnapshot((current) => ({ ...current, role }));
      setWorkspaceView("overview");
      setScreen("workspace");
      return;
    }
    setScreen(role === "administrator" ? "admin-verify" : "staff-verify");
  };

  const verifyRole = (role: "administrator" | "staff", identifier: string, password: string): boolean => {
    const valid = role === "administrator"
      ? identifier.toUpperCase() === "ADMIN001" && password === "Admin@123"
      : identifier.toUpperCase() === "STAFF001" && password === "Staff@123";
    if (!valid) return false;
    setSnapshot((current) => ({ ...current, role }));
    setWorkspaceView("overview");
    setScreen("workspace");
    return true;
  };

  const logout = () => {
    setSnapshot((current) => ({ ...current, account: null, role: null }));
    setSelectedComplaintId(null);
    setScreen("login");
  };

  const returnToRoles = () => {
    setSnapshot((current) => ({ ...current, role: null }));
    setScreen("roles");
  };

  const submitComplaint = (input: NewComplaintInput) => {
    const now = new Date().toISOString();
    const account = snapshot.account;
    const profile = snapshot.profile;
    if (!account || !profile) return;
    const id = `FX-${(Date.now() % 1_000_000).toString().padStart(6, "0")}`;
    const complaint: Complaint = {
      ...input,
      id,
      priority: "Medium",
      status: "Pending",
      studentName: profile.name,
      studentEmail: account.email,
      resolutionProof: [],
      staffId: null,
      staffName: null,
      deadline: "",
      resolutionNotes: "",
      reopenReason: "",
      createdAt: now,
      updatedAt: now,
      timeline: [{ label: "Complaint submitted", detail: "Your report was received by campus facilities.", at: now }],
    };
    setSnapshot((current) => ({ ...current, complaints: [complaint, ...current.complaints] }));
    setSelectedComplaintId(id);
  };

  const updateComplaint = (id: string, patch: Partial<Complaint>, activity: string) => {
    const now = new Date().toISOString();
    setSnapshot((current) => ({
      ...current,
      complaints: current.complaints.map((complaint) => complaint.id === id
        ? { ...complaint, ...patch, updatedAt: now, timeline: [...complaint.timeline, { label: activity, detail: activity, at: now }] }
        : complaint),
    }));
  };

  const saveProfile = (profile: UserProfile) => {
    setSnapshot((current) => ({ ...current, profile, account: current.account ? { ...current.account, name: profile.name, email: profile.email } : null }));
  };

  const saveStaff = (staff: FixItSnapshot["staff"]) => setSnapshot((current) => ({ ...current, staff }));
  const markNotificationRead = (id: string) => setSnapshot((current) => ({ ...current, readNotifications: current.readNotifications.includes(id) ? current.readNotifications : [...current.readNotifications, id] }));
  const toggleTheme = () => setDark((current) => {
    const next = !current;
    window.localStorage.setItem("fixit-theme", next ? "dark" : "light");
    return next;
  });

  if (!hydrated) return <AuthScreens view="login" profile={null} onViewChange={setScreen} onAuthenticate={authenticate} onChooseRole={chooseRole} onVerify={verifyRole} onLogout={logout} />;
  if (screen !== "workspace" || !snapshot.role) {
    return <AuthScreens view={screen === "workspace" ? "login" : screen} profile={snapshot.profile} onViewChange={setScreen} onAuthenticate={authenticate} onChooseRole={chooseRole} onVerify={verifyRole} onLogout={logout} />;
  }

  const profile = snapshot.profile ?? makeProfile(snapshot.account?.name ?? "Jordan Lee", snapshot.account?.email ?? "student@northlake.edu");
  return <Workspace
    role={snapshot.role}
    profile={profile}
    snapshot={snapshot}
    view={workspaceView}
    selectedComplaintId={selectedComplaintId}
    dark={dark}
    onNavigate={setWorkspaceView}
    onSelectComplaint={setSelectedComplaintId}
    onSubmitComplaint={submitComplaint}
    onUpdateComplaint={updateComplaint}
    onProfileSave={saveProfile}
    onStaffSave={saveStaff}
    onNotificationRead={markNotificationRead}
    onThemeToggle={toggleTheme}
    onLogout={logout}
    onReturnToRoles={returnToRoles}
  />;
}