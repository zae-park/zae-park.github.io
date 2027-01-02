// Korean is the default locale and keeps its root URLs; other locales live under /<lang>/.
export const LANGS=['ko','en'] as const;
export type Lang=typeof LANGS[number];
export const DEFAULT_LANG:Lang='ko';
export const prefix=(lang:Lang)=>lang===DEFAULT_LANG?'':lang+'/';
export const ogLocale:Record<Lang,string>={ko:'ko_KR',en:'en_US'};
export const langName:Record<Lang,string>={ko:'한국어',en:'English'};

const ko={
  siteTitle:'zae. — 박성재의 AI 연구·개발 블로그',
  siteDescription:'의료 영상, 심전도, 생성 모델과 AI 에이전트를 연구하는 박성재의 기술 블로그. 실험 과정과 설계 결정을 기록합니다.',
  skip:'본문으로 이동',themeLabel:'색상 모드 변경',previewStrip:'검토용 · 공개 사이트',
  home:'홈',allPosts:'전체 글',allPostsLead:'연구 노트, 기술적 의사결정과 실험 기록.',recent:'최근 글',
  projects:'프로젝트',projectsLead:'프로젝트별 연구와 개발 기록.',project:'프로젝트',series:'시리즈',tags:'태그',categories:'카테고리',
  viewAll:'전체 보기 →',all:'전체',writingByProject:'프로젝트별 글',otherPosts:'그 밖의 글',repository:'프로젝트 저장소 ↗',
  profile:'프로필과 연락처',blogInfo:'블로그 정보',
  articles:(n:number)=>`글 ${n}편`,minRead:(n:number)=>`${n}분 읽기`,readingOrder:'읽는 순서',
  onThisPage:'목차',updated:'수정',seriesNav:'시리즈 목차',part:(i:number,n:number)=>`${n}편 중 ${i}편`,currentPost:'현재 글',previous:'← 이전 글',next:'다음 글 →',
  search:'검색',searchOpen:'글 검색',searchClose:'검색 닫기',searchLoading:'검색을 준비하고 있습니다.',searchPage:'검색 페이지 열기',searchFailed:'검색을 불러오지 못했습니다. 창을 닫고 다시 시도해 주세요.',
  viewer:'그림 확대 보기',viewerOriginal:'원본 열기 ↗',viewerDrag:'드래그로 이동',viewerClose:'닫기 ×',viewerStage:'드래그 또는 방향키로 이동, 두 손가락으로 확대',zoomOut:'축소',zoomIn:'확대',zoomFit:'화면 맞춤',
  titleTag:(s:string)=>`${s} 태그`,titleCategory:(s:string)=>`${s} 카테고리`,titleProject:(s:string)=>`${s} 프로젝트`,titleSeries:(s:string)=>`${s} 시리즈`,titleArchive:(s:string)=>`${s} 글 목록`,
  listDescription:(label:string,n:number,titles:string)=>`${label} · 글 ${n}편: ${titles}`,
  indexDescription:(label:string,names:string)=>`zae. 블로그의 ${label}: ${names}`,
};
const en:typeof ko={
  siteTitle:'zae. — AI research notes by Seong Jae Park',
  siteDescription:'Technical blog of Seong Jae Park on medical imaging, ECG, generative models and AI agents, with experiments and design decisions.',
  skip:'Skip to content',themeLabel:'Toggle color theme',previewStrip:'For review · publicly visible',
  home:'Home',allPosts:'All posts',allPostsLead:'Research notes, technical decisions and experiments.',recent:'Recent posts',
  projects:'Projects',projectsLead:'Research and development notes by project.',project:'Project',series:'Series',tags:'Tags',categories:'Categories',
  viewAll:'View all →',all:'All',writingByProject:'Writing by project',otherPosts:'Other posts',repository:'Project repository ↗',
  profile:'Profile and contact',blogInfo:'Blog information',
  articles:n=>n===1?'1 article':`${n} articles`,minRead:n=>`${n} min read`,readingOrder:'reading order',
  onThisPage:'On this page',updated:'Updated',seriesNav:'Series navigation',part:(i,n)=>`Part ${i} of ${n}`,currentPost:'Current',previous:'← Previous',next:'Next →',
  search:'Search',searchOpen:'Search posts',searchClose:'Close search',searchLoading:'Preparing search.',searchPage:'Open the search page',searchFailed:'Search failed to load. Close this window and try again.',
  viewer:'Enlarged figure',viewerOriginal:'Open original ↗',viewerDrag:'Drag to move',viewerClose:'Close ×',viewerStage:'Drag or use arrow keys to move, pinch to zoom',zoomOut:'Zoom out',zoomIn:'Zoom in',zoomFit:'Fit to screen',
  titleTag:s=>`Posts tagged ${s}`,titleCategory:s=>`${s} category`,titleProject:s=>`${s} project`,titleSeries:s=>`${s} series`,titleArchive:s=>`Posts from ${s}`,
  listDescription:(label,n,titles)=>`${label} · ${n===1?'1 article':n+' articles'}: ${titles}`,
  indexDescription:(label,names)=>`${label} on the zae. blog: ${names}`,
};
const ui={ko,en};
export const t=(lang:Lang)=>ui[lang];
/** Locale of a page, taken from its URL. */
export function langOf(url:URL):Lang{
  const path=url.pathname.slice(import.meta.env.BASE_URL.replace(/\/$/,'').length+1);
  return LANGS.find(l=>l!==DEFAULT_LANG&&(path===l||path.startsWith(l+'/')))??DEFAULT_LANG;
}
