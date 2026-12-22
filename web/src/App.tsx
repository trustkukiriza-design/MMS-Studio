import { FormEvent, useEffect, useMemo, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapacitorApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import type { Session, User } from "@supabase/supabase-js";
import { LEGAL_VERSION, supabase } from "./lib/supabase";
import { authRedirectUrl, NATIVE_AUTH_CALLBACK } from "./lib/native";
import IntegrationsPage from "./components/IntegrationsPage";
import StoryStudio from "./components/StoryStudio";
import AssetVault from "./components/AssetVault";
import ContentCalendar from "./components/ContentCalendar";
import CampaignsPage from "./components/CampaignsPage";
import AnalyticsPage from "./components/AnalyticsPage";

type AuthMode = "login" | "signup" | "reset";
type Tab = "Overview" | "Story Workshop" | "Story Library" | "Story Bible" | "Production" | "Asset Vault" | "Video Vault" | "Social Command" | "Unified Inbox" | "Calendar" | "Campaigns" | "Analytics" | "Revenue" | "Team" | "Integrations" | "Settings";

const nav: { label: Tab; icon: string; group: string }[] = [
  { label: "Overview", icon: "◫", group: "WORKSPACE" },
  { label: "Story Workshop", icon: "✎", group: "STORY WORLD" },
  { label: "Story Library", icon: "▤", group: "STORY WORLD" },
  { label: "Story Bible", icon: "◇", group: "STORY WORLD" },
  { label: "Production", icon: "◉", group: "STUDIO" },
  { label: "Asset Vault", icon: "▧", group: "STUDIO" },
  { label: "Video Vault", icon: "▣", group: "STUDIO" },
  { label: "Social Command", icon: "◎", group: "PUBLISHING" },
  { label: "Unified Inbox", icon: "▱", group: "PUBLISHING" },
  { label: "Calendar", icon: "▦", group: "PUBLISHING" },
  { label: "Campaigns", icon: "◈", group: "PUBLISHING" },
  { label: "Analytics", icon: "⌁", group: "INTELLIGENCE" },
  { label: "Revenue", icon: "¤", group: "INTELLIGENCE" },
  { label: "Team", icon: "♧", group: "MANAGE" },
  { label: "Integrations", icon: "⌘", group: "MANAGE" },
  { label: "Settings", icon: "⚙", group: "MANAGE" },
];

const mobilePrimary: Tab[] = ["Overview", "Story Workshop", "Production", "Social Command"];

function Brand() {
  return <div className="brand-lockup">
    <div className="brand-mark">M</div>
    <div><div className="brand-name">MMS <span>STUDIO</span></div><div className="brand-byline">A KUKIRIZA TRUST CREATIVE WORKSPACE</div></div>
  </div>;
}

function SetupScreen() {
  return <main className="setup-shell">
    <div className="setup-card">
      <Brand />
      <div className="eyebrow">WORKSPACE CONNECTION</div>
      <h1>Your studio is getting ready.</h1>
      <p className="muted">MMS Studio can't reach its workspace service right now. Please try again later or contact the Kukiriza Trust workspace administrator. You do not need to change any technical settings here.</p>
      <div className="notice">Your account and workspace data are protected. If this message continues, the studio team will need to check the service connection.</div>
    </div>
  </main>;
}

function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setMessage(""); setError("");
    try {
      if (mode === "signup") {
        if (!accepted) throw new Error("Please acknowledge the Terms and Privacy Policy before creating an account.");
        if (password.length < 12) throw new Error("Use a password with at least 12 characters.");
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: authRedirectUrl(),
            data: {
              accepted_terms_version: LEGAL_VERSION,
              accepted_privacy_version: LEGAL_VERSION,
              accepted_legal_at: new Date().toISOString(),
            },
          },
        });
        if (authError) throw authError;
        setMessage(data.session
          ? "Your workspace is being prepared. Check your email for any verification step."
          : "Account created. Check your inbox and verify your email before signing in.");
        setMode("login");
      } else if (mode === "reset") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: authRedirectUrl(),
        });
        if (resetError) throw resetError;
        setMessage("If an account exists for that email, a password reset link has been sent.");
        setMode("login");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function googleLogin() {
    if (!supabase) return;
    setBusy(true); setError(""); setMessage("");
    const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: authRedirectUrl(), skipBrowserRedirect: Capacitor.isNativePlatform() },
    });
    if (oauthError) { setError(oauthError.message); setBusy(false); return; }
    if (Capacitor.isNativePlatform() && data.url) {
      try { await Browser.open({ url: data.url }); }
      catch (e) { setError(e instanceof Error ? e.message : "Could not open the secure Google sign-in page."); setBusy(false); }
    }
  }

  const googleEnabled = import.meta.env.VITE_GOOGLE_OAUTH_ENABLED === "true";
  const title = mode === "signup" ? "Create your account" : mode === "reset" ? "Reset your password" : "Welcome back";
  return <main className={mode === "signup" ? "auth-shell signup-shell" : "auth-shell"}>
    <section className={mode === "signup" ? "auth-art signup-art" : "auth-art"}>
      <div className="art-grain" />
      <div className="pixel-scene" aria-hidden="true"><div className="pixel-orbit"/><div className="pixel-sprite"/><div className="pixel-glint pixel-glint-one"/><div className="pixel-glint pixel-glint-two"/></div>
      <Brand />
      <div className="art-copy">
        <div className="eyebrow light">STORIES THAT DESERVE TO BE REMEMBERED</div>
        <h1>From the first spark<br/><em>to the whole world.</em></h1>
        <p>One home for stories, production, publishing and the people behind every idea.</p>
      </div>
      <div className="art-footer"><span>ROOTED IN STORY.</span><span>BUILT FOR WHAT'S NEXT.</span></div>
    </section>
    <section className={mode === "signup" ? "auth-panel signup-panel" : "auth-panel"}>
      {mode === "signup" && <div className="signup-brand"><Brand/></div>}
      <div className="auth-top"><span className="tiny">KUKIRIZA TRUST · CREATOR WORKSPACE</span><span className="secure"><i /> SECURE ACCESS</span></div>
      <div className="auth-form-wrap">
        <div className="eyebrow">{mode === "signup" ? "START YOUR STORY" : mode === "reset" ? "ACCOUNT RECOVERY" : "YOUR STUDIO AWAITS"}</div>
        <h2>{title}</h2>
        <p className="muted">{mode === "signup" ? "Start with the essentials. You can add your profile details later." : mode === "reset" ? "We'll send a recovery link to your email address." : "Sign in to continue creating."}</p>
        {message && <div className="notice success" role="status">{message}</div>}
        {error && <div className="notice error" role="alert">{error}</div>}
        <form onSubmit={submit} className="auth-form">
          <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com"/></label>
          {mode !== "reset" && <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={mode === "signup" ? 12 : 1} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder={mode === "signup" ? "12 characters or more" : "Your password"}/></label>}
          {mode === "signup" && <label className="legal-check"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/><span>I agree to the <a href="/legal/terms.html" target="_blank" rel="noreferrer">Terms</a> and <a href="/legal/privacy.html" target="_blank" rel="noreferrer">Privacy Policy</a>.</span></label>}
          <button className="button primary full" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "reset" ? "Send recovery link" : "Sign in"} <span>→</span></button>
        </form>
        {mode === "signup" && <p className="auth-eligibility-note">Private preview only. Age, guardian/organization authorization and each platform’s own eligibility rules still apply. This checkbox does not replace required authorization.</p>}
        {mode === "login" && <>{googleEnabled && <><div className="separator"><span>OR CONTINUE WITH</span></div><button type="button" className="button google full" onClick={googleLogin} disabled={busy}><img src="https://developers.google.com/identity/images/g-logo.png" alt=""/> Continue with Google</button></>}<button className="text-button forgot" onClick={()=>{setMode("reset");setMessage("");setError("");}}>Forgot password?</button></>}
        <div className="auth-switch">{mode === "signup" ? <>Already have an account? <button onClick={()=>setMode("login")}>Sign in</button></> : mode === "reset" ? <>Remembered it? <button onClick={()=>setMode("login")}>Back to sign in</button></> : <>New to MMS Studio? <button onClick={()=>{setMode("signup");setMessage("");setError("");}}>Create an account</button></>}</div>
        <p className="auth-draft-warning">Private preview · policy documents are still drafts.</p>
      </div>
      <div className="auth-legal"><a href="/legal/privacy.html">Privacy</a><a href="/legal/terms.html">Terms</a><span>© Kukiriza Trust</span></div>
    </section>
  </main>;
}

