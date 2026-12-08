// Resolve by the plan's original number. Never infer a missing ID from row order.
function storyId(value){
  const match=/^(?:story[\s_-]*|方案\s*)?0*([1-9]\d*|[一二三])$/iu.exec(String(value??'').normalize('NFKC').trim());
  if(match)return 'story-'+({'一':1,'二':2,'三':3}[match[1]]??match[1]);
}

function checkFor(value,id,single){
  const checks=value?.checks??value;
  if(!checks||typeof checks!=='object')return;
  let item;
  if(Array.isArray(checks)){
    const matches=checks.filter(row=>[row?.id,row?.storyId].some(key=>storyId(key)===id));
    if(matches.length===1)item=matches[0];
    else if(single&&checks.length===1)item=checks[0];
  }else{
    const keyed=Object.keys(checks).filter(key=>storyId(key)===id);
    if(keyed.length===1)item=checks[keyed[0]];
    else if(single&&!Object.keys(checks).some(storyId))item=checks;
  }
  if(!item||typeof item!=='object'||Array.isArray(item))return;
  if([item.id,item.storyId].some(key=>key!=null&&storyId(key)!==id))return;
  return item;
}

// A checkpoint lives in the browser. Only reuse passes issued for this exact
// brief and story by this service. A cold worker can safely review them again.
let receiptKey;
export async function storyReviewReceipt(context,story){
  receiptKey??=crypto.subtle.generateKey({name:'HMAC',hash:'SHA-256'},false,['sign']);
  const data=new TextEncoder().encode(JSON.stringify([context,story]));
  const signature=await crypto.subtle.sign('HMAC',await receiptKey,data);
  return Array.from(new Uint8Array(signature),byte=>byte.toString(16).padStart(2,'0')).join('');
}

export async function collectStoryChecks(targets,request,validate,signal){
  const accepted=new Map(),rejected=new Map();
  async function read(group,previous,usePatch=false){
    const seed=usePatch?previous?.seed:undefined;
    try{
      await request(group,previous?.issue,seed,value=>{
        for(const target of group){
          const id=target.id,item=checkFor(value,id,group.length===1);
          try{
            if(!item)throw new Error('请返回 '+id+' 自己的审核结论。保留本次目标的原编号，每个目标仅交一条记录。');
            accepted.set(id,validate(target,item));
            rejected.delete(id);
          }catch(error){
            // For a faulty rewrite, keep the grounded finding and edit only
            // the specified draft field. For faulty evidence ask for a fresh
            // verdict: an unsupported pass may need to become a missingScene.
            const path=error.reviewPath;
            const patch=item&&path?.[0]==='correction'?{
              candidate:{checks:{[id]:item}},path:['checks',id,...path],issue:error.message
            }:undefined;
            rejected.set(id,{issue:error.message,seed:patch});
          }
        }
      });
    }catch(error){
      signal.throwIfAborted();
      if(error.code!=='WRITER_OUTPUT')throw error;
      for(const {id} of group)rejected.set(id,{issue:error.issue});
    }
  }
  await read(targets);
  for(const target of targets){
    for(let retry=0;!accepted.has(target.id)&&retry<2;retry++){
      await read([target],rejected.get(target.id),retry===0);
    }
    if(!accepted.has(target.id)){
      const number=target.id.slice('story-'.length);
      throw Object.assign(new Error('故事审核服务未能提供可核对的方案 '+number+' 审核记录。'),{
        status:502,code:'STORY_REVIEW_RECORD',cause:new Error(rejected.get(target.id)?.issue)
      });
    }
  }
  return targets.map(({id})=>accepted.get(id));
}
