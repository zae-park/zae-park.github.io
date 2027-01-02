import { getCollection, type CollectionEntry } from 'astro:content';
import {DEFAULT_LANG,LANGS,prefix,type Lang} from './i18n';
export const preview=import.meta.env.BASE_URL.startsWith('/dev');
export const base=import.meta.env.BASE_URL.replace(/\/$/,'')+'/';
export const href=(p='')=>base+p.replace(/^\//,'');
export const list=(x:string|string[]|undefined)=>Array.isArray(x)?x:x?[x]:[];
export const slug=(x:string)=>x.trim().replace(/\s+/g,'-');
export type Entry=CollectionEntry<'posts'>|CollectionEntry<'drafts'>;
const filenames=Object.keys(import.meta.glob('../../source/{_posts,_drafts}/**/*.md')).map(p=>p.split('/').pop()!.replace(/\.md$/,''));
export const langOfEntry=(e:Entry):Lang=>e.data.lang;
function original(e:Entry){const id=e.id.split('/').pop()!.toLowerCase();return filenames.find(n=>n.toLowerCase()===id)??filenames.find(n=>n.toLowerCase().replace(/_/g,'-')===id)??id}
export function date(e:Entry){return e.data.date?.toISOString().slice(0,10)??'2023-02-04'}
export function route(e:Entry){return prefix(langOfEntry(e))+date(e).replaceAll('-','/')+'/'+slug(e.data.slug??original(e))+'/'}
export function seriesOrder(e:Entry){return e.data.series_order??Number.MAX_SAFE_INTEGER}
export function taxonomySlug(name:string){return slug(name.toLowerCase()).replace(/[^\p{L}\p{N}._-]+/gu,'-').replace(/^-+|-+$/g,'')}
export function seriesKey(e:Entry){return e.data.series?JSON.stringify([e.data.project??'',e.data.series]):''}
export function seriesPath(e:Entry){return prefix(langOfEntry(e))+'series/'+[e.data.project,e.data.series].filter(Boolean).map(s=>taxonomySlug(s!)).join('/')+'/'}
export function projectPath(name:string,lang:Lang=DEFAULT_LANG){return prefix(lang)+'projects/'+taxonomySlug(name)+'/'}
export function seriesMembers(posts:Entry[],e:Entry){return posts.filter(p=>seriesKey(p)===seriesKey(e)).sort((a,b)=>seriesOrder(a)-seriesOrder(b)||date(a).localeCompare(date(b))||a.id.localeCompare(b.id))}
export function seriesGroups(posts:Entry[]){return [...new Set(posts.map(seriesKey).filter(Boolean))].map(key=>{const first=posts.find(p=>seriesKey(p)===key)!;return {name:first.data.series!,project:first.data.project,path:seriesPath(first),posts:seriesMembers(posts,first)}})}
export function projectGroups(posts:Entry[]){return [...new Set(posts.map(p=>p.data.project).filter((v):v is string=>!!v))].map(name=>{const members=posts.filter(p=>p.data.project===name);const service=members.find(p=>p.data.project_service_url)?.data;return {name,path:projectPath(name,langOfEntry(members[0])),posts:members,serviceUrl:service?.project_service_url,serviceLabel:service?.project_service_label??'Project website',url:members.find(p=>p.data.project_url)?.data.project_url,description:members.find(p=>p.data.project_description)?.data.project_description}})}
function validate(all:Entry[]){
  const seen=new Map<string,string>();
  for(const e of all){
    const folder=e.id.includes('/')?e.id.split('/')[0]:DEFAULT_LANG;
    if(folder!==langOfEntry(e))throw Error(`${e.id}: lang "${langOfEntry(e)}" must match its folder (${folder})`);
    if(!e.data.translation_key)continue;
    const key=langOfEntry(e)+':'+e.data.translation_key;
    if(seen.has(key))throw Error(`${e.id}: translation_key already used by ${seen.get(key)}`);
    seen.set(key,e.id);
  }
  return all;
}
/** Visible entries in every locale (drafts only in DEV). */
export async function allEntries():Promise<Entry[]>{const p=await getCollection('posts');const d=preview?await getCollection('drafts'):[];return validate([...p.filter(e=>e.id!=='hello-world'),...d]).sort((a,b)=>date(b).localeCompare(date(a))||(seriesKey(a)&&seriesKey(a)===seriesKey(b)?seriesOrder(a)-seriesOrder(b):0)||a.id.localeCompare(b.id))}
export async function entries(lang:Lang=DEFAULT_LANG){return (await allEntries()).filter(e=>langOfEntry(e)===lang)}
/** Locales that have at least one visible article; others get no pages. */
export async function activeLangs():Promise<Lang[]>{const all=await allEntries();return LANGS.filter(l=>l===DEFAULT_LANG||all.some(e=>langOfEntry(e)===l))}
export type Alternate={lang:Lang,path:string};
/** Every language version of an article including itself; empty when untranslated. */
export async function translations(e:Entry):Promise<Alternate[]>{
  if(!e.data.translation_key)return [];
  const found=(await allEntries()).filter(x=>x.data.translation_key===e.data.translation_key);
  return found.length>1?found.map(x=>({lang:langOfEntry(x),path:route(x)})):[];
}
/** Same page in every active locale, for pages that exist in all of them. */
export async function localized(path=''):Promise<Alternate[]>{const langs=await activeLangs();return langs.length>1?langs.map(lang=>({lang,path:prefix(lang)+path})):[]}
export function minutes(e:Entry){return Math.max(1,Math.ceil((e.body??'').length/(langOfEntry(e)==='en'?1200:650)))}
const plain=(s:string)=>s.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/\[\^[^\]]*\]/g,'').replace(/<[^>]*>/g,'').replace(/[*`]/g,'').replace(/\s+/g,' ').trim();
const clip=(s:string,max=160)=>s.length>max?s.slice(0,max-1).trimEnd()+'…':s;
/** Editorial summary, else the first prose paragraph. */
export function excerpt(e:Entry){return e.data.summary??clip((e.body??'').split(/\n\s*\n/).filter(p=>!/^\s*(?:[#!>|`]|[-*] |-{3})/.test(p)).map(plain).find(Boolean)??'')}
export {clip};