function PasswordRecoveryScreen({onDone}:{onDone:()=>void}) {
  const [password,setPassword] = useState("");
  const [confirm,setConfirm] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");
  async function submit(event:FormEvent) {
    event.preventDefault();
    if(!supabase) return;
    if(password.length<12){setError("Use a password with at least 12 characters.");return;}
    if(password!==confirm){setError("The passwords do not match.");return;}
    setBusy(true);setError("");setMessage("");
    const {error:updateError}=await supabase.auth.updateUser({password});
    if(updateError){setError(updateError.message);setBusy(false);return;}
    setMessage("Password updated. Please sign in again.");
    await supabase.auth.signOut();
    setBusy(false);
    onDone();
  }
  return <main className="setup-shell"><div className="setup-card">
    <Brand/><div className="eyebrow">ACCOUNT RECOVERY</div><h1>Choose a new password.</h1>
    <p className="muted">Use at least 12 characters and avoid reusing a password from another account.</p>
    {error&&<div className="notice error">{error}</div>}{message&&<div className="notice success">{message}</div>}
    <form className="auth-form" onSubmit={submit}>
      <label>New password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={12} required autoComplete="new-password"/></label>
      <label>Confirm new password<input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} minLength={12} required autoComplete="new-password"/></label>
      <button className="button primary full" disabled={busy}>{busy?"Updating…":"Update password"}</button>
    </form>
  </div></main>;
}

