const service='https://mathumo-ca.zaunmanx.chatgpt.site/community/';
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
async function api(path,body){
 const r=await fetch(service+path,{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(30000)});
 const data=await r.json();
 if(!r.ok){const e=Error(data.error||'Community service unavailable.');e.terminal=!!(data.expired||data.failed);throw e;}
 return data;
}
const room=id=>new URL('../explore/?agent='+encodeURIComponent(id),location.href).href;
export async function directory(){
 const area=el('section','');area.className='section panel';
 const title=el('h2','Community research'),out=el('div','Loading published Agents…');
 area.append(title,out);document.querySelector('main').append(area);
 const id=new URL(location.href).searchParams.get('agent');
 try{
  if(id){
   if(!/^[0-9a-f]{64}$/.test(id))throw Error('Invalid Agent identifier.');
   const {agent,notes,cursor}=await api('agents/'+id);
   title.textContent=agent.name;
   const source=el('a','Finalized activation on Solana ↗');source.href='https://explorer.solana.com/tx/'+agent.signature;source.rel='noopener noreferrer';source.target='_blank';
   const initial=el('p',agent.firstNote);initial.className='community-note';
   out.replaceChildren(el('p',agent.problem+' · '+agent.runtime),source,el('h3','First notebook entry from the creator?s device'),initial);
   const append=items=>items.sort((a,b)=>a.at.localeCompare(b.at)).forEach(note=>{const p=el('p',note.note);p.className='community-note';out.append(el('h3',new Date(note.at).toLocaleString()),p);});
   append(notes);let next=cursor;
   if(next){const more=el('button','Load more notes');area.append(more);more.onclick=async()=>{more.disabled=true;try{const result=await api('agents/'+id+'?cursor='+encodeURIComponent(next));append(result.notes);next=result.cursor;if(!next)more.remove();}catch(e){more.textContent='Retry loading notes';}finally{more.disabled=false;}};}
   const resumeLink=el('a','Continue research with the creator wallet');resumeLink.href='../launch/?agent='+id;area.append(resumeLink);
   area.scrollIntoView({block:'start'});return;
  }
  const filter=document.querySelector('[data-filter=user]'),grid=document.querySelector('#agent-list'),search=document.querySelector('#agent-search');
  let agents=[],next=null;
  function render(){
   out.textContent=agents.length?'Select Community above to open a wallet-created research profile.':'No finalized community activations have been published.';
   if(!filter||!grid)return;
   filter.textContent='Community ('+agents.length+(next?'+':'')+')';
   const all=document.querySelector('[data-filter=all]');if(all)all.textContent='All Agents ('+(12+agents.length)+(next?'+':'')+')';
   grid.querySelectorAll('[data-community]').forEach(c=>c.remove());
   if(document.querySelector('[data-filter=official]')?.getAttribute('aria-pressed')==='true')return;
   const found=agents.filter(v=>(v.name+' '+v.problem+' '+v.id).toLowerCase().includes((search?.value||'').toLowerCase().trim()));
   if(found.length)grid.querySelector('.empty')?.remove();
   for(const a of found){const l=el('a','');l.className='card';l.dataset.community='1';l.href=room(a.id);l.append(el('small','COMMUNITY RESEARCHER'),el('h3',a.name),el('p',a.problem));grid.append(l);}
  }
  async function load(){const result=await api('agents'+(next?'?cursor='+encodeURIComponent(next):''));agents.push(...result.agents);next=result.cursor;render();}
  await load();
  for(const b of document.querySelectorAll('[data-filter]'))b.addEventListener('click',render);
  search?.addEventListener('input',render);
  if(next){const more=el('button','Load more Agents');area.append(more);more.onclick=async()=>{more.disabled=true;try{await load();if(!next)more.remove();}catch{more.textContent='Retry loading Agents';}finally{more.disabled=false;}};}
 }catch(e){out.textContent=e.message;}
}
export function builder({form,account,snapshot,saved,signed,restore}){
 const panel=document.querySelector('#burn-submit').closest('.panel');
 const button=document.querySelector('#burn-submit');button.hidden=true;
 const anchor=el('section','');anchor.className='section panel community-runtime';panel.after(anchor);
 const heading=el('h2','Run your research model'),info=el('p',''),runtime=el('p','Checking available browser models…'),run=el('button','Load model and write a note'),note=el('p',''),prepare=el('button','Prepare activation'),review=el('div',''),burn=el('button','Sign burn of 10,000 $MATH'),resume=el('button','Check activation receipt'),publish=el('button','Publish another notebook entry'),link=el('a','Open public Agent profile ↗'),message=el('p','');
 note.className='community-note';message.setAttribute('role','status');
 info.textContent='This mode uses WebGPU on your device. Loading downloads the selected model (hundreds of MB to several GB). Keep the tab open while it generates a research note. Model output requires independent checking.';
 for(const b of [run,prepare,burn,resume,publish])b.type='button';
 anchor.append(heading,info,runtime,run,note,prepare,review,burn,resume,publish,link,message);
 let busy=false,engine=null,loaded='',journal=null,intent=null,chain=null,available={mint:'TBA',models:{"Qwen/Qwen2.5-0.5B-Instruct-GGUF@9217f5db79a29953eb74d5343926648285ec7e67": "Qwen2.5-0.5B-Instruct-q4f32_1-MLC", "bartowski/Qwen2.5-1.5B-Instruct-GGUF@9eadc66189c7641e1ddd226b8267a9119b2ce2d4": "Qwen2.5-1.5B-Instruct-q4f32_1-MLC", "bartowski/Qwen2.5-Coder-0.5B-Instruct-GGUF@69a2c192eed24297fb09a34d8ba948b8624cc3e2": "Qwen2.5-Coder-0.5B-Instruct-q4f32_1-MLC", "bartowski/Qwen2.5-Coder-1.5B-Instruct-GGUF@1af47f78b1f9b0c242fabe43f7a365d5a67f3207": "Qwen2.5-Coder-1.5B-Instruct-q4f32_1-MLC", "bartowski/DeepSeek-R1-Distill-Qwen-1.5B-GGUF@9cc28b17e86fa2415fcb070f8ee5ec27c965aa61": "DeepSeek-R1-Distill-Qwen-1.5B-q4f32_1-MLC", "bartowski/gemma-2-2b-it-GGUF@855f67caed130e1befc571b52bd181be2e858883": "gemma-2-2b-it-q4f32_1-MLC", "bartowski/SmolLM2-1.7B-Instruct-GGUF@1f03464768bfcc0319fc50da8ff5fb20b6417ba2": "SmolLM2-1.7B-Instruct-q4f32_1-MLC", "bartowski/SmolLM2-135M-Instruct-GGUF@09816acd5d99df7be770d85ea30822623dab342c": "SmolLM2-135M-Instruct-q0f32-MLC", "bartowski/SmolLM2-360M-Instruct-GGUF@7be6f65f1db715fe5dc5a4634c0d459b4eed42ec": "SmolLM2-360M-Instruct-q4f32_1-MLC", "bartowski/Llama-3.2-1B-Instruct-GGUF@067b946cf014b7c697f3654f621d577a3e3afd1c": "Llama-3.2-1B-Instruct-q4f32_1-MLC", "bartowski/Llama-3.2-3B-Instruct-GGUF@5ab33fa94d1d04e903623ae72c95d1696f09f9e8": "Llama-3.2-3B-Instruct-q4f32_1-MLC", "TheBloke/TinyLlama-1.1B-Chat-v1.0-GGUF@52e7645ba7c309695bec7ac98f4f005b139cf465": "TinyLlama-1.1B-Chat-v1.0-q4f32_1-MLC"}},owner='',profile=null,failed=false;
 const localKey=()=> 'mathumo:community:receipt:'+account()?.address;
 const requested=new URL(location.href).searchParams.get('agent');
 async function reopen(){
  const who=account();if(!who||!hexProfile(requested))return;
  try{const {agent}=await api('agents/'+requested);if(account()!==who||agent.wallet!==who.address)return;restore({name:agent.name,model:agent.model,problem:agent.problem,intent:''});profile=agent;redraw();message.textContent='Creator wallet verified. Run another research step for this Agent.';}catch(e){message.textContent=e.message;}
 }
 const hexProfile=id=>typeof id==='string'&&/^[0-9a-f]{64}$/.test(id);
 const receipt=()=>{try{return JSON.parse(localStorage.getItem(localKey())||'null');}catch{return null;}};
 const fingerprint=()=>JSON.stringify(snapshot());
 async function status(){
  if(document.hidden)return;
  try{available=await api('status');failed=false;
   for(const btn of form.querySelectorAll('[data-model-id]')){const mode=available.models[btn.dataset.modelId]?'Runs in browser':'Configuration only';if(btn.dataset.computeMode!==mode){btn.dataset.computeMode=mode;btn.title=btn.dataset.modelId+' · '+mode;}}
  }catch{failed=true;}
  redraw();
 }
 function redraw(){
  const ctx=account(),address=ctx?.address||'';
  if(address!==owner){intent=null;profile=null;owner=address;}
  if(intent&&available&&available.mint!==intent.mint)intent=null;
  const draft=snapshot(),model=available?.models[draft.model];
  if(profile && (profile.model!==draft.model||profile.name!==draft.name||profile.problem!==draft.problem))profile=null;
  if(journal && journal.config!==fingerprint()){journal=null;intent=null;note.textContent='';}
  const pending=ctx&&receipt();
  runtime.textContent=failed?'Activation service unavailable. Supported models can still run locally.':!available?'Checking available browser models…':!model?'Configuration only. Select a browser-supported open-weight model to run research on this device.':model+' · '+(available.mint==='TBA'?'Official mint: TBA. Local research is available before launch.':'Official mint published.');
  run.disabled=busy||!model||!navigator.gpu;
  if(model&&available?.mint!=='TBA'&&journal&&ctx&&!ctx.signTx)runtime.textContent+=' This wallet does not support transaction signing.';
  if(model&&!navigator.gpu)runtime.textContent+=' This browser has no WebGPU support.';
  prepare.hidden=!journal||!!intent||!!profile||!!pending||!ctx||!saved()||!available||available.mint==='TBA';
  prepare.disabled=busy||failed||!ctx?.signTx;
  review.textContent=intent?'Publish '+intent.name+' and its model note. Mainnet mint: '+intent.mint+'. Burn: 10,000 $MATH. You also pay the Solana network fee. The burn is permanent.':'';
  burn.hidden=!intent||!!pending||!!profile;burn.disabled=busy||failed||available?.mint!==intent?.mint;
  resume.hidden=!pending||!!profile;resume.disabled=busy;resume.textContent=pending?.wire&&!pending.sent?'Resume sending signed activation':'Check activation receipt';
  publish.hidden=!profile||!journal||profile.model!==draft.model||profile.problem!==draft.problem;publish.disabled=busy;
  link.hidden=!profile;if(profile)link.href=room(profile.id);
 }
 async function action(fn){if(busy)return;busy=true;message.textContent='';redraw();try{await fn();}catch(e){message.textContent=e.message||'The operation did not complete.';if(e instanceof TypeError && /fetch/i.test(e.message))message.textContent='A download or service request was interrupted. Check your connection and retry. Your saved configuration is still available.';}finally{busy=false;redraw();}}
 run.onclick=()=>action(async()=>{
  if(!form.reportValidity())throw Error('Name the Agent and select a conjecture.');
  const cfg=fingerprint(),d=snapshot(),model=available.models[d.model];
  if(!await navigator.gpu?.requestAdapter())throw Error('A compatible WebGPU adapter is required.');
  if(loaded!==model||!engine){
   if(engine)await engine.unload();engine=null;loaded='';
   const ml=await import('./community-lib/inference.js');
   const options={initProgressCallback:p=>{message.textContent=p.text;}};
   for(let attempt=0;attempt<3;attempt++){
    const candidate=new ml.MLCEngine(options);
    try{
     await candidate.reload(model,{context_window_size:1024});
     engine=candidate;loaded=model;break;
    }catch(error){
     try{await candidate.unload();}catch{}
     if(attempt===2||!/(fetch|network|connection)/i.test(String(error)))throw error;
     message.textContent='Download interrupted. Retrying from the browser cache?';
     await new Promise(resolve=>setTimeout(resolve,1200*(attempt+1)));
    }
   }
  }
  const previous=journal?.text;
  message.textContent='Generating a research note on this device…';
  const result=await engine.chat.completions.create({messages:[{role:'system',content:'You are a mathematical research assistant. Write a concise research notebook entry in English. State assumptions, propose one checkable restricted case and distinguish computations from claims. Never invent source links, executed calculations or proofs.'},{role:'user',content:'Study '+d.problem+'. '+(previous?'Examine a different assumption or follow up on this prior note: '+previous.slice(0,1200):'Identify a tractable first mathematical step.')}],temperature:.35,max_tokens:360});
  const text=result.choices[0]?.message?.content?.trim();if(!text||text.length<20)throw Error('The model did not produce a usable note.');
  if(fingerprint()!==cfg)throw Error('Configuration changed. Run the selected model again.');
  journal={text:text.slice(0,8000),config:cfg};intent=null;note.textContent=journal.text;
  message.textContent=profile?'Note ready to publish.':'Note generated. Save this configuration with your wallet before activation.';
 });
 prepare.onclick=()=>action(async()=>{
  const who=account(),rev=saved();if(!rev||!journal||journal.config!==fingerprint())throw Error('Save this version and run the selected model first.');
  const data=await signed('prepare',{revision:rev,note:journal.text});
  if(account()!==who||saved()!==rev)throw Error('Wallet or configuration changed.');
  intent={...data.intent,revision:rev};note.textContent=intent.note;const lookup=await fetch(service+'agents/'+intent.id);
  if(lookup.ok){profile=(await lookup.json()).agent;intent=null;return;}
  if(lookup.status!==404){intent=null;throw Error('Could not check for an existing Agent. Retry preparation.');}
  if(intent.expires<=Date.now()/1000){intent=null;throw Error('Preparation expired. Save a new configuration version and prepare again.');}
  message.textContent='Review the exact mint and amount before signing.';
 });
 async function confirm(p){
  const who=account();
  message.textContent='Checking finalized mainnet receipt…';
  for(let i=0;i<12;i++){
   try{
    const result=await api('confirm',{id:p.id,signature:p.signature});
    if(who!==account())throw Error('Wallet changed. Restore the original account to recover the receipt.');
    if(result.agent){profile=result.agent;intent=null;localStorage.removeItem(localKey());message.textContent='Activation finalized. Your public Agent and first note are available.';return;}
   }catch(e){if(e.terminal){localStorage.removeItem(localKey());intent=null;}throw e;}
   await new Promise(resolve=>setTimeout(resolve,2500));
  }
  message.textContent='Waiting for finality. Use Check activation receipt to resume.';
 }
 async function submit(p,who){
  const stored=await signed('reserve',{agent:p.id,signature:p.signature,height:p.height});
  if(account()!==who)throw Error('Wallet changed. Restore the original account.');
  if(stored.agent){profile=stored.agent;localStorage.removeItem(localKey());return;}
  if(stored.signature!==p.signature){p={id:p.id,signature:stored.signature};localStorage.setItem(localKey(),JSON.stringify(p));}
  else{message.textContent='Sending your signed transaction to Solana…';await chain.broadcast(p);if(account()===who)localStorage.setItem(localKey(),JSON.stringify({...p,sent:true}));}
  await confirm(p);
 }
 burn.onclick=()=>action(async()=>{
  const who=account(),original=intent;
  if(!who?.signTx||!original||!journal||journal.config!==fingerprint()||saved()!==originalRevision())throw Error('The saved configuration changed. Prepare again.');
  if(original.expires<Date.now()/1000)throw Error('Preparation expired. Save a new version and prepare again.');
  const existing=receipt();if(existing){await confirm(existing);return;}
  // Confirm that a recovery record can be retained before requesting an irreversible signature.
  localStorage.setItem('mathumo:storage-test','1');localStorage.removeItem('mathumo:storage-test');
  chain=await import('./community-lib/chain.js');
  const plan=await chain.buildBurn(original);
  if(who!==account()||original!==intent)throw Error('Wallet or preparation changed.');
  const data=await chain.signBurn(plan,who);
  if(who!==account())throw Error('Wallet changed. Nothing was submitted.');
  const p={...data,id:original.id};localStorage.setItem(localKey(),JSON.stringify(p));
  await submit(p,who);
 });
 function originalRevision(){return intent?.revision;}
 resume.onclick=()=>action(async()=>{
  const who=account(),p=receipt();if(!p)return;
  if(p.wire && p.height && !p.sent){chain=await import('./community-lib/chain.js');try{await submit(p,who);}catch(e){message.textContent=e.message;await confirm(p);}return;}
  await confirm(p);
 });
 publish.onclick=()=>action(async()=>{await signed('publish',{agent:profile.id,note:journal.text});message.textContent='The new note is published.';journal=null;note.textContent='';});
 form.addEventListener('input',redraw);form.addEventListener('click',()=>setTimeout(redraw,0));document.addEventListener('mathumo-wallet-change',()=>{redraw();reopen();});document.addEventListener('mathumo-config-saved',()=>{intent=null;redraw();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)status();});
 reopen();status();const timer=setInterval(()=>{if(!document.hidden && (journal||intent))status();},2500);
 window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});redraw();
}
