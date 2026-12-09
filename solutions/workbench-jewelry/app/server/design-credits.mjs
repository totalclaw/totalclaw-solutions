import {randomUUID} from 'node:crypto'
import {accountHeaders,problem} from './cli.mjs'

const validAmount=value=>Number.isFinite(value) && value>=0
const unavailable=()=>problem('暂时无法核实 LibTV 的报价或账号余额，请稍后重试。',503)

async function readPricing(url,options) {
  let response,reply
  try {
    response=await fetch(url,{...options,redirect:'error',signal:AbortSignal.timeout(12000)})
    if (response.ok) reply=await response.json()
  } catch {throw unavailable()}
  if (response.status===401 || response.status===403) throw problem('请重新连接当前 LibTV 账号后再检查积分。',response.status)
  if (!response.ok || reply?.code!==0 || !reply.data) throw unavailable()
  return reply.data
}

function spendableCredits(accountInfo,team,body) {
  if (Number(accountInfo.teamId??0)!==team) throw problem('LibTV 返回了其他账户的余额，请重新连接当前项目的账号。',409)
  const attr=accountInfo.attr
  if (!attr) throw unavailable()
  const general=attr.usablePower ?? (Number.isFinite(attr.totalPower) && Number.isFinite(attr.usedPower)
    ? attr.totalPower-attr.usedPower : NaN)
  if (!Number.isFinite(general)) throw unavailable()
  const tv=attr.libtvUsablePower??0
  if (!validAmount(tv)) throw unavailable()
  let available=Math.max(0,general)+tv
  // Model-specific credits can only cover designs using a listed model.
  const names=new Set([body.model.toLowerCase()])
  if (body.model==='doubao-seedream-5-5') names.add('seedream 5.5')
  const cards=attr.exPowerSummary?.list??[]
  if (!Array.isArray(cards) || (!cards.length && attr.exPowerSummary?.usablePower>0)) throw unavailable()
  for (const card of cards) {
    if (!Array.isArray(card?.models) || !validAmount(card.usablePower)) throw unavailable()
    const applies=card.models?.some(m=>{
      const keys=[m.modelKey,m.modelName].flat()
      if (!keys.some(name=>typeof name==='string' && names.has(name.toLowerCase()))) return false
      return Object.entries(m.modelParams??{}).every(([key,value])=>[value].flat().includes(body.params[key]))
    })
    if (applies) available+=card.usablePower
  }
  if (team && attr.powerQuotaLimit>0) {
    const used=attr.powerQuotaUsed??0
    if (!validAmount(attr.powerQuotaLimit) || !validAmount(used)) throw unavailable()
    available=Math.min(available,Math.max(0,attr.powerQuotaLimit-used))
  }
  return available
}

export async function assertDesignCredits(account,env,body,count) {
  if (!Number.isSafeInteger(count) || count<1 || body.params.count!==1) throw problem('款式图报价数量无效。')
  const team=Number(account.team)
  const headers={...accountHeaders(account,env),Cookie:'teamId='+team,'X-Log-ID':randomUUID()}
  const quote=await readPricing('https://api.liblib.tv/api/task/generation/power/calculator',{
    method:'POST',headers,body:JSON.stringify({...body,...(team?{teamId:team}:{})})
  })
  const unitCost=quote.power
  if (!validAmount(unitCost)) throw unavailable()
  const required=Number((unitCost*count).toFixed(6))
  if (unitCost===0) return {unitCost,required,available:null}
  const info=await readPricing('https://api2.liblib.art/api/www/member/account?isApp=false',{
    headers:{...headers,'X-Log-ID':randomUUID()}
  })
  const available=spendableCredits(info,team,body)
  if (available<required) throw problem('生成 '+count+' 张款式图预计需要 '+required+' 积分，当前可用 '+available+' 积分。请补足额度后重试。',402)
  return {unitCost,required,available}
}