function LegalGate({user,onAccepted}:{user:User;onAccepted:()=>void}) {
  const [checked,setChecked]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function accept() {
    if(!supabase||!checked)return;
    setBusy(true);setError("");
    const {error:insertError}=await supabase.from("legal_acceptances").insert({
      user_id:user.id,terms_version:LEGAL_VERSION,privacy_version:LEGAL_VERSION,
    });
    if(insertError){setError(insertError.message);setBusy(false);return;}
    onAccepted();
  }
  return <main className="setup-shell"><div className="setup-card">
    <Brand/><div className="eyebrow">WORKSPACE ACCESS</div><h1>Review the workspace policies.</h1>
    <p className="muted">This private preview requires a record of the current policy versions before opening the workspace.</p>
    <div className="notice">The Terms and Privacy documents are development drafts with placeholders. They are <b>not approved for public launch</b>. Do not invite external users or publish the site until the documents have been reviewed and finalized.</div>
    <p><a href="/legal/terms.html" target="_blank">Read Terms draft ↗</a></p>
    <p><a href="/legal/privacy.html" target="_blank">Read Privacy Policy draft ↗</a></p>
    <label className="legal-check"><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/><span>I have reviewed the draft documents and understand this is a private development workspace, not a public launch.</span></label>
    {error&&<div className="notice error">{error}</div>}
    <button className="button primary full" disabled={!checked||busy} onClick={accept}>{busy?"Saving…":"Continue to workspace →"}</button>
  </div></main>;
}

