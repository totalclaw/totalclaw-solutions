import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {submit} from '../companion/generation.mjs'
import {wardrobeInput,wardrobeDetails} from '../public/wardrobe.mjs'
import {assetText,finalPrompt,rules} from '../public/templates.mjs'

const photo='data:image/png;base64,iVBORw0KGgo='
const role='data:image/jpeg;base64,/9j/4A=='
const asset={type:'character',name:'主角',description:'短发女性',style:'写实',details:'上装：蓝色外套；下装：工装裤；鞋子：白鞋；配饰：丝巾',url:role,shotIds:['shot']}
const draft={part:'鞋子',note:'黑色短靴',photo}

test('wardrobe preserves reference order and four-view layout with or without a base',()=>{
  const first=wardrobeInput(asset,draft)
  assert.deepEqual(first.references,[role,photo])
  assert.match(first.prompt,/参考图中无关的商标不复制/)
  assert.ok(first.prompt.includes(rules.character))
  assert.match(first.prompt,/图2是需要穿戴的单品/)
  assert.doesNotMatch(first.prompt,/白鞋/)
  const blank=wardrobeInput({...asset,url:''},draft)
  assert.deepEqual(blank.references,[photo])
  assert.match(blank.prompt,/图1是需要穿戴的单品/)
  assert.match(blank.prompt,/短发女性/)
})

test('applied clothing updates only the affected slot and its linked shot prompts',()=>{
  const original=assetText(asset)
  const details=wardrobeDetails(asset.details,draft.part,draft.note)
  const updated={...asset,original,details}
  assert.match(finalPrompt({id:'shot'},[updated]),/鞋子：黑色短靴/)
  assert.doesNotMatch(finalPrompt({id:'other'},[updated]),/黑色短靴/)
  assert.ok(details.includes('配饰：丝巾'))
  const suit=wardrobeDetails(details,'整套服装','米色套装')
  const top=wardrobeDetails(suit,'上装','绿色外套')
  assert.match(top,/下装：米色套装/)
  assert.match(top,/上装：绿色外套/)
  assert.doesNotMatch(top,/上装：米色套装/)
})

test('wardrobe submits one 2K 5.0Pro job with local reference files in declared order',async()=>{
  let paths
  const result=await submit('image',wardrobeInput(asset,draft),async args=>{
    assert.equal(args[0],'image2image')
    for(const flag of ['--model_version=5.0Pro','--width=2560','--height=1440','--generate_num=1','--resolution_type=2k','--poll=0'])assert.ok(args.includes(flag))
    paths=args.filter(arg=>arg.startsWith('--images=')).map(arg=>arg.slice(9))
    const bytes=await Promise.all(paths.map(path=>readFile(path)))
    assert.deepEqual(bytes,[role,photo].map(url=>Buffer.from(url.split(',')[1],'base64')))
    return JSON.stringify({gen_status:'querying',submit_id:'wardrobe-task'})
  })
  assert.equal(result.taskId,'wardrobe-task')
  for(const path of paths)await assert.rejects(stat(path),{code:'ENOENT'})
})

test('invalid wardrobe references do not launch the CLI and standard images stay text-to-image',async()=>{
  for(const references of [[],[role,photo,photo],['file:///missing'],['data:image/png;base64,AAAA']]){
    await assert.rejects(submit('image',{mode:'wardrobe',prompt:'编辑',references},()=>assert.fail('must not submit')),{status:400})
  }
  await submit('image',{prompt:'角色设定'},async args=>{
    assert.equal(args[0],'text2image')
    assert.ok(args.includes('--model_version=5.0Pro'))
    assert.ok(!args.some(arg=>arg.startsWith('--images')))
    return '{"gen_status":"querying","submit_id":"ordinary-task"}'
  })
})
