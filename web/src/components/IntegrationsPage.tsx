import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import "./IntegrationsPage.css";

type Platform = { id: string; label: string; group: "publishing" | "community" | "messaging"; note?: string };
const PLATFORMS: Platform[] = [
  {id:"youtube",label:"YouTube",group:"publishing"},
  {id:"instagram",label:"Instagram",group:"publishing"},
  {id:"tiktok",label:"TikTok",group:"publishing",note:"Unaudited direct posts are private until platform audit."},
  {id:"facebook",label:"Facebook Pages",group:"publishing"},
  {id:"linkedin",label:"LinkedIn",group:"publishing"},
  {id:"x",label:"X",group:"publishing",note:"Provider entitlement and current API billing may apply."},
  {id:"threads",label:"Threads",group:"publishing"},
  {id:"pinterest",label:"Pinterest",group:"publishing"},
  {id:"bluesky",label:"Bluesky",group:"publishing"},
  {id:"google_business",label:"Google Business Profile",group:"publishing"},
  {id:"mastodon",label:"Mastodon",group:"publishing"},
  {id:"wordpress",label:"WordPress",group:"publishing"},
  {id:"discord",label:"Discord",group:"community",note:"Channel/bot permissions are required."},
  {id:"telegram",label:"Telegram",group:"community",note:"A bot must be authorized in the target chat or channel."},
  {id:"slack",label:"Slack",group:"community"},
  {id:"lemmy",label:"Lemmy",group:"community"},
  {id:"nostr",label:"Nostr",group:"community"},
  {id:"devto",label:"DEV Community",group:"community"},
  {id:"hashnode",label:"Hashnode",group:"community"},
  {id:"whop",label:"Whop",group:"community"},
  {id:"listmonk",label:"Listmonk",group:"community"},
  {id:"whatsapp",label:"WhatsApp Business",group:"messaging",note:"Messaging only; not a publishing destination."},
];

type AccountState = {platform:string;label:string;status:"connected"|"reauthorization_required"|"disconnected"|"limited";accountName?:string;message?:string};

