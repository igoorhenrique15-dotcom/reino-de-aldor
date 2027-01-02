// Passes the login calls of the game on to Neon Auth, from the site's own address.
// A plain rewrite is not enough: Neon refuses the forwarded host name that Vercel adds.
const BASE='https://ep-noisy-feather-b6e08331.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth/';
const GETS=['ok','get-session','token'];
const POSTS=['sign-up/email','sign-in/email','sign-out','request-password-reset','reset-password','change-password'];
const json=(st,code)=>new Response(JSON.stringify({code}),{status:st,headers:{'Content-Type':'application/json','Cache-Control':'private, no-store'}});
async function passa(req,lista){
 const u=new URL(req.url,'https://reino-de-yngvar.vercel.app'),p=u.searchParams.get('caminho')||u.pathname.replace(/^\/api\/auth\/?/,'');
 if(!lista.includes(p))return json(404,'NOT_FOUND');
 const h=new Headers({'x-neon-auth-middleware':'true'});
 for(const k of['user-agent','content-type','origin','referer']){const v=req.headers.get(k);if(v)h.set(k,v)}
 const c=(req.headers.get('cookie')||'').split(/;\s*/).filter(x=>x.startsWith('__Secure-neon-auth')).join('; ');if(c)h.set('cookie',c);
 let r;try{r=await fetch(BASE+p,{method:req.method,headers:h,body:req.method==='POST'?await req.text():undefined,redirect:'manual',signal:AbortSignal.timeout(12000)})}catch(e){return json(502,'UPSTREAM')}
 const o=new Headers({'Cache-Control':'private, no-store'});
 for(const k of['content-type','set-auth-jwt','retry-after']){const v=r.headers.get(k);if(v)o.set(k,v)}
 // the cookie belongs to the game's address, so it does not need to work inside other sites
 for(const s of r.headers.getSetCookie())o.append('Set-Cookie',s.replace(/;\s*(SameSite=\w+|Partitioned|Domain=[^;]*)/gi,'')+'; SameSite=Lax');
 return new Response(await r.text(),{status:r.status,headers:o})}
export const GET=req=>passa(req,GETS);
export const POST=req=>passa(req,POSTS);