function Dashboard({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const [active, setActive] = useState<Tab>("Overview");
  const [workspace, setWorkspace] = useState("Your workspace");
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [role, setRole] = useState("member");
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);
  const [connectedCount, setConnectedCount] = useState<number | null>(null);
  const [storyCount, setStoryCount] = useState<number | null>(null);
  const [dark, setDark] = useState(() => { try { return localStorage.getItem("mms-theme") === "dark"; } catch { return false; } });
  useEffect(() => { try { localStorage.setItem("mms-theme", dark ? "dark" : "light"); } catch { /* Theme preference remains available for this session. */ } }, [dark]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const firstName = useMemo(() => user.user_metadata?.full_name?.split(" ")[0] || user.email?.split("@")[0] || "Creator", [user]);

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) return;
      try {
        const { data, error } = await supabase.from("workspace_members")
          .select("workspace_id, role, workspaces(name)")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle();
        if (!alive) return;
        if (!error && data) {
          setRole(data.role);
          const joined = data.workspaces as unknown as {name?: string} | null;
          if (joined?.name) setWorkspace(joined.name);
          const workspaceId = data.workspace_id as string;
          setWorkspaceId(workspaceId);
          const [{ count: social }, { count: stories }] = await Promise.all([
            supabase.from("social_connections").select("*", {count:"exact",head:true}).eq("workspace_id", workspaceId),
            supabase.from("stories").select("*", {count:"exact",head:true}).eq("workspace_id", workspaceId),
          ]);
          if (alive) { setConnectedCount(social ?? 0); setStoryCount(stories ?? 0); }
        }
      } finally {
        if (alive) setLoadingWorkspace(false);
      }
    }
    void load();
    return () => { alive = false; };
  }, [user.id]);

  const modules: Record<string, {intro:string;status:string;items:string[]}> = {
    "Story Workshop": {intro:"Turn a seed of an idea into a researched, structured story.",status:"Creator module · next build phase",items:["Idea and outline workspace","Hook · conflict · turn · payoff editor","Episode planning and continuity","Research notes with source citations"]},
    "Story Library": {intro:"Keep every tradition, adaptation and original story organised.",status:"Creator module · next build phase",items:["African and global folklore collections","Source and provenance records","Search, tags and series organisation","Exportable story archive"]},
    "Story Bible": {intro:"Keep characters, places and story worlds consistent.",status:"Creator module · next build phase",items:["Character profiles and relationships","Location and cultural notes","Timeline and canon tracking","Voice, pronunciation and visual references"]},
    "Production": {intro:"Move from script to an editable production plan.",status:"Studio module · next build phase",items:["Storyboard and scene list","Narration and transcription","Visuals, music and sound effects","Captions, thumbnails and aspect-ratio exports"]},
    "Asset Vault": {intro:"A home for the creative material behind every release.",status:"Studio module · next build phase",items:["Images, audio, video and project files","Licence, consent and attribution records","Brand kits and reusable templates","Private storage and signed media links"]},
    "Video Vault": {intro:"Keep every version, export and publication record.",status:"Studio module · next build phase",items:["Draft, scheduled, published and failed states","Metadata and version history","Platform links and source assets","Series and campaign filters"]},
    "Social Command": {intro:"Connect channels and prepare platform-specific posts.",status:"Provider setup required",items:["Multiple accounts and page destinations","Per-network captions and previews","Human approval before publication","Delivery status and reconnect alerts"]},
    "Unified Inbox": {intro:"Bring supported comments and messages into one review queue.",status:"Permission and provider dependent",items:["Comments from connected accounts","Moderation labels and saved replies","Escalation and response reminders","No unsolicited automated messaging"]},
    "Calendar": {intro:"Plan a publishing rhythm without losing editorial control.",status:"Scheduler module · next build phase",items:["Calendar, queue and recurring series","Timezone-aware reminders","Platform-specific schedule validation","Approval and failed-post recovery"]},
    "Campaigns": {intro:"Coordinate releases, story series and partner deliverables.",status:"Studio module · next build phase",items:["Campaign briefs and content pillars","Partner deliverables and deadlines","UTM links and attribution","Campaign performance comparisons"]},
    "Analytics": {intro:"Understand what resonates across accounts and stories.",status:"Requires connected account data",items:["Audience and channel growth","Views, reach and engagement trends","Retention and post comparisons where available","Metric source, date and definition labels"]},
    "Revenue": {intro:"Track the financial performance of productions and campaigns.",status:"Manual ledger foundation planned",items:["Income, sponsorships and affiliate entries","Production and provider costs","Estimated vs reported vs settled totals","Profitability by story and channel"]},
    "Team": {intro:"Give each collaborator only the access they need.",status:"Workspace roles in database foundation",items:["Owner, admin, editor, analyst and viewer roles","Invites and approval workflows","Version history and audit trail","Client and project workspaces"]},
    "Integrations": {intro:"Manage the services that power the studio.",status:"Provider authorisation required",items:["Upload-Post publishing bridge","Google Drive, Gmail and Notion workflows","Canva, HeyGen and Higgsfield creative workflows","Composio automation and future direct APIs"]},
    "Settings": {intro:"Manage your account, workspace and security.",status:"Account controls available",items:["Account profile and session","Workspace preferences and timezone","MFA and connected-account security","Data export and deletion controls"]},
  };

  return <div className={dark ? "app-frame dark" : "app-frame"}>
    <header className="studio-masthead">
      <div className="studio-brand"><Brand/><span className="studio-brand-note">CREATIVE OPERATIONS</span></div>
      <div className="studio-head-right">
        <div className="workspace-chip"><span className="workspace-avatar">K</span><span><b>{workspace}</b><small>{role.toUpperCase()} WORKSPACE</small></span><i>⌄</i></div>
        <button className="icon-button" onClick={()=>setDark(v=>!v)} title="Toggle theme" aria-label="Toggle theme">{dark?"☼":"☾"}</button>
        <button className="profile-chip" onClick={onSignOut} title="Sign out"><span className="top-avatar">{firstName.slice(0,1).toUpperCase()}</span><span className="profile-name">{firstName}</span><span>↗</span></button>
      </div>
    </header>
    <nav className="studio-nav" aria-label="Studio navigation">
      {nav.map((item,index)=><button key={item.label} title={item.label} aria-current={active===item.label?"page":undefined} className={active===item.label?"studio-nav-item active":"studio-nav-item"} onClick={()=>setActive(item.label)}>{index===0&&<span className="nav-section-mark">WORKSPACE</span>}<span className="studio-nav-icon">{item.icon}</span><span>{item.label}</span>{item.label==="Integrations"&&<i className="nav-dot"/>}</button>)}
    </nav>
    <main className="main-panel">
      <div className="page-content studio-content" key={active}>
        {active==="Overview" ? <>
          <section className="studio-intro"><div><div className="eyebrow">KUKIRIZA TRUST · CREATOR WORKSPACE</div><h1>Your next story<br/><em>starts here.</em></h1><p>A thoughtful home for ideas, production and the work that carries them into the world.</p></div><div className="intro-stamp"><span>THE STORY STUDIO</span><b>MM<span>S</span></b><small>ROOTED IN STORY</small></div></section>
          <section className="dashboard-feature-grid">
            <div className="feature-story-panel"><div className="feature-orbit orbit-a"/><div className="feature-orbit orbit-b"/><div className="feature-ornament">✳</div><div className="eyebrow light">THE CREATIVE DESK</div><h2>Make something<br/><em>worth remembering.</em></h2><p>Shape an idea, build its world, then bring it to life — one considered step at a time.</p><div className="feature-actions"><button className="button feature-primary" onClick={()=>setActive("Story Workshop")}>Open Story Workshop <span>↗</span></button><button className="feature-text-button" onClick={()=>setActive("Production")}>Go to production <span>→</span></button></div><div className="feature-index">01 <span>—</span> THE MAKING OF A STORY</div></div>
            <aside className="studio-pulse"><div className="pulse-heading"><div><div className="eyebrow">AT A GLANCE</div><h3>Your studio</h3></div><span className="pulse-live"><i/> LIVE</span></div><div className="pulse-metric"><span className="pulse-icon">▤</span><div><small>Stories in your library</small><b>{storyCount===null?"—":storyCount}</b></div><span className="pulse-arrow">↗</span></div><div className="pulse-metric"><span className="pulse-icon">◎</span><div><small>Connected channels</small><b>{connectedCount===null?"—":connectedCount}</b></div><span className="pulse-arrow">↗</span></div><div className="pulse-status"><span className="status-ring"/><div><b>{loadingWorkspace?"Loading workspace":"Workspace ready"}</b><small>{workspace}</small></div></div><button className="pulse-link" onClick={()=>setActive("Integrations")}>Manage your connections <span>→</span></button></aside>
          </section>
          <section className="launch-section"><div className="launch-heading"><div><div className="eyebrow">PICK UP THE THREAD</div><h3>Where would you like to begin?</h3></div><span>YOUR CREATIVE WORKFLOW</span></div><div className="launch-grid">
            <button className="launch-card launch-story" onClick={()=>setActive("Story Workshop")}><span className="launch-number">01 / CREATE</span><span className="launch-symbol">✎</span><b>Shape a story</b><small>Develop a seed into an outline, episode or complete story.</small><span className="launch-go">↗</span></button>
            <button className="launch-card launch-production" onClick={()=>setActive("Production")}><span className="launch-number">02 / MAKE</span><span className="launch-symbol">◉</span><b>Build a production</b><small>Plan scenes, narration, visuals and the final cut.</small><span className="launch-go">↗</span></button>
            <button className="launch-card launch-assets" onClick={()=>setActive("Asset Vault")}><span className="launch-number">03 / ORGANISE</span><span className="launch-symbol">▧</span><b>Gather your assets</b><small>Keep the creative material behind every release.</small><span className="launch-go">↗</span></button>
            <button className="launch-card launch-publish" onClick={()=>setActive("Calendar")}><span className="launch-number">04 / SHARE</span><span className="launch-symbol">↗</span><b>Plan a release</b><small>Prepare drafts and organise your publishing calendar.</small><span className="launch-go">↗</span></button>
          </div></section>
          <section className="studio-bottom-grid"><div className="workflow-note"><div className="eyebrow">A STUDIO BUILT AROUND STORY</div><h3>From imagination<br/>to a lasting impression.</h3><p>MMS brings your creative process into one calm, connected workspace. Your work stays yours, and every publishing step remains under your control.</p><button onClick={()=>setActive("Story Library")}>Explore your story library <span>→</span></button></div><div className="workspace-note"><span className="note-mark">✦</span><div className="eyebrow">A NOTE FROM THE STUDIO</div><h3>Good stories deserve care.</h3><p>Keep source notes, cultural context and creative decisions close to the work as it grows.</p><button onClick={()=>setActive("Story Bible")}>Open Story Bible <span>↗</span></button></div></section>
        </> : (active === "Story Workshop" || active === "Story Library" || active === "Story Bible" || active === "Production") ? <StoryStudio workspaceId={workspaceId} userId={user.id} title={active} onNavigate={tab=>setActive(tab)} /> : (active === "Asset Vault" || active === "Video Vault") ? <AssetVault workspaceId={workspaceId} userId={user.id} title={active} /> : active === "Calendar" ? <ContentCalendar workspaceId={workspaceId} userId={user.id} /> : active === "Campaigns" ? <CampaignsPage workspaceId={workspaceId} userId={user.id} /> : active === "Analytics" ? <AnalyticsPage workspaceId={workspaceId} /> : (active === "Integrations" || active === "Social Command") ? <IntegrationsPage workspaceId={workspaceId} title={active} /> : <ModulePage title={active} details={modules[active]} onBack={()=>setActive("Overview")}/> }
        {loadingWorkspace && <div className="loading-line">Loading workspace…</div>}
      </div>
      <footer className="main-footer"><span>© 2026 KUKIRIZA TRUST · MMS STUDIO</span><span>BUILT AROUND STORIES THAT MATTER</span></footer>
    </main>
    <nav className="mobile-nav" aria-label="Primary navigation">
      {nav.filter(item=>mobilePrimary.includes(item.label)).map(item=><button key={item.label} aria-current={active===item.label?"page":undefined} className={active===item.label?"mobile-nav-item active":"mobile-nav-item"} onClick={()=>{setActive(item.label);setMobileMenuOpen(false);}}><span>{item.icon}</span><small>{item.label==="Social Command"?"Social":item.label}</small></button>)}
      <button className={!mobilePrimary.includes(active)?"mobile-nav-item active":"mobile-nav-item"} aria-expanded={mobileMenuOpen} aria-label="More sections" onClick={()=>setMobileMenuOpen(v=>!v)}><span>•••</span><small>More</small></button>
    </nav>
    {mobileMenuOpen && <div className="mobile-more-menu" role="group" aria-label="More studio sections">{nav.filter(item=>!mobilePrimary.includes(item.label)).map(item=><button key={item.label} onClick={()=>{setActive(item.label);setMobileMenuOpen(false);}}><span>{item.icon}</span>{item.label}</button>)}</div>}
  </div>;
}

