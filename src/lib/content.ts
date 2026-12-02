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
export async function entries(){const p=await getCollection('posts');const d=preview?await getCollection('drafts'):[];return [...p.filter(e=>e.id!=='hello-world'),...d].sort((a,b)=>date(b).localeCompare(date(a))||(a.data.series&&a.data.series===b.data.series?seriesOrder(a)-seriesOrder(b):a.id.localeCompare(b.id)))}
export function minutes(e:Entry){return Math.max(1,Math.ceil((e.body??'').length/650))}
export function seriesOrder(e:Entry){return (e.data.series==='zae-vis Phase 1'?['knowledge','handoff','command','portability']:['memory','evolution','handoff','stack']).findIndex(s=>e.id.endsWith(s))}
