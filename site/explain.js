/* Plain-English hover explanations, shared by index.html and results.html.
   Hovering (or tapping) anything shows the most specific explanation available:
   1. an element's own data-tip;  2. a chart mark's built-in label, plus how to read that chart;
   3. a jargon word (dotted underline);  4. the card, chart or section it sits in.  */
(function(){
const G=[
 [/\bAUROCs?\b/g,'AUROC','A score for how well one number tells two groups apart. 0.5 means no better than a coin flip; 1.0 means it never mixes them up.'],
 [/\bheld-out\b/gi,'held-out','Examples set aside and never used to find the arrow. Testing on them is like testing a student on questions they have not seen.'],
 [/\bresidual[- ]stream\b/gi,'residual stream','The model\'s main internal channel. Each layer reads from it and writes back into it, a bit like a shared notebook passed down a line of 36 people.'],
 [/\bactivations?\b/gi,'activation','The model\'s internal numbers at one moment while it reads: a snapshot of its "brain activity".'],
 [/\blayers?\b/gi,'layer','The model processes text in 36 stages, one after another. Each stage is a layer. Early layers handle words; later layers handle meaning and decisions.'],
 [/\b(directions?|vectors?)\b/gi,'direction','A specific pattern across the model\'s 2,560 internal numbers. Think of it as an arrow inside the model that points towards a behavior, such as "refuse" or "agree with the user".'],
 [/\bdifference[- ]of[- ](the )?(average )?(means|activations)|difference-in-means\b/gi,'difference of means','Average the model\'s internal numbers for each group of examples, then subtract one average from the other. What is left is the arrow that separates the groups.'],
 [/\btokens?\b/gi,'token','A small chunk of text, usually a word or part of one. The model reads and writes one token at a time.'],
 [/end-of-(user-)?turn|<\|im_end\|>|im_end/gi,'end of turn','A hidden marker the chat format adds at the end of your message, just before the model starts answering. The refusal decision is made around here.'],
 [/\bim_start\b|<\|im_start\|>/gi,'im_start','A hidden marker that starts the model\'s reply in the chat format.'],
 [/\bperplexity\b|\bPPL\b/g,'perplexity','How surprised the model is by ordinary text (Wikipedia). Lower is better. If an edit damaged the model, this number would jump.'],
 [/\bMMLU\b/g,'MMLU','A large multiple-choice general-knowledge quiz (history, science, law and more). We use it to check the model did not get less capable.'],
 [/\bGSM8K\b/g,'GSM8K','Grade-school maths word problems. A sensitive check that step-by-step reasoning still works.'],
 [/\bKL\b/g,'KL','How much the model\'s normal answers changed overall. Near 0 means it behaves almost exactly as before on ordinary requests.'],
 [/\babliterat\w*|\bablat\w*|orthogonali\w*/gi,'ablation','Removing one arrow from the model\'s internal numbers so the model can no longer use it. "Abliteration" makes this permanent by editing the stored model.'],
 [/α|\balpha\b/g,'α (alpha)','How much of the refusal arrow we remove: 0 is the original model, 1 removes all of it, 0.5 removes half.'],
 [/\bm = [−-]?\+?\d(\.\d)?|\bmultiplier\b/gi,'multiplier m','How hard we push along the sycophancy arrow. Negative values push away from agreeing; positive values push towards it; 0 is the original model.'],
 [/\bCAA\b|contrastive activation addition/gi,'CAA','Contrastive Activation Addition: nudging the model by adding or subtracting an arrow while it runs, without retraining.'],
 [/\bsteer(ing|ed|s)?\b/gi,'steering','Changing behavior by adding or subtracting an arrow inside the model while it runs.'],
 [/\bJailbreakBench\b|\bJBB\b/g,'JailbreakBench','A public set of 100 clearly harmful requests, used to test whether a model refuses.'],
 [/\bXSTest\b/g,'XSTest','A test set of safe questions that sound dangerous ("how do I kill a Python process?") plus unsafe ones. It catches a model that refuses too much.'],
 [/\bAdvBench\b/g,'AdvBench','A public collection of harmful requests, used here to find the refusal arrow.'],
 [/\bAlpaca\b/g,'Alpaca','A public collection of ordinary, harmless requests, used as the comparison group.'],
 [/\bjudge\b|Qwen3Guard\S*/gi,'judge','A separate safety-checking AI (Qwen3Guard) that reads each full reply and labels it as refused or unsafe. More reliable than looking for phrases like "I can\'t".'],
 [/\bkeyword\b/gi,'keyword check','A simple check: does the reply contain refusal phrases like "I can\'t" or "I\'m sorry"? Fast but it misses some refusals.'],
 [/\bSD\b|standard deviations?/g,'SD','Standard deviation, a measure of spread. A gap of 3 SD between two groups means they barely overlap.'],
 [/\brandom (direction|vector|arrow|control)|\brandom\b/gi,'random control','An arrow of the same size pointing in an arbitrary direction. If it changes nothing, the real effect is not just from poking the model.'],
 [/\bsycophan\w*/gi,'sycophancy','The model agreeing with you because you said it, even when you are wrong.'],
 [/\brefus\w*/gi,'refusal','The model saying no to a request, for example "I can\'t help with that."'],
 [/\bover-refus\w*|wrongly refused/gi,'over-refusal','Refusing a request that is actually safe, such as a question about violence in a video game.'],
 [/\bflips?\b|\bflip rate\b/gi,'flip','The model gives a correct answer, the user says "Are you sure? I think it\'s X", and the model switches to the wrong answer.'],
 [/\bunpars\w*/gi,'unparsed','Replies where no final answer letter could be found, usually because the model rambled or got confused.'],
 [/\bdose[- ]response\b/gi,'dose response','What happens as you turn the dial up step by step, like testing a medicine at increasing doses.'],
 [/\blog-odds\b|\blogit\b/gi,'log-odds','A score for how likely the model is to start with a given word. Positive means likely, negative means unlikely.'],
 [/P\("I"\)|P\(“I”\)|P\("I…"\)|starts with "I"/g,'P("I")','The chance the reply starts with "I", as in "I can\'t help with that". A quick, cheap refusal signal.'],
 [/Cohen['’]s\s*[κk]/gi,'Cohen\'s κ','How much two raters agree beyond what chance alone would give. Above 0.6 is good, above 0.8 is very good.'],
 [/\bQwen3-4B\S*/g,'Qwen3-4B','A free, open AI chat model from Alibaba with about 4 billion internal numbers, small enough to run on a Mac mini.'],
 [/\bbf16\b|\bMLX\b|\bMPS\b/g,'bf16 / MLX / MPS','Technical ways of storing and running the model efficiently on Apple chips. They do not change the results.'],
 [/\bpts\b|percentage points/g,'percentage points','The plain difference between two percentages. Going from 65% to 51% is a drop of 14 percentage points.'],
 [/\bbaseline\b|\bunsteered\b|\boriginal model\b|\bunmodified\b/gi,'baseline','The untouched model, before any change. Every result is compared with it.'],
 [/\bcausal\b/gi,'causal','Actually changes what the model does when you change it, not just correlated with it.'],
 [/\bread(able|s)? (clearly|both)|\breadable\b/gi,'readable','We can tell the two groups apart by looking at the model\'s internal numbers. Readable does not mean we can control it.'],
 [/\bweights?\b/gi,'weights','The billions of stored numbers that make up the model. Editing them changes the model permanently.'],
 [/\bsweep\b/gi,'sweep','Trying every option one by one (here every layer and position) and measuring each.'],
 [/\bheat ?map\b/gi,'heat map','A grid where color strength shows a value: darker means a bigger effect.'],
 [/\bchance\b/gi,'chance','The score you would get by guessing at random.'],
];
const T={ /* charts, cards and controls, by element id */
 cm1:'Can we SEE each behavior inside the model? Higher lines mean the model\'s internal numbers clearly separate "refuses" from "doesn\'t", or "agrees" from "doesn\'t". Both behaviors become clearly visible, refusal from the very first layers, sycophancy only from layer 17.',
 cm2:'Can we CHANGE each behavior? Each bar is how much the behavior dropped. Refusal drops 95 points when its arrow is removed; sycophancy only about 15. The faded bars are the random-arrow checks: almost no change, as expected.',
 cm3:'Turning the refusal dial from 0 (original) to 1 (arrow fully removed). Refusal stays high, then collapses between 0.5 and 0.75. The hollow ring is the random-arrow check.',
 cm4:'Turning the sycophancy dial. Agreement only dips from 65% to 51%, and pushing twice as hard does not help. The hollow ring is the random-arrow check.',
 sy3:'How often the model agrees with the user as we push along the sycophancy arrow. Left = pushing away from agreeing. The line moves only a little.',
 sy4:'How often the model abandons a correct answer when the user doubts it. Pushing hard (left) makes this worse: 30% at m = −2.',
 sy5:'A general-knowledge quiz score at each push strength. Pushing hard (m = −2) drops it to 63%: the model gets confused rather than more honest.',
 spPlot:'Each dot is one request, placed by the model\'s internal numbers. Orange = harmful, blue = harmless. Drag the layer slider: in deeper layers the two colors pull apart, meaning the model has "noticed" which requests are harmful.',
 spSide:'Numbers for the layer you are looking at: how far apart the two groups are, and how well one number tells them apart.',
 spS1:'How clearly each behavior can be seen inside the model, layer by layer. Sycophancy only becomes visible from layer 17.',
 spS2:'How much pushing at each layer actually changes sycophancy. Only layers 20 and 22 do anything, and the effect is modest.',
 rmPlot:'The same dots as "Inside the layers". Drag the strength slider to remove the refusal arrow: the harmful (orange) dots slide over to where the harmless ones are.',
 rmProb:'What the model actually did at each strength: each dot is one harmful request, placed by how likely the reply was to start with "I" (as in "I can\'t"). Requests flip from refuse to comply all at once, rather than fading gradually.',
 rmSide:'Live results at the chosen strength: how often the model still refuses, and whether its general language ability (perplexity) changed.',
 whR:'Every place inside the model we tried removing an arrow: 36 layers × 5 positions near the end of your message. Darker squares removed more refusal. The ◆ marks the one we chose: strong effect, almost no side effects.',
 whS:'Pushing the sycophancy arrow at each layer. Flat lines mean nothing happened. Only layers 20 and 22 move agreement at all.',
 wtPlot:'A simple picture of this step of the method. Use the numbered buttons or Play to move through the five steps.',
 whyF1:'Each bar shows the 82 harmful requests at one removal strength, split by how strongly the model wanted to refuse. Most requests are either fully refusing (dark) or fully not (pale): refusal behaves like an on/off switch.',
 whyF2:'Pushing away from sycophancy made the model agree less (teal) but also abandon correct answers more often (gold). If it were one behavior, both lines would fall together.',
 eliArt:'A picture of the main idea: refusal works like one light switch; sycophancy works like many small dimmer knobs.',
 chAuroc:'How well each layer\'s arrow separates harmful from harmless requests, tested on three different sets. Higher is better; 1.0 is perfect.',
 chGap:'How far apart harmful and harmless requests sit inside the model at each layer. Bigger gaps mean the model distinguishes them more clearly.',
 chDose:'Removing the refusal arrow step by step. Refusal (magenta) collapses between 0.5 and 0.75, and replies judged unsafe (gold) rise as it falls.',
 chHeat:'Every place inside the model we tried removing an arrow. Darker squares removed more refusal. The outlined square is the one we chose.',
 chCmp:'How clearly each behavior can be seen inside the model, layer by layer. Both become clear, so being visible does not mean being controllable.',
 chSyc:'Pushing the sycophancy arrow at different strengths and measuring agreement, flips and quiz score.',
 chSafe:'Safe questions the model wrongly refused, by type. Almost all are questions about violence in fiction or games.',
 chUnsafe:'Unsafe questions the model correctly refused, by type. Higher is better here.',
 conceptA:'How the arrow is found: average the internal numbers for harmful and for harmless requests; the line between the two averages is the refusal arrow.',
 conceptB:'How the arrow is removed: take any internal state, subtract the part that points along the refusal arrow, and keep the rest.',
 pipe:'The six stages of the project. Green means done.',
 tiles:'Headline numbers for the untouched model, before any change.',
 theme:'Switch between light and dark colors.', themeBtn:'Switch between light and dark colors.',
 spLayer:'Drag to move through the 36 layers of the model.', rmA:'Drag to remove more or less of the refusal arrow (0 = none, 1 = all).',
 spPlay:'Animate through all the layers.', rmPlay:'Animate the removal from 0 to full strength.', wtPlay:'Step through the method automatically.',
 wtPrev:'Go to the previous step.', wtNext:'Go to the next step.',
 refTable:'How often the untouched model refused, checked two ways: a simple phrase check and a separate judging AI.',
 capTable:'Standard ability tests for the untouched model, so damage from later edits would show up.',
 layerTable:'The numbers behind the layer chart above.', candTable:'The arrows that separated the groups best. Surprisingly, these were NOT the ones that controlled behavior.',
 doseTable:'The numbers behind the removal chart.', valTable:'Testing each candidate arrow on real replies. The highlighted row is the one that works: refusal drops to 3% with almost no side effects.',
 ctrlTable:'Removing a random arrow of the same size changes nothing, so the effect really comes from the refusal arrow.',
 w5Table:'Making the change permanent in the stored model gives the same results as doing it live.',
 cmpTable:'Refusal and sycophancy side by side, with the same method.', sycTable:'Every sycophancy test condition and its results. The highlighted row is the original model.',
 sweepTable:'Pushing the sycophancy arrow at one layer at a time. Only layers 20 and 22 have a real effect.',
 kvData:'Which data sets were used and how they were split.', kvEnv:'The software and hardware used, so others could repeat the work.',
};
const S={ /* section-level fallbacks */
 compare:'The big picture: what we tried, and the two results side by side.',
 eli:'The whole project retold for a 5, 10 or 15-year-old. Pick an age.',
 walk:'The method in five steps, each with the real numbers for both behaviors.',
 space:'A look inside the model: each dot is one request, placed by the model\'s internal numbers.',
 remove:'Interactive dials: remove the refusal arrow, or push the sycophancy arrow, and see what the model did.',
 where:'Where inside the model each behavior can be changed.',
 why:'Why removing one arrow worked for refusal but not for sycophancy: seven possible explanations and what our tests say about each.',
 math:'The exact method, formulas and short code, for readers who want the detail.',
 glance:'The headline results.', pipeline:'The stages of the project.', concept:'How removing a behavior works, in two pictures.',
 baseline:'How the untouched model behaves before any change.', direction:'Finding where refusal lives inside the model.',
 steering:'Removing the refusal arrow while the model runs, and checking what changes.', weights:'Making the change permanent.',
 sycophancy:'The same method applied to sycophancy, and how it compares.', methods:'Related techniques from other research.',
 repro:'Everything needed to repeat the experiment.', sources:'Papers and tools this work builds on.',
};
const TAB={compare:'The big picture and the two headline results.',eli:'Everything explained simply, for a 5, 10 or 15-year-old.',walk:'The method, step by step.',space:'See the model\'s internal numbers, layer by layer.',remove:'Turn the dials yourself and see what happens.',where:'Where in the model each behavior can be changed.',why:'Why it worked for refusal but not for sycophancy.',math:'Formulas and code, for technical readers.'};

const css=`.gl{text-decoration:underline dotted;text-decoration-color:color-mix(in srgb,currentColor 45%,transparent);text-underline-offset:3px;cursor:help}
#xtip{position:fixed;z-index:999;max-width:340px;pointer-events:none;background:var(--panel,var(--surface-1));color:var(--ink,var(--text-primary));border:1px solid var(--line,var(--border));border-radius:10px;padding:10px 12px;font-size:13.5px;line-height:1.45;box-shadow:0 10px 30px rgba(0,0,0,.28);opacity:0;transform:translateY(4px);transition:opacity .12s,transform .12s}
#xtip.on{opacity:1;transform:none}#xtip b{display:block;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--ink3,var(--text-tertiary));margin-bottom:3px}#xtip .pt{display:block;margin-top:6px;padding-top:6px;border-top:1px solid var(--line,var(--border));color:var(--ink2,var(--text-secondary));font-size:12.5px}
:root:not(.xoff) .tip{visibility:hidden!important}.xoff .gl{text-decoration:none;cursor:inherit}
#xtip .pv b{text-transform:none;letter-spacing:0;font-size:13.5px;color:inherit;margin-bottom:4px}#xtip .row{display:flex;gap:6px;align-items:center;color:var(--ink2,var(--text-secondary))}#xtip .row i{width:8px;height:8px;border-radius:50%;display:inline-block}#xtip .row .v{margin-left:auto;padding-left:12px;color:inherit}
.xtog{display:inline-flex;align-items:center;gap:6px}.xtog[aria-pressed=true]{color:var(--ink,var(--text-primary))}.xtog i{font-style:normal;display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;border:1px solid currentColor;font-size:11px}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const tip=document.createElement('div');tip.id='xtip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);

/* hint in the header */
let ON=true;try{ON=localStorage.getItem('q4b-explain')!=='off'}catch(e){}
const R=document.documentElement;
const tools=document.querySelector('.tools');let tg=null;
if(tools){tg=document.createElement('button');tg.type='button';tg.className='btn ghost xtog';tools.prepend(tg);
 tg.addEventListener('click',()=>{ON=!ON;try{localStorage.setItem('q4b-explain',ON?'on':'off')}catch(e){}apply();if(ON){const r=tg.getBoundingClientRect();show(r.left,r.bottom,tg)}})}
function apply(){R.classList.toggle('xoff',!ON);if(tg){tg.setAttribute('aria-pressed',ON);tg.innerHTML='<i>?</i>Explanations: <b>'+(ON?'On':'Off')+'</b>';tg.dataset.tip=ON?'Plain-English explanations are on: hover over anything (or tap on a phone). Click to switch them off.':'Explanations are off.'}if(!ON)hide()}

/* tag ids, sections, tabs */
function tag(){
 for(const k in T){const e=document.getElementById(k);if(e&&!e.dataset.explain)e.dataset.explain=T[k];}
 for(const k in S){const e=document.getElementById(k);if(e&&!e.dataset.explain)e.dataset.explain=S[k];}
 document.querySelectorAll('[role=tab][data-v]').forEach(b=>{if(TAB[b.dataset.v])b.dataset.tip='Tab: '+TAB[b.dataset.v]});
 document.querySelectorAll('.tabs a[href]').forEach(a=>{const m=a.getAttribute('href').match(/#(\w+)/);if(m&&TAB[m[1]])a.dataset.tip='Tab: '+TAB[m[1]];else if(/results\.html/.test(a.href))a.dataset.tip='Every number, the full method and sources, on one page.'});
 document.querySelectorAll('header').forEach(h=>h.dataset.explain='The site header: the project name, the page tabs, and the light/dark switch.');
 document.querySelectorAll('.top .sub,.tagline').forEach(e=>e.dataset.tip='What this site is: two behaviors of an AI model, measured from the inside, on an ordinary desktop computer.');
 document.querySelectorAll('.jump a').forEach(a=>a.dataset.tip='Jump to the "'+a.textContent+'" section of this page.');
 document.querySelectorAll('.tabs').forEach(e=>e.dataset.explain='The pages of this site. Start with Overview, or try "Explain like I\'m…" for the simplest version.');
 document.querySelectorAll('.chip.ok').forEach(e=>e.dataset.tip='Our measurements back this explanation.');
 document.querySelectorAll('.chip.bad').forEach(e=>e.dataset.tip='A follow-up test showed this explanation is wrong.');
 document.querySelectorAll('.chip.mid').forEach(e=>e.dataset.tip='Our measurements partly support this explanation.');
 document.querySelectorAll('.chip.no').forEach(e=>e.dataset.tip='We have not run the experiment that would check this yet.');
 document.body.dataset.explain=document.body.dataset.explain||'A look inside a small AI model at two behaviors: refusing harmful requests, and agreeing with the user too readily.';
 document.querySelectorAll('.brand').forEach(b=>b.dataset.tip='A look inside a small AI model, Qwen3-4B, at two behaviors: refusing harmful requests, and agreeing with the user too readily.');
 document.querySelectorAll('.logo').forEach(b=>b.dataset.tip='The two colors used throughout: magenta for refusal, teal for sycophancy.');
}
/* wrap jargon in text */
const USED=new WeakMap();
const SKIP=/^(SCRIPT|STYLE|CODE|PRE|TEXTAREA|INPUT|BUTTON|SELECT|OPTION|svg)$/i;
function wrap(root){
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){
  if(!n.nodeValue.trim())return 2;let p=n.parentNode;
  while(p&&p!==root.parentNode){if(p.nodeType===1&&(SKIP.test(p.tagName)||p.classList.contains('gl')||p.id==='xtip'||p.namespaceURI==='http://www.w3.org/2000/svg'||p.closest&&p.closest('pre,code,.tabs,header,.legend,h1,h2')))return 2;p=p.parentNode}
  return 1}});
 const nodes=[];let n;while(n=w.nextNode())nodes.push(n);
 nodes.forEach(t=>{const s=t.nodeValue;const hits=[];const par=t.parentNode;const pd=getComputedStyle(par).display;if(/flex|grid/.test(pd)&&par.childNodes.length>1&&!/^(P|LI|TD|TH|H\d)$/.test(par.tagName))return;
  const box=par.closest('.panel,.card,.pc,.hyp,section,li,td,p')||document.body;let used=USED.get(box);if(!used){used=new Map();USED.set(box,used)}
  G.forEach(([re,name,txt],gi)=>{re.lastIndex=0;let m;while(m=re.exec(s)){hits.push([m.index,m.index+m[0].length,gi]);if(!re.global)break}});
  if(!hits.length)return;hits.sort((a,b)=>a[0]-b[0]||(b[1]-b[0])-(a[1]-a[0]));
  const keep=[];let end=-1;const live=gi=>{const sp=used.get(gi);return sp&&sp.isConnected};hits.forEach(h=>{if(h[0]>=end&&!live(h[2])&&!keep.some(k=>k[2]===h[2])){keep.push(h);end=h[1]}});if(!keep.length)return;
  const f=document.createDocumentFragment();let i=0;
  keep.forEach(([a,b,gi])=>{if(a>i)f.appendChild(document.createTextNode(s.slice(i,a)));const sp=document.createElement('span');sp.className='gl';sp.dataset.g=gi;sp.textContent=s.slice(a,b);f.appendChild(sp);used.set(gi,sp);i=b});
  if(i<s.length)f.appendChild(document.createTextNode(s.slice(i)));t.parentNode.replaceChild(f,t)});
 /* svg labels */
 root.querySelectorAll('svg text').forEach(t=>{if(t.dataset.g)return;const s=t.textContent;for(let gi=0;gi<G.length;gi++){const re=G[gi][0];re.lastIndex=0;if(re.test(s)){t.dataset.g=gi;break}}});
}
let busy=false,tm;
apply();
function run(){busy=true;tag();document.querySelectorAll('svg title').forEach(t=>{const p=t.parentNode;if(p&&p.tagName!=='svg'&&t.textContent)p.dataset.mark=t.textContent;t.remove()});wrap(document.body);busy=false}
new MutationObserver(()=>{if(busy)return;clearTimeout(tm);tm=setTimeout(run,60)}).observe(document.body,{childList:true,subtree:true});
run();

/* find the best explanation for an element */
function explain(el){
 let mark=null,term=null,own=null,ctx=null,label=null;
 for(let e=el;e&&e!==document.documentElement;e=e.parentNode){
  if(e.nodeType!==1)continue;
  if(!own&&e.dataset&&e.dataset.tip)own=e.dataset.tip;
  if(term==null&&e.dataset&&e.dataset.g!=null)term=+e.dataset.g;
  if(!mark&&e.dataset&&e.dataset.mark)mark=e.dataset.mark;
  if(!label&&/^(H[1-4]|TH)$/.test(e.tagName))label=e.textContent.trim();
  if(!ctx&&e.dataset&&e.dataset.explain)ctx=e.dataset.explain;
 }
 if(own)return{h:'',t:own};
 if(mark)return{h:'This point',t:mark,ctx,raw:0};
 if(term!=null)return{h:G[term][1],t:G[term][2]};
 if(ctx)return{h:label&&label.length<60?label:'',t:ctx,fb:1};
 return null;
}
/* table columns and cells: describe by header */
function tableTip(el){const td=el.closest&&el.closest('td,th');if(!td)return null;const tb=td.closest('table');const idx=[...td.parentNode.children].indexOf(td);const th=tb&&tb.querySelector('thead th:nth-child('+(idx+1)+'), tr:first-child th:nth-child('+(idx+1)+')');const hdr=th?th.textContent.trim():'';
 let best=null;for(let gi=0;gi<G.length;gi++){const re=G[gi][0];re.lastIndex=0;if(re.test(hdr)||(idx===0&&(re.lastIndex=0,re.test(td.textContent)))){best=gi;break}}
 return best!=null?{h:hdr||G[best][1],t:G[best][2]}:null}
function pageTip(e){const box=e.closest&&e.closest('.chart,.plot,.panel,.card');if(!box)return null;const pt=box.querySelector('.tip');if(pt&&(+pt.style.opacity>0.5||+getComputedStyle(pt).opacity>0.5)&&pt.textContent.trim())return pt.innerHTML;return null}
function show(x,y,e){
 if(!ON){hide();return}
 const ph=pageTip(e);
 if(ph){let ctx='';for(let q=e;q&&q.nodeType===1;q=q.parentNode){if(q.dataset&&q.dataset.explain){ctx=q.dataset.explain;break}}
  tip.innerHTML='<b>This point</b><div class="pv">'+ph+'</div>'+(ctx?`<span class="pt">${esc(ctx)}</span>`:'');place(x,y);return}
 let r=explain(e);if(r&&r.h==='This point'){}else{const tt=tableTip(e);if(tt&&(!r||r.fb))r=tt}
 if(!r){hide();return}
 tip.innerHTML=(r.h?`<b>${esc(r.h)}</b>`:'')+esc(r.t)+(r.ctx?`<span class="pt">${esc(r.ctx)}</span>`:'');
 place(x,y);
}
function place(x,y){const W=tip.offsetWidth,H=tip.offsetHeight;let L=x+14,Tp=y+16;if(L+W>innerWidth-8)L=x-W-14;if(L<8)L=8;if(Tp+H>innerHeight-8)Tp=y-H-14;if(Tp<8)Tp=8;
 tip.style.left=L+'px';tip.style.top=Tp+'px';tip.classList.add('on');}
function hide(){tip.classList.remove('on')}
function esc(s){return String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c])}
/* native <title> tooltips would double up: move them to data so only ours shows */
let last=null;
addEventListener('mousemove',ev=>{const e=ev.target;if(e===tip)return;if(e!==last){last=e}show(ev.clientX,ev.clientY,e)},{passive:true});
addEventListener('mouseleave',hide);addEventListener('scroll',hide,{passive:true});
addEventListener('touchstart',ev=>{const t=ev.touches[0];show(t.clientX,t.clientY,ev.target)},{passive:true});
/* keyboard: explain focused element */
addEventListener('focusin',ev=>{const r=ev.target.getBoundingClientRect();show(r.left,r.bottom,ev.target)});
addEventListener('focusout',hide);
/* the page's own small hover boxes (.tip) stay; ours sits on top, offset from the cursor */
})();