export default function IntegrationsPage({workspaceId,title}:{workspaceId:string|null;title:"Integrations"|"Social Command"}) {
  const [selected,setSelected]=useState<string[]>(["youtube","instagram","tiktok","facebook","linkedin","x","threads","pinterest","bluesky"]);
  const [accounts,setAccounts]=useState<AccountState[]>([]);
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const connectedCount=useMemo(()=>accounts.filter(a=>a.status==="connected").length,[accounts]);

  const refresh=useCallback(async()=>{
    if(!supabase||!workspaceId){setLoading(false);return;}
    setLoading(true);setError("");
    const {data,error:invokeError}=await supabase.functions.invoke("social-command",{body:{action:"status",workspace_id:workspaceId}});
    if(invokeError){setError(invokeError.message);setLoading(false);return;}
    if(data?.error){setError(data.message||data.error);setLoading(false);return;}
    setAccounts(Array.isArray(data?.accounts)?data.accounts:[]);
    setLoading(false);
  },[workspaceId]);

  useEffect(()=>{
    if(!workspaceId){setLoading(false);return;}
    const params=new URLSearchParams(window.location.search);
    if(params.has("social_connect")){
      setNotice("You have returned from the account connection page. Refreshing the provider's account status now.");
      params.delete("social_connect");
      window.history.replaceState({},"",`${window.location.pathname}${params.toString()?`?${params.toString()}`:""}`);
    }
    void refresh();
  },[workspaceId,refresh]);

  async function connectSelected(){
    if(!supabase||!workspaceId||selected.length===0)return;
    setBusy(true);setError("");setNotice("");
    const {data,error:invokeError}=await supabase.functions.invoke("social-command",{body:{action:"connect",workspace_id:workspaceId,platforms:selected}});
    setBusy(false);
    if(invokeError){setError(invokeError.message);return;}
    if(data?.error){setError(data.message||data.error);return;}
    if(typeof data?.access_url!=="string"||!data.access_url.startsWith("https://")){
      setError("The connection provider did not return a valid secure authorization link.");return;
    }
    if(Capacitor.isNativePlatform()) await Browser.open({url:data.access_url});
    else window.location.assign(data.access_url);
  }

  function toggle(id:string){setSelected(current=>current.includes(id)?current.filter(p=>p!==id):[...current,id]);}
  const groups:[Platform["group"],string][]=[["publishing","SOCIAL PUBLISHING"],["community","COMMUNITY & CHANNELS"],["messaging","MESSAGING"]];
  const stateByPlatform=new Map(accounts.map(a=>[a.platform,a]));

  return <section className="integration-page">
    <div className="integration-heading"><div><div className="eyebrow">{title==="Social Command"?"YOUR CHANNELS":"MMS STUDIO CONNECTIONS"}</div><h1>{title}</h1><p>Connect the accounts you manage. Each account is authorized directly by its platform owner.</p></div><button className="button secondary" onClick={()=>void refresh()} disabled={loading||busy}>↻ Refresh status</button></div>
    <div className="integration-summary"><div className="integration-summary-icon">◎</div><div><b>{connectedCount} connected channels confirmed</b><small>{loading?"Checking account status…":"Only provider-confirmed connections are counted."}</small></div><span className={connectedCount?"connection-indicator on":"connection-indicator"}>{connectedCount?"LIVE CONNECTIONS":"NO CONNECTIONS"}</span></div>
    {notice&&<div className="integration-notice">{notice}</div>}
    {error&&<div className="integration-error" role="alert"><b>Connection setup needs attention</b><span>{error}</span></div>}
    <div className="integration-content-grid"><div className="integration-picker">
      <div className="integration-section-top"><div><h2>Choose your platforms</h2><p>Select all the accounts you would like to authorize on the secure provider page.</p></div><button className="select-all" onClick={()=>setSelected(selected.length===PLATFORMS.length?[]:PLATFORMS.map(p=>p.id))}>{selected.length===PLATFORMS.length?"Clear selection":"Select all"}</button></div>
      {groups.map(([group,label])=><div className="platform-group" key={group}><div className="platform-group-label">{label}</div><div className="platform-grid">{PLATFORMS.filter(p=>p.group===group).map(p=>{
        const state=stateByPlatform.get(p.id);
        const connected=state?.status==="connected";
        return <label className={`platform-choice ${selected.includes(p.id)?"chosen":""}`} key={p.id}>
          <input type="checkbox" checked={selected.includes(p.id)} onChange={()=>toggle(p.id)}/>
          <span className="platform-monogram">{p.label.slice(0,1)}</span>
          <span className="platform-copy"><b>{p.label}</b><small>{connected?`Connected${state?.accountName?` · ${state.accountName}`:""}`:state?.status==="reauthorization_required"?"Reconnect required":p.note||"Authorization available"}</small></span>
          <span className={`platform-state ${connected?"is-connected":state?.status==="reauthorization_required"?"needs-reauth":""}`}>{connected?"Connected":state?.status==="reauthorization_required"?"Reconnect":"Select"}</span>
        </label>;
      })}</div></div>)}
      <div className="integration-actions"><button className="button primary" onClick={()=>void connectSelected()} disabled={busy||loading||!workspaceId||selected.length===0}>{busy?"Preparing secure link…":`Connect ${selected.length} selected →`}</button><span>Account passwords stay with the social network. MMS does not ask you to share them.</span></div>
    </div>
    <aside className="integration-aside"><div className="eyebrow">BEFORE YOU CONNECT</div><h3>Your channels, your permissions.</h3><p>Each platform opens its own authorization screen. Review the requested permissions and only approve accounts you are allowed to manage.</p><ul><li>Multiple profiles and pages can be linked where the provider permits.</li><li>Some features need business/creator accounts or developer-app approval.</li><li>Messaging, community bots and normal post publishing are separate permissions.</li><li>Some networks or formats may be unavailable on the current provider plan.</li></ul><div className="integration-warning"><b>Provider limitations</b><p>TikTok direct posts from unaudited apps are private until audit. Reddit publishing is currently unavailable through this provider. WhatsApp Business is for messaging, not social-feed publishing.</p></div><a href="https://docs.upload-post.com/api/overview" target="_blank" rel="noreferrer">Provider platform capability guide ↗</a></aside></div>
    <div className="integration-footnote">The account-linking UI is ready in the codebase. Live connection requires an active Supabase project, approved legal documents, and an Upload-Post API key stored as a server-side secret. ChatGPT's existing app connections are not automatically shared with this separate website.</div>
  </section>;
}
