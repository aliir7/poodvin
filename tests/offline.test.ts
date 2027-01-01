import {describe,it,expect,vi} from "vitest";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const origin = "https://shop.example";
function worker() {
  const handlers = new Map<string, (event:any)=>void>();
  const cache = {addAll:vi.fn(async (_requests:Request[])=>{}),match:vi.fn(async (p:string)=>new Response("offline "+p))};
  const fetcher=vi.fn(async (_request: Request)=>new Response("server response"));
  const postMessage=vi.fn();
  const deletes=vi.fn(async()=>true);
  const skipWaiting=vi.fn(async()=>{}),claim=vi.fn(async()=>{});
  const requestClass = class extends Request {constructor(input:string,init?:RequestInit){super(new URL(input,origin),init);}};
  runInNewContext(readFileSync("public/poodvin-sw.js","utf8"),{
    self:{addEventListener:(name:string,handler:(event:any)=>void)=>handlers.set(name,handler),location:{origin},skipWaiting,
      clients:{claim,get:vi.fn(async()=>({postMessage}))}},
    caches:{open:vi.fn(async()=>cache),keys:vi.fn(async()=>["poodvin-offline-previous","other-app","poodvin-offline-v1.0.1"]),delete:deletes},
    URL,Request:requestClass,Response,fetch:fetcher
  });
  function event(name:string,fields:Record<string,unknown>={}) {
    let promised:Promise<unknown>|undefined;
    handlers.get(name)?.({...fields,waitUntil:(p:Promise<unknown>)=>{promised=p},respondWith:(p:Promise<unknown>)=>{promised=p}});
    return promised;
  }
  function navigation(path:string,method="GET") {return {request:{method,mode:"navigate",headers:new Headers(),url:origin+path}};}
  return {event,navigation,cache,fetcher,postMessage,deletes,skipWaiting,claim};
}
describe("Offline service worker policy",()=>{
  it("installs only two public offline documents and prunes only its old caches",async()=>{
    const w=worker(); await w.event("install");await w.event("activate");
    expect(w.cache.addAll.mock.calls[0][0].map(r=>new URL(r.url).pathname)).toEqual(["/offline/fa.html","/offline/en.html"]);
    expect(w.cache.addAll.mock.calls[0][0].every(r=>r.credentials==="omit")).toBe(true);
    expect(w.deletes.mock.calls).toEqual([["poodvin-offline-previous"]]);
    expect(w.skipWaiting).toHaveBeenCalled();expect(w.claim).toHaveBeenCalled();
  });
  it("preserves HTTP 404 and online responses without caching storefront data",async()=>{
    const w=worker(); w.fetcher.mockResolvedValueOnce(new Response("not found",{status:404}));
    const res=await w.event("fetch",w.navigation("/en/missing")) as Response;
    expect(res.status).toBe(404);expect(await res.text()).toBe("not found");
    expect(w.cache.match).not.toHaveBeenCalled();
  });
  it("only serves local-language fallback on network navigation failure",async()=>{
    const w=worker();w.fetcher.mockRejectedValueOnce(Error("offline"));
    const response=await w.event("fetch",w.navigation("/en/cart?x=private")) as Response;
    expect(response.status).toBe(503);expect(await response.text()).toBe("offline /offline/en.html");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("X-Robots-Tag")).toContain("noindex");
  });
  it("does not intercept POST, APIs, cross-origin, ordinary subresources or speculative prefetch",()=>{
    const w=worker();
    expect(w.event("fetch",w.navigation("/fa/checkout","POST"))).toBeUndefined();
    expect(w.event("fetch",w.navigation("/api/payment"))).toBeUndefined();
    expect(w.event("fetch",{request:{method:"GET",url:"https://gateway.example/en",mode:"navigate",headers:new Headers()}})).toBeUndefined();
    expect(w.event("fetch",{request:{method:"GET",url:origin+"/fa/account",mode:"cors",headers:new Headers()}})).toBeUndefined();
    expect(w.event("fetch",{clientId:"1",request:{method:"GET",url:origin+"/fa/account?_rsc=x",mode:"cors",headers:new Headers({RSC:"1","Next-Router-Prefetch":"1"})}})).toBeUndefined();
    expect(w.fetcher).not.toHaveBeenCalled();
  });
  it("reports failed client RSC navigation but never injects offline HTML into RSC",async()=>{
    const w=worker();w.fetcher.mockRejectedValueOnce(Error("offline"));
    await expect(w.event("fetch",{clientId:"1",request:{method:"GET",url:origin+"/en/shop?kind=digital&_rsc=x",mode:"cors",headers:new Headers({RSC:"1"})}})).rejects.toThrow("offline");
    expect(w.postMessage).toHaveBeenCalledWith({type:"POODVIN_NAVIGATION_UNAVAILABLE",url:"/en/shop?kind=digital"});
    expect(w.cache.match).not.toHaveBeenCalled();
  });
});
