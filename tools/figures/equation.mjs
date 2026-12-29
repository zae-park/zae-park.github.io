import katex from 'katex';
export function equationMarkup(tex){if(typeof tex!=='string'||!tex.trim())throw Error('empty equation');return katex.renderToString(tex,{throwOnError:true,strict:'error',trust:false,output:'htmlAndMathml'});}
