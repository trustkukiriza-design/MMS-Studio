import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = (origin: string, allowedOrigin: string) => ({
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const platformAllowList = new Set([
  "tiktok","instagram","linkedin","youtube","facebook","x","threads","pinterest","bluesky",
  "google_business","discord","telegram","mastodon","wordpress","slack","lemmy","nostr",
  "devto","hashnode","whop","listmonk","whatsapp",
]);

function response(body: unknown, status: number, headers: Record<string,string>) {
  return new Response(JSON.stringify(body), {status,headers:{...headers,"Content-Type":"application/json"}});
}

Deno.serve(async (req: Request) => {
  const origin=req.headers.get("origin") ?? "";
  const allowedOrigins=(Deno.env.get("MMS_ALLOWED_ORIGIN") ?? "").split(",").map(value=>value.trim()).filter(Boolean);
  if(!origin || !allowedOrigins.includes(origin)) return new Response("Origin not allowed",{status:403});
  const headers=corsHeaders(origin,origin);
  if(req.method==="OPTIONS") return new Response("ok",{headers});
  if(req.method!=="POST") return response({error:"method_not_allowed"},405,headers);

  try {
    const supabaseUrl=Deno.env.get("SUPABASE_URL");
    const serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const uploadPostKey=Deno.env.get("UPLOAD_POST_API_KEY");
    if(!supabaseUrl||!serviceKey) return response({error:"backend_not_configured",message:"MMS backend secrets are not configured."},503,headers);
    if(Deno.env.get("MMS_SOCIAL_CONNECT_ENABLED")!=="true") return response({error:"social_connect_disabled",message:"Social account connection has not been enabled for this deployment."},503,headers);
    if(Deno.env.get("MMS_LEGAL_APPROVED")!=="true" || !Deno.env.get("MMS_LEGAL_VERSION")) return response({error:"legal_review_required",message:"Social connections are disabled until the Privacy Policy and Terms have been finalized and approved."},503,headers);
    if(!uploadPostKey) return response({error:"provider_not_configured",message:"Add the Upload-Post API key as a Supabase server secret first."},503,headers);

    const authHeader=req.headers.get("Authorization") ?? "";
    const bearer=authHeader.match(/^Bearer\s+(.+)$/i)?.[1];
    if(!bearer) return response({error:"unauthorized"},401,headers);
    const db=createClient(supabaseUrl,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:userData,error:userError}=await db.auth.getUser(bearer);
    const user=userData?.user;
    if(userError||!user) return response({error:"unauthorized"},401,headers);

    const body=await req.json().catch(()=>null);
    const workspaceId=typeof body?.workspace_id==="string"?body.workspace_id:"";
    const action=body?.action;
    if(!/^[0-9a-f-]{36}$/i.test(workspaceId)) return response({error:"invalid_workspace"},400,headers);
    if(action!=="connect"&&action!=="status") return response({error:"invalid_action"},400,headers);

    const {data:membership,error:membershipError}=await db.from("workspace_members")
      .select("role").eq("workspace_id",workspaceId).eq("user_id",user.id).maybeSingle();
    if(membershipError||!membership||!(["owner","admin"] as string[]).includes(membership.role))
      return response({error:"forbidden",message:"Only a workspace owner or admin can manage social account connections."},403,headers);

    const legalVersion=Deno.env.get("MMS_LEGAL_VERSION")!;
    const {data:acceptance,error:acceptanceError}=await db.from("legal_acceptances").select("id")
      .eq("user_id",user.id).eq("terms_version",legalVersion).eq("privacy_version",legalVersion).limit(1).maybeSingle();
    if(acceptanceError||!acceptance) return response({error:"legal_acceptance_required",message:"The workspace owner must accept the current approved Privacy Policy and Terms before connecting external accounts."},403,headers);

    const profileUsername=`mms${workspaceId.replaceAll("-","").slice(0,24)}`;
    const base="https://api.upload-post.com/api";
    const providerHeaders={Authorization:`Apikey ${uploadPostKey}`,"Content-Type":"application/json"};
    let profile:any=null;
    const profileResponse=await fetch(`${base}/uploadposts/users/${encodeURIComponent(profileUsername)}`,{headers:{Authorization:`Apikey ${uploadPostKey}`}});
    if(profileResponse.ok){
      const payload=await profileResponse.json();profile=payload.profile??payload;
    } else if(profileResponse.status!==404) {
      const detail=await profileResponse.text();
      return response({error:"provider_profile_lookup_failed",message:`The publishing provider could not check the workspace profile (${profileResponse.status}).`,detail:detail.slice(0,300)},502,headers);
    }

    if(action==="status"){
      const rawAccounts=profile?.social_accounts??{};
      const accounts=Object.entries(rawAccounts).map(([platform,value]:[string,any])=>{
        const connected=!!value && typeof value==="object" && Object.keys(value).length>0;
        const reauth=!!value?.reauth_required;
        const state=reauth?"reauthorization_required":connected?"connected":"disconnected";
        const accountName=typeof value?.display_name==="string"?value.display_name:typeof value?.username==="string"?value.username:typeof value?.handle==="string"?value.handle:undefined;
        return {platform,status:state,accountName};
      });
      const connected=accounts.filter((a:any)=>a.status!=="disconnected");
      for(const account of connected){
        await db.from("social_connections").upsert({
          workspace_id:workspaceId,provider:"upload_post",platform:account.platform,
          external_account_id:`${profileUsername}:${account.platform}`,account_label:account.accountName??account.platform,
          profile_username:profileUsername,status:account.status,metadata:{account_name:account.accountName??null},
          last_checked_at:new Date().toISOString(),updated_at:new Date().toISOString(),
        },{onConflict:"workspace_id,provider,platform,external_account_id"});
      }
      return response({success:true,profile_username:profileUsername,accounts},200,headers);
    }

    const requested=Array.isArray(body?.platforms)?body.platforms:[];
    const platforms=[...new Set(requested.filter((p:unknown):p is string=>typeof p==="string"&&platformAllowList.has(p)))];
    if(platforms.length===0||platforms.length!==requested.length) return response({error:"invalid_platform_selection",message:"Choose one or more supported platforms from the list shown in MMS Studio."},400,headers);

    if(!profile){
      const createResponse=await fetch(`${base}/uploadposts/users`,{method:"POST",headers:providerHeaders,body:JSON.stringify({username:profileUsername,display_name:"MMS Studio Workspace"})});
      if(!createResponse.ok&&createResponse.status!==409){
        const detail=await createResponse.text();
        return response({error:"provider_profile_create_failed",message:`The publishing provider could not create a workspace profile (${createResponse.status}).`,detail:detail.slice(0,300)},502,headers);
      }
    }
    const appUrl=Deno.env.get("MMS_PUBLIC_APP_URL")?.replace(/\/$/,"");
    const connectPayload:any={
      username:profileUsername,platforms,show_calendar:false,language:"en",
      connect_title:"Connect your channels to MMS Studio",
      connect_description:"Authorize only the social accounts you own or are allowed to manage.",
      redirect_button_text:"Return to MMS Studio",
    };
    if(appUrl){
      const parsed=new URL(appUrl);
      if(parsed.protocol!=="https:"&&parsed.hostname!=="localhost") return response({error:"invalid_app_url",message:"The configured MMS public URL must use HTTPS."},500,headers);
      connectPayload.redirect_url=`${appUrl}/?social_connect=complete`;
    }
    const tokenResponse=await fetch(`${base}/uploadposts/users/generate-jwt`,{method:"POST",headers:providerHeaders,body:JSON.stringify(connectPayload)});
    const tokenData=await tokenResponse.json().catch(()=>({}));
    if(!tokenResponse.ok||typeof tokenData.access_url!=="string") return response({error:"provider_connect_link_failed",message:`The publishing provider could not prepare the secure connection page (${tokenResponse.status}).`,detail:typeof tokenData.message==="string"?tokenData.message:"Check the provider account, profile allowance and API key."},502,headers);
    return response({success:true,access_url:tokenData.access_url,expires_in:tokenData.duration??"48h",profile_username:profileUsername,platforms},200,headers);
  }catch(error){
    return response({error:"unexpected_error",message:error instanceof Error?error.message:"Unexpected server error."},500,headers);
  }
});
