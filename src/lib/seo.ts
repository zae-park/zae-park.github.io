import {base,href,date,excerpt,list,route,langOfEntry,seriesPath,projectPath,type Entry} from './content';
import {prefix,t,type Lang} from './i18n';

export const SITE='https://zae-park.github.io';
/** Absolute URL for a path that already carries the deployment base. */
export const absolute=(path:string)=>new URL(path,SITE).href;
/** Base.astro's canonical form: the two legacy .html pages have no trailing slash. */
export const pageUrl=(url:URL)=>absolute(url.pathname.replace(/\.html\/$/,'.html'));
const site=(p='')=>absolute(href(p));

const personId=absolute(base)+'#person';
export const AUTHOR='Seong Jae Park';
export const person={
  '@type':'Person','@id':personId,name:AUTHOR,alternateName:'박성재',
  url:site('about/'),image:site('image/happy_bday.jpg'),jobTitle:'AI researcher / Data scientist',
  knowsAbout:['Medical imaging','Physiological signals','Generative models','AI agents'],
  sameAs:['https://github.com/zae-park'],
};
export const website=(lang:Lang)=>({
  '@type':'WebSite','@id':site(prefix(lang))+'#website',url:site(prefix(lang)),name:'zae.',
  description:t(lang).siteDescription,inLanguage:lang,publisher:{'@id':personId},
});
export type Crumb={name:string,path:string};
/** Visible breadcrumb of an article, shared with its structured data. */
export function postCrumbs(p:Entry):Crumb[]{
  const l=langOfEntry(p);
  return [{name:t(l).allPosts,path:prefix(l)+'archives/'},
    ...(p.data.project?[{name:p.data.project,path:projectPath(p.data.project,l)}]:[]),
    ...(p.data.series?[{name:p.data.series,path:seriesPath(p)}]:[])];
}
export const breadcrumbs=(crumbs:Crumb[])=>({
  '@type':'BreadcrumbList',
  itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,name:c.name,item:site(c.path)})),
});
export function blogPosting(p:Entry){
  const url=site(route(p)),l=langOfEntry(p);
  return {
    '@type':'BlogPosting','@id':url+'#article',mainEntityOfPage:url,url,headline:p.data.title,description:excerpt(p),
    datePublished:date(p),...(p.data.updated?{dateModified:p.data.updated.toISOString().slice(0,10)}:{}),
    inLanguage:l,author:person,publisher:{'@id':personId},image:absolute(href(p.data.image??'image/happy_bday.jpg')),
    keywords:list(p.data.tags),articleSection:list(p.data.categories),
    isPartOf:p.data.series?[{'@id':site(prefix(l))+'#website'},{'@type':'CreativeWorkSeries',name:p.data.series,url:site(seriesPath(p))}]:{'@id':site(prefix(l))+'#website'},
    ...(p.data.series_order?{position:p.data.series_order}:{}),
  };
}
