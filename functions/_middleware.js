// Whole-site authentication for Cloudflare Pages. Configure SITE_PASSWORD as a
// Cloudflare secret before promoting this branch to production.
const USERNAME = "fengli";
const NO_STORE = {"Cache-Control":"private, no-store, max-age=0","Pragma":"no-cache","X-Robots-Tag":"noindex, nofollow"};
function response(text,status,extra={}) {
  return new Response(text,{status,headers:{"Content-Type":"text/plain; charset=utf-8",...NO_STORE,...extra}});
}
async function equal(a,b){
  const [x,y]=await Promise.all([
    crypto.subtle.digest("SHA-256",a),crypto.subtle.digest("SHA-256",b)
  ]);
  const p=new Uint8Array(x),q=new Uint8Array(y);
  let mismatch=0;
  for(let i=0;i<p.length;i++) mismatch|=p[i]^q[i];
  return mismatch===0;
}
export async function onRequest(context) {
  const secret=context.env.SITE_PASSWORD;
  if(typeof secret!=="string"||secret.length<16){
    return response("Site access is not configured. Contact the site owner.",503);
  }
  const url=new URL(context.request.url);
  if(url.protocol!=="https:"){
    url.protocol="https:";
    return new Response(null,{status:308,headers:{...NO_STORE,"Location":url.href}});
  }
  let supplied=null;
  const authorization=context.request.headers.get("Authorization")||"";
  const match=/^Basic\s+([A-Za-z0-9+/]+={0,2})$/i.exec(authorization);
  if(match&&match[1].length<=4096){
    try{
      const decoded=atob(match[1]);
      supplied=Uint8Array.from(decoded,c=>c.charCodeAt(0));
    }catch{}
  }
  const expected=new TextEncoder().encode(USERNAME+":"+secret);
  if(!supplied||!(await equal(supplied,expected))){
    return response("Authentication required.",401,{"WWW-Authenticate":'Basic realm="FengLi Fund", charset="UTF-8"'});
  }
  const upstream=await context.next();
  const headers=new Headers(upstream.headers);
  for(const [key,value] of Object.entries(NO_STORE)) headers.set(key,value);
  headers.append("Vary","Authorization");
  return new Response(upstream.body,{status:upstream.status,statusText:upstream.statusText,headers});
}
