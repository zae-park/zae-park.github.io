import { getCollection, type CollectionEntry } from 'astro:content';
export const preview=import.meta.env.BASE_URL.startsWith('/dev');
export const base=import.meta.env.BASE_URL.replace(/\/$/,'')+'/';
export const href=(p='')=>base+p.replace(/^\//,'');
export const list=(x:string|string[]|undefined)=>Array.isArray(x)?x:x?[x]:[];
export const slug=(x:string)=>x.trim().replace(/\s+/g,'-');
export type Entry=CollectionEntry<'posts'>|CollectionEntry<'drafts'>;
const filenames=Object.keys(import.meta.glob('../../source/{_posts,_drafts}/*.md')).map(p=>p.split('/').pop()!.replace(/\.md$/,''));
function original(e:Entry){return filenames.find(n=>n.toLowerCase()===e.id.toLowerCase())??filenames.find(n=>n.toLowerCase().replace(/_/g,'-')===e.id.toLowerCase())??e.id}
export function date(e:Entry){return e.data.date?.toISOString().slice(0,10)??'2023-02-04'}
export function route(e:Entry){return date(e).replaceAll('-','/')+'/'+slug(e.data.slug??original(e))+'/'}
export function seriesOrder(e:Entry){return e.data.series_order??Number.MAX_SAFE_INTEGER}
export function taxonomySlug(name:string){return slug(name.toLowerCase()).replace(/[^\p{L}\p{N}._-]+/gu,'-').replace(/^-+|-+$/g,'')}
export function seriesKey(e:Entry){return e.data.series?JSON.stringify([e.data.project??'',e.data.series]):''}
export function seriesPath(e:Entry){return 'series/'+[e.data.project,e.data.series].filter(Boolean).map(s=>taxonomySlug(s!)).join('/')+'/'}
export function projectPath(name:string){return 'projects/'+taxonomySlug(name)+'/'}
export function seriesMembers(posts:Entry[],e:Entry){return posts.filter(p=>seriesKey(p)===seriesKey(e)).sort((a,b)=>seriesOrder(a)-seriesOrder(b)||date(a).localeCompare(date(b))||a.id.localeCompare(b.id))}
export function seriesGroups(posts:Entry[]){return [...new Set(posts.map(seriesKey).filter(Boolean))].map(key=>{const first=posts.find(p=>seriesKey(p)===key)!;return {name:first.data.series!,project:first.data.project,path:seriesPath(first),posts:seriesMembers(posts,first)}})}
export function projectGroups(posts:Entry[]){return [...new Set(posts.map(p=>p.data.project).filter((v):v is string=>!!v))].map(name=>{const members=posts.filter(p=>p.data.project===name);const service=members.find(p=>p.data.project_service_url)?.data;return {name,path:projectPath(name),posts:members,serviceUrl:service?.project_service_url,serviceLabel:service?.project_service_label??'Project website',url:members.find(p=>p.data.project_url)?.data.project_url,description:members.find(p=>p.data.project_description)?.data.project_description}})}
export async function entries(){const p=await getCollection('posts');const d=preview?await getCollection('drafts'):[];return [...p.filter(e=>e.id!=='hello-world'),...d].sort((a,b)=>date(b).localeCompare(date(a))||(seriesKey(a)&&seriesKey(a)===seriesKey(b)?seriesOrder(a)-seriesOrder(b):0)||a.id.localeCompare(b.id))}
export function minutes(e:Entry){return Math.max(1,Math.ceil((e.body??'').length/650))}
export function excerpt(e:Entry){return e.data.summary??(e.body??'').split(/\n\s*\n/).find(p=>p.trim()&&!/^[#!>|\x60]/.test(p.trim()))?.replace(/[*_\x60]/g,'').trim().slice(0,180)??''}
