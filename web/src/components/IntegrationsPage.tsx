import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import "./IntegrationsPage.css";

type Platform = { id:string; label:string; group:"publishing"|"community"|"messaging"; note?:string };
const PLATFORMS:Platform[]=[
 {id:"youtube",label:"YouTube",group:"publishing"},{id:"instagram",label:"Instagram",group:"publishing"},{id:"tiktok",label:"TikTok",group:"publishing",note:"Platform review and account eligibility may apply."},{id:"facebook",label:"Facebook Pages",group:"publishing"},{id:"linkedin",label:"LinkedIn",group:"publishing"},{id:"x",label:"X",group:"publishing",note:"Provider plan and API access may apply."},{id:"threads",label:"Threads",group:"publishing"},{id:"pinterest",label:"Pinterest",group:"publishing"},{id:"bluesky",label:"Bluesky",group:"publishing"},{id:"google_business",label:"Google Business Profile",group:"publishing"},{id:"mastodon",label:"Mastodon",group:"publishing"},{id:"wordpress",label:"WordPress",group:"publishing"},
 {id:"discord",label:"Discord",group:"community"},{id:"telegram",label:"Telegram",group:"community"},{id:"slack",label:"Slack",group:"community"},{id:"lemmy",label:"Lemmy",group:"community"},{id:"nostr",label:"Nostr",group:"community"},{id:"devto",label:"DEV Community",group:"community"},{id:"hashnode",label:"Hashnode",group:"community"},{id:"whop",label:"Whop",group:"community"},{id:"listmonk",label:"Listmonk",group:"community"},
 {id:"whatsapp",label:"WhatsApp Business",group:"messaging",note:"Messaging only; not a publishing destination."},
];
type AccountState={platform:string;label:string;status:"connected"|"reauthorization_required"|"disconnected"|"limited";accountName?:string;message?:string};
type Group=Platform["group"];
export default function IntegrationsPage({workspaceId,title}:{workspaceId:string|null;title:"Integrations"|"Social Command"}){
 const [activeGroup,setActiveGroup]=useState<Group>("publishing");
 const [selected,setSelected]=useState<string[]>([]);
 const [accounts,setAccounts]=useState<AccountState[]>([]);
 const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");const [error,setError]=useState("");
 const connectedCount=useMemo(()=>accounts.filter(a=>a.status==="connected").length,[accounts]);
 const socialConnectEnabled=import.meta.env.VITE_SOCIAL_CONNECT_ENABLED==="true";
 const groups:[Group,string][]=[["publishing","Publishing"],["community","Community"],["messaging","Messaging"]];
 const visiblePlatforms=PLATFORMS.filter(p=>p.group===activeGroup);
 const stateByPlatform=new Map(accounts.map(a=>[a.platform,a]));
 const refresh=useCallback(async()=>{if(!supabase||!workspaceId){setLoading(false);return;}setLoading(true);setError("");const {data,error:e}=await supabase.functions.invoke("social-command",{body:{action:"status",workspace_id:workspaceId}});if(e){setError(e.message);setLoading(false);return;}if(data?.error){setError(data.message||data.error);setLoading(false);return;}setAccounts(Array.isArray(data?.accounts)?data.accounts:[]);setLoading(false);},[workspaceId]);
 useEffect(()=>{if(!workspaceId){setLoading(false);return;}const params=new URLSearchParams(window.location.search);if(params.has("social_connect")){setNotice("Returned from the platform. Checking connection status…");params.delete("social_connect");window.history.replaceState({},"",`${window.location.pathname}${params.toString()?`?${params.toString()}`:""}`);}void refresh();},[workspaceId,refresh]);
 function toggle(id:string){setSelected(current=>current.includes(id)?current.filter(p=>p!==id):[...current,id]);}
 async function connectSelected(){if(!socialConnectEnabled){setNotice("Account linking is not enabled in this private preview yet.");return;}if(!supabase||!workspaceId||!selected.length)return;setBusy(true);setError("");setNotice("");const {data,error:e}=await supabase.functions.invoke("social-command",{body:{action:"connect",workspace_id:workspaceId,platforms:selected}});setBusy(false);if(e){setError(e.message);return;}if(data?.error){setError(data.message||data.error);return;}if(typeof data?.access_url!=="string"||!data.access_url.startsWith("https://")){setError("The provider did not return a valid secure authorization link.");return;}if(Capacitor.isNativePlatform())await Browser.open({url:data.access_url});else window.location.assign(data.access_url);}
 return <section className="integration-page clean-integrations">
  <div className="integration-heading"><div><div className="eyebrow">KUKIRIZA TRUST · CHANNELS</div><h1>{title==="Social Command"?"Your channels":"Connect your tools"}</h1><p>Choose a platform, review its permissions, and connect only accounts you are authorized to manage.</p></div><button className="button secondary" onClick={()=>void refresh()} disabled={loading||busy}>↻ Refresh</button></div>
  <div className="integration-summary"><div className="integration-summary-icon">◎</div><div><b>{connectedCount} connected {connectedCount===1?"account":"accounts"}</b><small>{loading?"Checking status…":"Only provider-confirmed connections are counted."}</small></div><span className={connectedCount?"connection-indicator on":"connection-indicator"}>{connectedCount?"CONNECTED":"NOT CONNECTED"}</span></div>
  {notice&&<div className="integration-notice">{notice}</div>}{error&&<div className="integration-error" role="alert"><b>Connection needs attention</b><span>{error}</span></div>}
  <div className="integration-picker clean-picker"><div className="integration-section-top"><div><h2>Choose a platform</h2><p>Select only the accounts you want to link right now.</p></div><span className="selected-count">{selected.length} selected</span></div>
   <div className="platform-filters" role="tablist" aria-label="Platform categories">{groups.map(([group,label])=><button key={group} role="tab" aria-selected={activeGroup===group} className={activeGroup===group?"active":""} onClick={()=>setActiveGroup(group)}>{label}<small>{PLATFORMS.filter(p=>p.group===group).length}</small></button>)}</div>
   <div className="platform-grid clean-platform-grid">{visiblePlatforms.map(p=>{const state=stateByPlatform.get(p.id);const connected=state?.status==="connected";const needsReauth=state?.status==="reauthorization_required";return <label className={`platform-choice clean-platform ${selected.includes(p.id)?"chosen":""} ${connected?"already-connected":""}`} key={p.id} data-platform={p.id}><input type="checkbox" checked={selected.includes(p.id)} onChange={()=>toggle(p.id)} disabled={connected}/><span className="platform-monogram">{p.label.slice(0,1)}</span><span className="platform-copy"><b>{p.label}</b><small>{connected?`Connected${state?.accountName?` · ${state.accountName}`:""}`:needsReauth?"Reconnect required":p.note||"Connect account"}</small></span><span className={`platform-state ${connected?"is-connected":needsReauth?"needs-reauth":""}`}>{connected?"Connected":needsReauth?"Reconnect":selected.includes(p.id)?"Selected":"＋"}</span></label>;})}</div>
   <div className="integration-actions"><button className="button primary" onClick={()=>void connectSelected()} disabled={!socialConnectEnabled||busy||loading||!workspaceId||selected.length===0}>{busy?"Preparing secure link…":socialConnectEnabled?`Connect ${selected.length||"selected"} →`:"Connections being prepared"}</button><span>{socialConnectEnabled?"You will authorize on the platform itself.":"An authorized workspace administrator must complete provider and policy setup before linking is enabled."}</span></div>
  </div>
  <div className="integration-footnote">MMS Studio never asks for social-network passwords. Each platform has separate age, account and permission rules. Public posting remains off until the workspace’s legal review and provider configuration are complete; every post will require a human approval step.</div>
 </section>;
}