function ModulePage({title,details,onBack}:{title:Tab;details:{intro:string;status:string;items:string[]};onBack:()=>void}) {
  return <section className="module-page">
    <button className="back-link" onClick={onBack}>← Back to overview</button>
    <div className="eyebrow">MMS STUDIO MODULE</div>
    <h1>{title}</h1><p className="module-intro">{details.intro}</p>
    <div className="module-status"><span className="status-dot"/>{details.status}</div>
    <div className="module-card"><div className="eyebrow">WHAT BELONGS HERE</div>{details.items.map((item,i)=><div className="module-feature" key={item}><span>{String(i+1).padStart(2,"0")}</span>{item}<b>↗</b></div>)}</div>
    <p className="module-note">This area is included in the product plan. Its live workflows are being built in phases; it will not show fabricated analytics or pretend a social account is connected.</p>
  </section>;
}

export default function App() {
  const [session,setSession] = useState<Session|null>(null);
  const [loading,setLoading] = useState(true);
  const [recoveryMode,setRecoveryMode] = useState(false);
  const [legalStatus,setLegalStatus] = useState<"checking"|"accepted"|"needs">("checking");
  useEffect(()=>{
    if(!supabase){setLoading(false);return;}
    let mounted = true;
    void supabase.auth.getSession().then(({data})=>{if(mounted){setSession(data.session);setLoading(false);}});
    const {data:{subscription}} = supabase.auth.onAuthStateChange((event,next)=>{
      if(mounted){
        setSession(next);
        if(event==="PASSWORD_RECOVERY")setRecoveryMode(true);
        if(event==="SIGNED_OUT")setLegalStatus("checking");
      }
    });
    return ()=>{mounted=false;subscription.unsubscribe();};
  },[]);
  useEffect(()=>{
    const client=supabase;
    if(!client || !Capacitor.isNativePlatform()) return;
    let mounted=true;
    let handle: { remove: () => Promise<void> } | undefined;
    const processUrl=async(url:string)=>{
      if(!url.startsWith(NATIVE_AUTH_CALLBACK)) return;
      try { await Browser.close(); } catch { /* Browser may already be closed. */ }
      const {error}=await client.auth.exchangeCodeForSession(url);
      if(error) console.error("MMS auth callback failed",error.message);
      if(url.includes("type=recovery")) setRecoveryMode(true);
    };
    void CapacitorApp.addListener("appUrlOpen",({url})=>{void processUrl(url);})
      .then(value=>{if(mounted)handle=value;else void value.remove();});
    void CapacitorApp.getLaunchUrl().then(result=>{if(result?.url)void processUrl(result.url);});
    return ()=>{mounted=false;void handle?.remove();};
  },[]);
  useEffect(()=>{
    if(!supabase||!session?.user.id){setLegalStatus("checking");return;}
    let mounted=true;
    setLegalStatus("checking");
    void supabase.from("legal_acceptances").select("id")
      .eq("user_id",session.user.id).eq("terms_version",LEGAL_VERSION)
      .eq("privacy_version",LEGAL_VERSION).limit(1).maybeSingle()
      .then(({data,error})=>{if(mounted)setLegalStatus(!error&&data?"accepted":"needs");});
    return ()=>{mounted=false;};
  },[session?.user.id]);
  async function signOut(){await supabase?.auth.signOut();}
  if(!supabase) return <SetupScreen/>;
  if(loading) return <div className="loading-screen"><div className="brand-mark">M</div><span>Opening your studio…</span></div>;
  if(recoveryMode) return <PasswordRecoveryScreen onDone={()=>setRecoveryMode(false)}/>;
  if(session?.user){
    if(legalStatus==="checking")return <div className="loading-screen"><div className="brand-mark">M</div><span>Checking workspace policies…</span></div>;
    if(legalStatus==="needs")return <LegalGate user={session.user} onAccepted={()=>setLegalStatus("accepted")}/>;
    return <Dashboard user={session.user} onSignOut={signOut}/>;
  }
  return <AuthScreen/>;
}
