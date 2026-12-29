import {chromium} from 'playwright';
export async function measureLabels(labels){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const page=await browser.newPage();await page.setContent('<svg xmlns="http://www.w3.org/2000/svg" font-family="Arial, Noto Sans, sans-serif"></svg>');await page.evaluate(()=>document.fonts.ready);
 const result=await page.evaluate(items=>items.map(({label,size})=>{const svg=document.querySelector('svg'),t=document.createElementNS(svg.namespaceURI,'text');t.setAttribute('font-size',size);t.textContent=label;svg.append(t);const b=t.getBBox();const m={width:b.width,height:b.height,x:b.x,y:b.y};t.remove();return m;}),labels);
 const map=new Map(labels.map((v,i)=>[JSON.stringify([v.label,v.size]),result[i]]));return (label,size)=>{const m=map.get(JSON.stringify([label,size]));if(!m)throw Error('unmeasured label: '+label);return m;};
 }finally{await browser.close();}
}
