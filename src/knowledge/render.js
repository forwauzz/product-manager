import MarkdownIt from 'markdown-it';
import DOMPurify from 'dompurify';
const md=new MarkdownIt({html:false,linkify:false,breaks:false});
const escape=s=>md.utils.escapeHtml(s);
md.renderer.rules.fence=(tokens,i)=>tokens[i].info.trim()==='mermaid'?'<div class="diagram" data-diagram="'+escape(tokens[i].content)+'"><pre>'+escape(tokens[i].content)+'</pre></div>':'<pre><code>'+escape(tokens[i].content)+'</code></pre>';
md.renderer.rules.image=(tokens,i)=>{
  const t=tokens[i],src=t.attrGet('src')||'';
  return /^\/api\/kb\/assets\/[a-zA-Z0-9_-]+$/.test(src)?'<figure><img loading="lazy" src="'+escape(src)+'" alt="'+escape(t.content)+'"><figcaption>'+escape(t.content)+'</figcaption></figure>':'<span class="missing-image">Image needs upload: '+escape(t.content||src)+'</span>';
};
export function markdown(text){return DOMPurify.sanitize(md.render(text||''),{ADD_ATTR:['data-diagram'],FORBID_TAGS:['style','iframe','object','form'],FORBID_ATTR:['style']});}
let mermaid;
export async function diagrams(root) {
  const nodes=[...root.querySelectorAll('.diagram')].filter(n=>n.querySelector('pre'));if(!nodes.length)return;
  mermaid ||= (await import('mermaid')).default;
  mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'neutral',htmlLabels:false,flowchart:{htmlLabels:false},maxTextSize:30000,suppressErrorRendering:true});
  for(const node of nodes)try{
    const source=node.querySelector("pre").textContent;
    if(source.length>30000||/\b(click|href)\b|%%\{/i.test(source))throw new Error('Use a static diagram without links or directives.');
    const {svg}=await mermaid.render('diagram-'+crypto.randomUUID(),source);if(node.isConnected)node.innerHTML=DOMPurify.sanitize(svg,{USE_PROFILES:{svg:true,svgFilters:true},FORBID_TAGS:['foreignObject','a']});
  }catch{node.insertAdjacentHTML('afterbegin','<p class="muted">Diagram could not render. Its source is shown below.</p>');}
}
export function safeHref(value){try{const u=new URL(value,location.origin);return ['https:','http:'].includes(u.protocol)?u.href:'#';}catch{return '#';}}
