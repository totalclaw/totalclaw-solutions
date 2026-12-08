import {reviewedTextEdit} from './review-text-edit.mjs'
import {mergeRepair} from './writer-review.mjs'

const has=(value,key)=>value!=null&&Object.hasOwn(value,key)
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value)
const at=(value,path)=>path.reduce((part,key)=>has(part,key)?part[key]:undefined,value)
const copyFields=['title','angle','summary','script']

function reject(){
  throw new Error('请只返回指定路径的新值 {"replacement":新值}，并沿用本案编号。')
}

// Match whole returned drafts by ID or by unchanged copy unique to one original.
// Positional matching would import another story's copy after a reorder.
function owners(row,originals,changedField){
  const found=new Set()
  for(const key of ['id','storyId'])if(has(row,key))found.add(row[key])
  for(const key of copyFields){
    if(key===changedField||typeof row?.[key]!=='string'||!row[key].trim())continue
    const index=originals.findIndex(story=>story?.[key]===row[key])
    if(index>=0&&!originals.slice(index+1).some(story=>story?.[key]===row[key]))found.add('story-'+(index+1))
  }
  return found
}

export function mergeStoryRepair(candidate,path,reply){
  if(!path.length){
    const firstWrapped=candidate===undefined&&record(reply?.replacement)&&Object.keys(reply).length===1
    return mergeRepair(candidate,path,firstWrapped?reply.replacement:reply)
  }
  const [root,index]=path,field=path.at(-1)
  const storyRow=root==='stories'&&Number.isInteger(index)
  if(storyRow&&!Array.isArray(candidate?.stories))reject()
  const expectedId=storyRow?'story-'+(index+1):root==='checks'?index:candidate?.story?.id
  function checkId(value){
    for(const key of ['id','storyId'])if(has(value,key)&&value[key]!==expectedId)reject()
    return value
  }
  const read=(source,keys)=>keys.reduce((part,key)=>checkId(has(part,key)?part[key]:undefined),source)
  checkId(reply)
  if(has(reply,'path')&&JSON.stringify(reply.path)!==JSON.stringify(path))reject()
  const wrapped=has(reply,'replacement')
  const body=checkId(wrapped?reply.replacement:reply)
  let value
  if(storyRow&&(Array.isArray(body)||has(body,'stories'))){
    const rows=Array.isArray(body)?body:body.stories
    if(!Array.isArray(rows))reject()
    const matches=rows.filter(row=>{
      const ids=owners(row,candidate.stories,path[2])
      if(!ids.has(expectedId))return false
      if(ids.size!==1)reject()
      return true
    })
    if(matches.length!==1)reject()
    value=read(matches[0],path.slice(2))
  }else if(has(body,root)){
    // Check any IDs along the selected branch, including keyed review records.
    value=read(body,path)
  }else if((root==='checks'||storyRow)&&(has(body,'id')||has(body,'storyId'))&&has(body,path[2])){
    if(storyRow&&[...owners(body,candidate.stories,path[2])].some(id=>id!==expectedId))reject()
    value=read(body,path.slice(2))
  }else if(has(body,'edit')||has(body,'from')||has(body,'to')){
    const edit=checkId(body.edit??body)
    if([body,edit].some(part=>has(part,'field')&&part.field!==field))reject()
    value=reviewedTextEdit(at(candidate,path),edit)?.text
  }else if(has(body,field)&&Object.keys(body).every(key=>[field,'id','storyId'].includes(key))){
    value=body[field]
  }else if(wrapped){
    value=body
  }
  if(value===undefined)reject()
  // A bare replacement is scoped by the request, but recognizable foreign
  // copy or an explicit foreign ID still disqualifies a replacement story.
  if(storyRow&&path.length===2){
    if(!record(value)||[...owners(value,candidate.stories)].some(id=>id!==expectedId))reject()
  }else if(field==='stories'){
    if(!Array.isArray(value))reject()
  }else if(['story','correction','checks','sections','beats'].includes(field)||root==='checks'&&path.length===2){
    if(!record(value)&&!(field==='beats'&&Array.isArray(value)))reject()
    checkId(value)
  }else if(typeof value!=='string')reject()
  return mergeRepair(candidate,path,{replacement:value})
}
