import type { RecordValue } from './schema';
export class ApiError extends Error { constructor(message:string,public errors:Record<string,string[]>={}){super(message);} }
export async function api(path:string,method='GET',body?:RecordValue|FormData,signal?:AbortSignal):Promise<RecordValue>{
 const headers:Record<string,string>={Accept:'application/json','X-Requested-With':'XMLHttpRequest'};
 const cookie=document.cookie.split('; ').find(v=>v.startsWith('XSRF-TOKEN='));
 if(cookie)headers['X-XSRF-TOKEN']=decodeURIComponent(cookie.slice('XSRF-TOKEN='.length));
 const meta=document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');if(!cookie&&meta)headers['X-CSRF-TOKEN']=meta.content;
 if(body && !(body instanceof FormData))headers['Content-Type']='application/json';
 const result=await fetch(path,{method,headers,credentials:'same-origin',cache:'no-store',signal,body:body instanceof FormData?body:body?JSON.stringify(body):undefined});
 const data=await result.json().catch(()=>null);
 if(!result.ok)throw new ApiError(result.status===419?'Session expired. Reload this page and try again.':data?.message??`Request failed (${result.status}).`,data?.errors??{});
 if(!data||typeof data!=='object')throw new ApiError('Expected a JSON response. Reload or sign in again.');
 return data as RecordValue;
}
