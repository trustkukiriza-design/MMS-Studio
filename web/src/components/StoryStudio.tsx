import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

export type StoryStudioTab = "Story Workshop" | "Story Library" | "Story Bible" | "Production";
type Story = { id:string; title:string; summary:string; body:string; story_type:string; status:string; language_code:string; updated_at:string };
type Source = { id:string; story_id:string; title:string; source_url:string|null; author_or_publisher:string|null; notes:string };
type Character = { id:string; story_id:string; name:string; role:string; description:string; canon_notes:string };
type Production = { id:string; title:string; story_id:string|null; format:string; status:string; notes:string };
const blankStory = { title:"", summary:"", body:"", story_type:"original_fiction", status:"idea", language_code:"en" };

export default function StoryStudio({workspaceId,userId,title,onNavigate}:{workspaceId:string|null;userId:string;title:StoryStudioTab;onNavigate:(tab:StoryStudioTab)=>void}) {
  const [stories,setStories]=useState<Story[]>([]);
  const [sources,setSources]=useState<Source[]>([]);
  const [characters,setCharacters]=useState<Character[]>([]);
  const [projects,setProjects]=useState<Production[]>([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [search,setSearch]=useState("");
  const [activeStoryId,setActiveStoryId]=useState<string|null>(null);
  const [form,setForm]=useState({...blankStory});
  const [sourceForm,setSourceForm]=useState({title:"",source_url:"",author_or_publisher:"",notes:""});
  const [characterForm,setCharacterForm]=useState({name:"",role:"",description:"",canon_notes:""});
  const [projectForm,setProjectForm]=useState({title:"",story_id:"",format:"short_video",notes:""});
  const [showSourceForm,setShowSourceForm]=useState(false);

  const loadData=useCallback(async()=>{
    if(!supabase||!workspaceId){setLoading(false);return;}
    setLoading(true);setError("");
    const [storyResult,sourceResult,characterResult,projectResult]=await Promise.all([
      supabase.from("stories").select("id,title,summary,body,story_type,status,language_code,updated_at").eq("workspace_id",workspaceId).order("updated_at",{ascending:false}),
      supabase.from("story_sources").select("id,story_id,title,source_url,author_or_publisher,notes").eq("workspace_id",workspaceId).order("created_at",{ascending:false}),
      supabase.from("story_characters").select("id,story_id,name,role,description,canon_notes").eq("workspace_id",workspaceId).order("created_at",{ascending:false}),
      supabase.from("production_projects").select("id,title,story_id,format,status,notes").eq("workspace_id",workspaceId).order("created_at",{ascending:false}),
    ]);
    if(storyResult.error||sourceResult.error||characterResult.error||projectResult.error){setError(storyResult.error?.message||sourceResult.error?.message||characterResult.error?.message||projectResult.error?.message||"Some workspace records could not be loaded.");}
    setStories((storyResult.data||[]) as Story[]);setSources((sourceResult.data||[]) as Source[]);setCharacters((characterResult.data||[]) as Character[]);setProjects((projectResult.data||[]) as Production[]);setLoading(false);
  },[workspaceId]);
  useEffect(()=>{void loadData();},[loadData]);

  const storySources=useMemo(()=>sources.filter(s=>s.story_id===activeStoryId),[sources,activeStoryId]);
  const storyCharacters=useMemo(()=>characters.filter(c=>c.story_id===activeStoryId),[characters,activeStoryId]);
  const filteredStories=useMemo(()=>stories.filter(s=>`${s.title} ${s.summary}`.toLowerCase().includes(search.toLowerCase())),[stories,search]);

  function openStory(story:Story){setActiveStoryId(story.id);setForm({title:story.title,summary:story.summary,body:story.body,story_type:story.story_type,status:story.status,language_code:story.language_code});setNotice("");setError("");onNavigate("Story Workshop");}
  function newStory(){setActiveStoryId(null);setForm({...blankStory});setSourceForm({title:"",source_url:"",author_or_publisher:"",notes:""});setNotice("");setError("");}

  async function saveStory(event:FormEvent){
    event.preventDefault();if(!supabase||!workspaceId)return;
    if(!form.title.trim()){setError("Give this story a title first.");return;}
    setBusy(true);setError("");setNotice("");
    const payload={workspace_id:workspaceId,title:form.title.trim(),summary:form.summary.trim(),body:form.body,story_type:form.story_type,status:form.status,language_code:form.language_code,updated_by:userId};
    const result=activeStoryId
      ? await supabase.from("stories").update(payload).eq("id",activeStoryId).eq("workspace_id",workspaceId).select("id").single()
      : await supabase.from("stories").insert({...payload,created_by:userId}).select("id").single();
    if(result.error){setError(result.error.message);setBusy(false);return;}
    if(result.data?.id)setActiveStoryId(result.data.id);
    setNotice("Story saved to your workspace.");setBusy(false);await loadData();
  }

  async function addSource(event:FormEvent){
    event.preventDefault();if(!supabase||!workspaceId||!activeStoryId)return;
    if(!sourceForm.title.trim()){setError("Add a source title.");return;}
    setBusy(true);setError("");
    const {error:e}=await supabase.from("story_sources").insert({workspace_id:workspaceId,story_id:activeStoryId,title:sourceForm.title.trim(),source_url:sourceForm.source_url.trim()||null,author_or_publisher:sourceForm.author_or_publisher.trim()||null,notes:sourceForm.notes.trim()});
    if(e)setError(e.message);else{setSourceForm({title:"",source_url:"",author_or_publisher:"",notes:""});setShowSourceForm(false);setNotice("Research source added.");await loadData();}
    setBusy(false);
  }

  async function addCharacter(event:FormEvent){
    event.preventDefault();if(!supabase||!workspaceId||!activeStoryId)return;
    if(!characterForm.name.trim()){setError("Add a character name.");return;}
    setBusy(true);setError("");
    const {error:e}=await supabase.from("story_characters").insert({workspace_id:workspaceId,story_id:activeStoryId,...characterForm,name:characterForm.name.trim()});
    if(e)setError(e.message);else{setCharacterForm({name:"",role:"",description:"",canon_notes:""});setNotice("Character added to the Story Bible.");await loadData();}
    setBusy(false);
  }

  async function createProduction(event:FormEvent){
    event.preventDefault();if(!supabase||!workspaceId)return;
    if(!projectForm.title.trim()){setError("Give the production a name.");return;}
    setBusy(true);setError("");
    const {error:e}=await supabase.from("production_projects").insert({workspace_id:workspaceId,story_id:projectForm.story_id||null,title:projectForm.title.trim(),format:projectForm.format,status:"planning",notes:projectForm.notes.trim(),created_by:userId});
    if(e)setError(e.message);else{setProjectForm({title:"",story_id:"",format:"short_video",notes:""});setNotice("Production plan created.");await loadData();}
    setBusy(false);
  }

  async function updateProduction(id:string,status:string){
    if(!supabase||!workspaceId)return;setBusy(true);setError("");
    const {error:e}=await supabase.from("production_projects").update({status}).eq("id",id).eq("workspace_id",workspaceId);
    if(e)setError(e.message);else{setNotice("Production status updated.");await loadData();}setBusy(false);
  }

  const tabs:StoryStudioTab[]=["Story Workshop","Story Library","Story Bible","Production"];
  const heading=title==="Story Workshop"?"Make a story worth keeping.":title==="Story Library"?"Your stories, in one place.":title==="Story Bible"?"Keep the world consistent.":"Take the story into production.";
  return <section className="story-studio">
    <div className="story-heading"><div><div className="eyebrow">KUKIRIZA TRUST · STORY STUDIO</div><h1>{heading}</h1><p>Build carefully. Keep your sources. Make every detail count.</p></div><div className="story-count">{stories.length} {stories.length===1?"story":"stories"}</div></div>
    <nav className="story-tabs" aria-label="Story tools">{tabs.map(tab=><button key={tab} className={title===tab?"active":""} onClick={()=>onNavigate(tab)}>{tab.replace("Story ","")}</button>)}</nav>
    {error&&<div className="story-alert error" role="alert">{error}</div>}{notice&&<div className="story-alert success" role="status">{notice}</div>}
    {!workspaceId&&<div className="story-empty"><h2>No workspace linked yet</h2><p>Ask the workspace administrator to add your account to a workspace before saving stories.</p></div>}
    {workspaceId&&loading&&<div className="story-loading"><span/> Loading your story workspace…</div>}

    {workspaceId&&!loading&&title==="Story Workshop"&&<div className="story-editor-layout">
      <form className="story-editor" onSubmit={saveStory}>
        <div className="story-panel-top"><div><span className="eyebrow">{activeStoryId?"EDITING A DRAFT":"NEW STORY"}</span><h2>{activeStoryId?"Shape the next draft":"Start with an idea"}</h2></div><button type="button" className="story-quiet" onClick={newStory}>＋ New</button></div>
        <label>Story title<input value={form.title} onChange={e=>setForm(v=>({...v,title:e.target.value}))} placeholder="Give your story a name" maxLength={180} required/></label>
        <label>Short summary<textarea rows={2} value={form.summary} onChange={e=>setForm(v=>({...v,summary:e.target.value}))} placeholder="What is this story about?" maxLength={1200}/></label>
        <div className="story-field-row"><label>Story type<select value={form.story_type} onChange={e=>setForm(v=>({...v,story_type:e.target.value}))}><option value="original_fiction">Original fiction</option><option value="documented_tradition">Documented tradition</option><option value="adaptation">Adaptation</option><option value="interpretation">Interpretation</option><option value="historical_narrative">Historical narrative</option><option value="other">Other</option></select></label><label>Stage<select value={form.status} onChange={e=>setForm(v=>({...v,status:e.target.value}))}><option value="idea">Idea</option><option value="research">Research</option><option value="outline">Outline</option><option value="draft">Draft</option><option value="review">Review</option><option value="approved">Approved</option><option value="archived">Archived</option></select></label></div>
        <label>Story draft<textarea className="story-body-input" rows={10} value={form.body} onChange={e=>setForm(v=>({...v,body:e.target.value}))} placeholder="Write the story, outline, scene notes or narration here…"/></label>
        <div className="story-editor-footer"><span>Saved privately to this workspace.</span><button className="button primary" disabled={busy}>{busy?"Saving…":activeStoryId?"Save changes →":"Save story →"}</button></div>
      </form>
      <aside className="story-side-panel"><div className="eyebrow">RESEARCH & CONTEXT</div><h3>Keep the story grounded.</h3><p>Record where a tradition, historical detail or reference came from. Label adaptations clearly and preserve cultural context.</p>
        {activeStoryId?<><button className="story-outline-button" onClick={()=>setShowSourceForm(v=>!v)}>{showSourceForm?"Close source form":"＋ Add a source"}</button>{showSourceForm&&<form className="story-mini-form" onSubmit={addSource}><label>Source title<input value={sourceForm.title} onChange={e=>setSourceForm(v=>({...v,title:e.target.value}))} required/></label><label>Author / publisher<input value={sourceForm.author_or_publisher} onChange={e=>setSourceForm(v=>({...v,author_or_publisher:e.target.value}))}/></label><label>Source link<input type="url" value={sourceForm.source_url} onChange={e=>setSourceForm(v=>({...v,source_url:e.target.value}))} placeholder="https://…"/></label><label>Notes<textarea rows={2} value={sourceForm.notes} onChange={e=>setSourceForm(v=>({...v,notes:e.target.value}))}/></label><button className="button secondary" disabled={busy}>Save source</button></form>}<div className="story-source-list">{storySources.length?storySources.map(s=><div className="story-source" key={s.id}><b>{s.title}</b><small>{s.author_or_publisher||"Reference"}</small>{s.source_url&&<a href={s.source_url} target="_blank" rel="noreferrer">Open source ↗</a>}</div>):<small>No research sources added yet.</small>}</div></>:<div className="story-hint">Save the story once to attach research sources.</div>}
      </aside>
    </div>}

    {workspaceId&&!loading&&title==="Story Library"&&<div className="story-library"><div className="story-library-top"><div><h2>Story collection</h2><p>Drafts and documented stories saved in this workspace.</p></div><button className="button primary" onClick={()=>{newStory();onNavigate("Story Workshop");}}>＋ New story</button></div><input className="story-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your stories…" aria-label="Search stories"/>{filteredStories.length?<div className="story-list">{filteredStories.map(story=><article className="story-list-card" key={story.id}><div className="story-card-meta"><span>{story.story_type.replace(/_/g," ")}</span><span>{story.status}</span></div><h3>{story.title}</h3><p>{story.summary||"No summary yet."}</p><div className="story-card-bottom"><small>Updated {new Date(story.updated_at).toLocaleDateString()}</small><button className="story-quiet" onClick={()=>openStory(story)}>Open draft →</button></div></article>)}</div>:<div className="story-empty"><h2>{search?"No matching stories":"Your library is ready."}</h2><p>{search?"Try a different title or keyword.":"Save your first story in the Workshop and it will appear here."}</p><button className="button secondary" onClick={()=>{newStory();onNavigate("Story Workshop");}}>Create your first story</button></div>}</div>}

    {workspaceId&&!loading&&title==="Story Bible"&&<div className="story-bible"><div className="story-library-top"><div><h2>Characters & canon</h2><p>Keep character details consistent across stories and episodes.</p></div><select aria-label="Choose a story" value={activeStoryId||""} onChange={e=>setActiveStoryId(e.target.value||null)}><option value="">Choose a story</option>{stories.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></div>{activeStoryId?<><form className="character-form" onSubmit={addCharacter}><label>Character name<input value={characterForm.name} onChange={e=>setCharacterForm(v=>({...v,name:e.target.value}))} placeholder="Name" required/></label><label>Role<input value={characterForm.role} onChange={e=>setCharacterForm(v=>({...v,role:e.target.value}))} placeholder="Hero, elder, guide…"/></label><label>Description<textarea rows={2} value={characterForm.description} onChange={e=>setCharacterForm(v=>({...v,description:e.target.value}))} placeholder="Who are they?"/></label><label>Canon notes<textarea rows={2} value={characterForm.canon_notes} onChange={e=>setCharacterForm(v=>({...v,canon_notes:e.target.value}))} placeholder="Traits, relationships, voice, continuity…"/></label><button className="button primary" disabled={busy}>{busy?"Saving…":"Add character →"}</button></form><div className="character-list">{storyCharacters.map(c=><article className="character-card" key={c.id}><div className="character-avatar">{c.name.slice(0,1).toUpperCase()}</div><div><h3>{c.name}</h3><small>{c.role||"Character"}</small><p>{c.description}</p>{c.canon_notes&&<p className="canon-note">{c.canon_notes}</p>}</div></article>)}{!storyCharacters.length&&<div className="story-empty"><p>No characters yet. Add the first character above.</p></div>}</div></>:<div className="story-empty"><h2>Choose a story first</h2><p>Character records belong to a specific story world.</p><button className="button secondary" onClick={()=>onNavigate("Story Workshop")}>Create a story</button></div>}</div>}

    {workspaceId&&!loading&&title==="Production"&&<div className="production-workspace"><section className="episode-flow-banner"><div className="eyebrow light">YOUS PRODUCTIONS · EPISODE WORKFLOW</div><h2>From story to screen.</h2><p>Build the script, plan each scene, prepare narration and visuals, edit the episode, then review the final cut.</p><div className="episode-flow-steps"><span>01 · Script</span><span>02 · Storyboard</span><span>03 · Narration</span><span>04 · Visuals</span><span>05 · Edit</span><span>06 · Review</span></div><div className="episode-flow-note">Publishing is a separate final action. Your Yous channel is connected, but MMS publishing stays locked until the content and required approvals are ready.</div></section><form className="production-create" onSubmit={createProduction}><div className="eyebrow">NEW PRODUCTION</div><h2>Turn a story into a plan.</h2><label>Production title<input value={projectForm.title} onChange={e=>setProjectForm(v=>({...v,title:e.target.value}))} placeholder="Episode or project name" required/></label><div className="story-field-row"><label>Format<select value={projectForm.format} onChange={e=>setProjectForm(v=>({...v,format:e.target.value}))}><option value="short_video">Short video</option><option value="long_video">Long video</option><option value="podcast">Podcast</option><option value="audio_story">Audio story</option><option value="article">Written feature</option></select></label><label>Based on<select value={projectForm.story_id} onChange={e=>setProjectForm(v=>({...v,story_id:e.target.value}))}><option value="">No linked story</option>{stories.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label></div><label>Production notes<textarea rows={3} value={projectForm.notes} onChange={e=>setProjectForm(v=>({...v,notes:e.target.value}))} placeholder="Scenes, narration, visual direction, deadlines…"/></label><button className="button primary" disabled={busy}>{busy?"Creating…":"Create production plan →"}</button></form><div className="production-list"><div className="story-library-top"><div><h2>Production board</h2><p>{projects.length} projects in this workspace.</p></div></div>{projects.length?projects.map(p=><article className="production-card" key={p.id}><div><h3>{p.title}</h3><small>{p.format.replace(/_/g," ")}{p.story_id?` · ${stories.find(s=>s.id===p.story_id)?.title||"Linked story"}`:""}</small>{p.notes&&<p>{p.notes}</p>}{p.story_id&&stories.find(s=>s.id===p.story_id)&&<button type="button" className="episode-open-script" onClick={()=>{const linked=stories.find(s=>s.id===p.story_id);if(linked)openStory(linked);}}>Open episode script →</button>}<div className="episode-progress"><div className="episode-progress-track"><span style={{width:`${Math.max(8,(Math.max(0,["planning","script","storyboard","recording","editing","rendering","review","ready"].indexOf(p.status))+1)/8*100)}%`}}/></div><small>{p.status.replace(/_/g," ")} · production stage</small></div></div><select aria-label={`Status for ${p.title}`} value={p.status} onChange={e=>void updateProduction(p.id,e.target.value)} disabled={busy}><option value="planning">Planning</option><option value="script">Script</option><option value="storyboard">Storyboard</option><option value="recording">Recording</option><option value="editing">Editing</option><option value="rendering">Rendering</option><option value="review">Review</option><option value="ready">Ready</option><option value="archived">Archived</option></select></article>):<div className="story-empty"><p>Your production plans will appear here after you create one.</p></div>}</div></div>}
  </section>;
}
