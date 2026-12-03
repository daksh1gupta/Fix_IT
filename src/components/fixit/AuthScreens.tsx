import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Role, UserProfile } from "@/lib/fixit-model";
import { getRoleLabel } from "@/lib/fixit-model";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export type AuthView = "login" | "signup" | "forgot" | "roles" | "admin-verify" | "staff-verify";
type AuthAction = "login" | "signup" | "forgot";

type AuthScreensProps = {
  view: AuthView;
  profile: UserProfile | null;
  onViewChange: (view: AuthView) => void;
  onAuthenticate: (action: AuthAction, values: { name: string; email: string; password: string }) => { error?: string; message?: string };
  onChooseRole: (role: Role) => void;
  onVerify: (role: "administrator" | "staff", identifier: string, password: string) => boolean;
  onLogout: () => void;
};

function FixItMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${inverse ? "bg-background text-primary" : "bg-primary text-primary-foreground"}`} aria-hidden="true">
      <Wrench className="size-5" strokeWidth={2.2} />
      <span className="sr-only">FixIt</span>
    </span>
  );
}

function BrandLockup({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <FixItMark inverse={inverse} />
      <span className={`font-display text-xl font-bold ${inverse ? "text-background" : "text-foreground"}`}>FixIt</span>
    </div>
  );
}

function CampusIllustration() {
  return (
    <div className="relative mx-auto flex h-64 w-full max-w-[470px] items-center justify-center" aria-label="Campus teams working together to resolve issues">
      <div className="absolute inset-x-7 top-1/2 h-px -translate-y-1/2 bg-background/20" />
      <div className="absolute left-1/2 top-7 h-48 w-px -translate-x-1/2 bg-background/20" />
      <div className="absolute left-[13%] top-[17%] size-3 rounded-full bg-student" />
      <div className="absolute right-[14%] top-[20%] size-2 rounded-full bg-staff" />
      <div className="absolute bottom-[18%] left-[20%] size-2 rounded-full bg-warning" />
      <div className="absolute bottom-[15%] right-[22%] size-3 rounded-full bg-admin" />
      <div className="relative grid size-32 place-items-center rounded-[28px] border border-background/20 bg-background/10 shadow-2xl backdrop-blur-sm">
        <div className="grid size-20 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <CheckCircle2 className="size-11" strokeWidth={1.6} />
        </div>
        <span className="absolute -right-5 -top-4 grid size-11 place-items-center rounded-xl border border-background/15 bg-background text-student shadow-lg"><GraduationCap className="size-5" /></span>
        <span className="absolute -bottom-4 -left-5 grid size-11 place-items-center rounded-xl border border-background/15 bg-background text-staff shadow-lg"><Wrench className="size-5" /></span>
      </div>
      <div className="absolute left-[3%] top-[34%] rounded-lg border border-background/15 bg-background/10 px-3 py-2 text-xs font-medium text-background/90">Report received</div>
      <div className="absolute bottom-[29%] right-[3%] rounded-lg border border-background/15 bg-background/10 px-3 py-2 text-xs font-medium text-background/90">Team assigned</div>
      <div className="absolute right-[4%] top-[5%] rounded-lg border border-background/15 bg-background/10 px-3 py-2 text-xs font-medium text-background/90">Resolution confirmed</div>
      <svg className="absolute inset-0 size-full" viewBox="0 0 470 256" fill="none" aria-hidden="true">
        <path d="M62 112C93 72 135 66 177 92M291 79C333 60 373 66 411 100M87 194C131 215 160 209 189 181M291 181C340 206 381 201 408 171" stroke="currentColor" strokeOpacity=".23" strokeWidth="1.5" strokeDasharray="4 6" />
      </svg>
    </div>
  );
}

function AuthField({ label, type, value, onChange, placeholder, autoComplete, endAdornment }: {
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete?: string;
  endAdornment?: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <span className="relative block">
        <input
          className="h-12 w-full rounded-lg border border-input bg-background px-3.5 pr-11 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10"
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
        />
        {endAdornment}
      </span>
    </label>
  );
}

function AuthLayout({ children, view }: { children: React.ReactNode; view: AuthView }) {
  const isCompact = view === "roles" || view === "admin-verify" || view === "staff-verify";
  return (
    <main className="min-h-screen bg-background">
      <div className="grid min-h-screen lg:grid-cols-[minmax(430px,0.94fr)_minmax(540px,1.06fr)]">
        <section className="relative hidden overflow-hidden bg-foreground px-12 py-10 text-background lg:flex lg:flex-col xl:px-[max(3rem,calc((100vw-1240px)/2))]">
          <div className="absolute -right-40 -top-40 size-[520px] rounded-full border border-background/10" />
          <div className="absolute -right-16 -top-16 size-[360px] rounded-full border border-background/10" />
          <div className="absolute -bottom-48 -left-40 size-[500px] rounded-full border border-background/10" />
          <BrandLockup inverse />
          <div className="relative z-10 my-auto max-w-[530px] py-12">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-background/15 bg-background/5 px-3 py-1.5 text-xs font-semibold tracking-wide text-background/80">
              <span className="size-1.5 rounded-full bg-staff" /> CAMPUS OPERATIONS, IN SYNC
            </div>
            <h1 className="max-w-[510px] font-display text-[42px] font-semibold leading-[1.14]">A better campus starts with a simple report.</h1>
            <p className="mt-5 max-w-[450px] text-[15px] leading-7 text-background/70">One clear path from the first report to a fix you can see. Keep campus teams connected and every update in reach.</p>
            <CampusIllustration />
            <div className="grid grid-cols-3 gap-3 border-t border-background/15 pt-5">
              {[
                [Sparkles, "Smart reporting"],
                [CheckCircle2, "Transparent tracking"],
                [Wrench, "Faster resolution"],
              ].map(([Icon, label]) => {
                const FeatureIcon = Icon as LucideIcon;
                return <div key={label as string} className="flex items-center gap-2 text-xs font-medium leading-5 text-background/75"><FeatureIcon className="size-4 shrink-0 text-staff" />{label as string}</div>;
              })}
            </div>
          </div>
          <p className="relative z-10 text-xs text-background/45">Report. Resolve. Improve.</p>
        </section>
        <section className={`flex min-h-screen items-center justify-center px-5 py-9 sm:px-10 ${isCompact ? "lg:px-12" : "lg:px-16"}`}>
          <div className={`w-full ${isCompact ? "max-w-[680px]" : "max-w-[440px]"}`}>
            <div className="mb-9 lg:hidden"><BrandLockup /></div>
            {children}
            <p className="mt-10 text-center text-xs text-muted-foreground">FixIt campus workspace <span className="mx-1.5">·</span> Demonstration experience</p>
          </div>
        </section>
      </div>
    </main>
  );
}

export function AuthScreens({ view, profile, onViewChange, onAuthenticate, onChooseRole, onVerify, onLogout }: AuthScreensProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [remember, setRemember] = useState(true);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [verifyPassword, setVerifyPassword] = useState("");

  const submitAuth = (event: FormEvent<HTMLFormElement>, action: AuthAction) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (action === "signup" && password !== confirmPassword) {
      setError("Your passwords don't match. Please try again.");
      return;
    }
    if (action === "signup" && !terms) {
      setError("Please accept the terms to create your account.");
      return;
    }
    setBusy(true);
    window.setTimeout(() => {
      const result = onAuthenticate(action, { name, email, password });
      setBusy(false);
      if (result.error) setError(result.error);
      if (result.message) setNotice(result.message);
    }, 420);
  };

  if (view === "roles") {
    const roles: { role: Role; icon: LucideIcon; title: string; desc: string; color: string; action: string }[] = [
      { role: "student", icon: GraduationCap, title: "Student", desc: "Report campus issues, follow updates, and confirm the fix.", color: "text-student bg-student/10", action: "Continue as Student" },
      { role: "administrator", icon: ShieldCheck, title: "Administrator", desc: "Review reports, coordinate teams, and monitor campus operations.", color: "text-admin bg-admin/10", action: "Continue as Administrator" },
      { role: "staff", icon: Wrench, title: "Maintenance staff", desc: "Manage assigned work, share progress, and close the loop.", color: "text-staff bg-staff/10", action: "Continue as Staff" },
    ];
    return (
      <AuthLayout view={view}>
        <div className="mb-8 flex items-center justify-between">
          <BrandLockup />
          <Button variant="ghost" size="sm" onClick={onLogout} aria-label="Sign out"><ArrowLeft /> Sign out</Button>
        </div>
        <p className="text-sm font-semibold text-primary">YOUR WORKSPACE</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-normal text-foreground">How would you like to continue?</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Choose a role to open the tools built around your day.</p>
        {profile && <div className="mt-5 flex items-center gap-3 border-y border-border py-3"><span className="grid size-9 place-items-center rounded-full bg-secondary text-sm font-bold text-foreground">{profile.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><div><p className="text-sm font-semibold text-foreground">{profile.name}</p><p className="text-xs text-muted-foreground">{profile.email}</p></div></div>}
        <div className="mt-6 grid gap-3">
          {roles.map(({ role, icon: Icon, title, desc, color, action }) => (
            <button key={role} type="button" onClick={() => onChooseRole(role)} className="group flex w-full items-center gap-4 rounded-lg border border-border bg-card p-4 text-left transition hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${color}`}><Icon className="size-6" /></span>
              <span className="min-w-0 flex-1"><span className="block font-display text-base font-semibold text-foreground">{title}</span><span className="mt-1 block text-sm leading-5 text-muted-foreground">{desc}</span></span>
              <span className="hidden items-center gap-1 text-xs font-semibold text-primary sm:flex">{action}<ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground sm:hidden" />
            </button>
          ))}
        </div>
      </AuthLayout>
    );
  }

  if (view === "admin-verify" || view === "staff-verify") {
    const role = view === "admin-verify" ? "administrator" : "staff";
    const admin = role === "administrator";
    const Icon = admin ? ShieldCheck : Wrench;
    const verify = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError("");
      if (!onVerify(role, identifier.trim(), verifyPassword)) setError(`That ${admin ? "Admin" : "Staff"} ID or password doesn't match the demo credentials.`);
    };
    return (
      <AuthLayout view={view}>
        <Button variant="ghost" size="sm" className="mb-8 -ml-3" onClick={() => onViewChange("roles")}><ArrowLeft /> Back to roles</Button>
        <div className={`mb-5 grid size-14 place-items-center rounded-2xl ${admin ? "bg-admin/10 text-admin" : "bg-staff/10 text-staff"}`}><Icon className="size-7" /></div>
        <p className="text-sm font-semibold text-muted-foreground">ROLE VERIFICATION</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-foreground">Verify your {admin ? "administrator" : "staff"} access</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Enter your assigned ID and password to continue to the {getRoleLabel(role).toLowerCase()} workspace.</p>
        <form className="mt-7 space-y-5" onSubmit={verify}>
          <AuthField label={admin ? "Admin ID" : "Staff ID"} type="text" value={identifier} onChange={setIdentifier} placeholder={admin ? "e.g. ADMIN001" : "e.g. STAFF001"} autoComplete="username" />
          <AuthField label="Password" type={visible ? "text" : "password"} value={verifyPassword} onChange={setVerifyPassword} placeholder="Enter your password" autoComplete="current-password" endAdornment={<button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setVisible((current) => !current)} aria-label={visible ? "Hide password" : "Show password"}>{visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>} />
          {error && <p role="alert" className="text-sm font-medium text-error">{error}</p>}
          <Button className="h-12 w-full" type="submit">Verify and continue <ArrowRight /></Button>
        </form>
        <div className="mt-6 rounded-lg border border-border bg-muted/60 p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground"><LockKeyhole className="size-3.5" /> Demo access</p>
          <p className="mt-2 text-sm text-foreground">{admin ? "Admin ID: ADMIN001" : "Staff ID: STAFF001"}</p>
          <p className="mt-1 text-sm text-foreground">Password: <span className="font-mono">{admin ? "Admin@123" : "Staff@123"}</span></p>
        </div>
        <p className="mt-5 text-xs leading-5 text-muted-foreground">This verification is for the frontend demonstration only and does not provide production security.</p>
      </AuthLayout>
    );
  }

  const isSignup = view === "signup";
  const isForgot = view === "forgot";
  const heading = isSignup ? "Create your account" : isForgot ? "Reset your password" : "Welcome back";
  const subheading = isSignup ? "Set up your FixIt account to get started." : isForgot ? "We'll send a reset link if the address is registered." : "Sign in to continue to FixIt.";

  return (
    <AuthLayout view={view}>
      <div className="mb-8 hidden lg:block"><BrandLockup /></div>
      <p className="text-sm font-semibold text-primary">{isForgot ? "ACCOUNT RECOVERY" : isSignup ? "JOIN YOUR CAMPUS" : "CAMPUS ISSUE RESOLUTION"}</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-normal text-foreground">{heading}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{subheading}</p>
      {isForgot && <Button variant="ghost" size="sm" className="mt-5 -ml-3" onClick={() => onViewChange("login")}><ArrowLeft /> Back to sign in</Button>}
      <form className="mt-7 space-y-4" onSubmit={(event) => submitAuth(event, isSignup ? "signup" : isForgot ? "forgot" : "login")}>
        {isSignup && <AuthField label="Full name" type="text" value={name} onChange={setName} placeholder="Your name" autoComplete="name" />}
        <AuthField label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@university.edu" autoComplete="email" />
        {!isForgot && <AuthField label="Password" type={visible ? "text" : "password"} value={password} onChange={setPassword} placeholder={isSignup ? "At least 8 characters" : "Enter your password"} autoComplete={isSignup ? "new-password" : "current-password"} endAdornment={<button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setVisible((current) => !current)} aria-label={visible ? "Hide password" : "Show password"}>{visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>} />}
        {isSignup && <AuthField label="Confirm password" type={visible ? "text" : "password"} value={confirmPassword} onChange={setConfirmPassword} placeholder="Enter your password again" autoComplete="new-password" />}
        {view === "login" && <div className="flex items-center justify-between pt-0.5">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground"><Checkbox checked={remember} onCheckedChange={(value) => setRemember(value === true)} />Remember me</label>
          <Button type="button" variant="link" className="h-auto p-0 text-sm" onClick={() => onViewChange("forgot")}>Forgot password?</Button>
        </div>}
        {isSignup && <label className="flex cursor-pointer items-start gap-2 pt-1 text-sm leading-5 text-muted-foreground"><Checkbox className="mt-0.5" checked={terms} onCheckedChange={(value) => setTerms(value === true)} /><span>I agree to the campus service terms and privacy notice.</span></label>}
        {error && <p role="alert" className="rounded-md bg-error/10 px-3 py-2 text-sm font-medium text-error">{error}</p>}
        {notice && <p role="status" className="rounded-md bg-success/10 px-3 py-2 text-sm font-medium text-success">{notice}</p>}
        <Button className="h-12 w-full" type="submit" disabled={busy}>{busy ? <><span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />Please wait…</> : <>{isSignup ? "Create account" : isForgot ? "Send reset link" : "Sign in"}<ArrowRight /></>}</Button>
      </form>
      {view === "login" && <div className="mt-5 rounded-lg border border-border bg-muted/50 px-4 py-3.5">
        <div className="flex items-start gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Sparkles className="size-4" /></span><div className="min-w-0 flex-1"><p className="text-xs font-bold text-foreground">Explore the demo</p><p className="mt-1 text-xs leading-5 text-muted-foreground">student@northlake.edu <span className="mx-1">·</span> FixIt2026</p></div><Button variant="outline" size="sm" onClick={() => { setEmail("student@northlake.edu"); setPassword("FixIt2026"); }}>Use demo</Button></div>
      </div>}
      {!isForgot && <p className="mt-6 text-center text-sm text-muted-foreground">{isSignup ? "Already have an account?" : "New to FixIt?"} <Button variant="link" className="h-auto p-0 font-semibold" onClick={() => { setError(""); setNotice(""); onViewChange(isSignup ? "login" : "signup"); }}>{isSignup ? "Sign in" : "Create an account"}</Button></p>}
      {isForgot && <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground"><Mail className="size-3.5" />Check your university inbox for the next step.</div>}
      {isSignup && <p className="mt-5 text-center text-xs text-muted-foreground"><Check className="mr-1 inline size-3.5 text-success" />Your demonstration account is stored only in this browser.</p>}
    </AuthLayout>
  );
}