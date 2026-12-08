// 独立页面切换：Studio 主区域（#studio）和各独立页面（我的项目、批量分剪、模型配置…）是同级容器，同一时间只显示一个。
// 页面可以登记「能不能离开」（如批量分剪合成中不让走），以及「怎么重画」（换界面语言时重画当前页面）。
export function createPages(root){
  const pages=new Map([['studio',root]])
  const guards=new Map()
  const painters=new Map()
  let current='studio'
  return {
    /** 登记一个页面容器；canLeave 返回 false 时不切走；repaint 是这个页面自己的重画函数 */
    add(name,el,{canLeave,repaint}={}){
      el.hidden=true
      el.classList.add('app-page')
      ;[...pages.values()].at(-1).after(el)
      pages.set(name,el)
      if(canLeave)guards.set(name,canLeave)
      if(repaint)painters.set(name,repaint)
      return el
    },
    /** Studio 主区域的重画函数（主区域不经 add 登记） */
    painter(name,repaint){painters.set(name,repaint)},
    show(name){
      if(!pages.has(name))name='studio'
      if(name===current)return true
      const guard=guards.get(current)
      if(guard&&guard()===false)return false
      for(const [key,el] of pages)el.hidden=key!==name
      current=name
      window.scrollTo({top:0,behavior:'instant'})
      return true
    },
    /** 重画当前页面（含页头导航）；用户已经输入、还没存进页面状态的内容原样放回 */
    repaint(){
      const draw=painters.get(current)
      if(draw)keepTyped(pages.get(current),draw)
      return pages.get(current)
    },
    get current(){return current},
    get element(){return pages.get(current)},
    is(name){return current===name},
  }
}

const SKIP_TYPES=/^(file|button|submit|reset|hidden|image)$/i

// 记下容器里用户改过的输入（值和渲染时不同的），重画后按 id 放回去，焦点和光标位置也放回去。
// 只放回「改过的」：页面自己按状态重写的值（包括换语言后的新文案）不受影响。
export function keepTyped(container,draw){
  if(!container){draw();return}
  const changed=new Map()
  for(const field of container.querySelectorAll('input[id],textarea[id],select[id]')){
    if(field.id==='studioLanguage'||SKIP_TYPES.test(field.type||''))continue
    if(field.type==='checkbox'||field.type==='radio'){if(field.checked!==field.defaultChecked)changed.set(field.id,{checked:field.checked});continue}
    if(field.tagName==='SELECT'){
      const initial=[...field.options].find(o=>o.defaultSelected)?.value??field.options[0]?.value
      if(field.value!==initial)changed.set(field.id,{value:field.value})
      continue
    }
    if(field.value!==field.defaultValue)changed.set(field.id,{value:field.value})
  }
  const active=container.ownerDocument?.activeElement
  const focus=active&&active!==container&&container.contains(active)&&active.id?{id:active.id,start:active.selectionStart,end:active.selectionEnd}:null
  draw()
  for(const field of container.querySelectorAll('input[id],textarea[id],select[id]')){
    const saved=changed.get(field.id)
    if(!saved)continue
    changed.delete(field.id)
    if('checked' in saved){field.checked=saved.checked;continue}
    if(field.tagName==='SELECT'&&![...field.options].some(o=>o.value===saved.value))continue
    field.value=saved.value
  }
  if(focus){
    const el=[...container.querySelectorAll('[id]')].find(x=>x.id===focus.id)
    if(el&&!el.disabled){
      el.focus({preventScroll:true})
      if(typeof focus.start==='number'&&typeof el.setSelectionRange==='function')try{el.setSelectionRange(focus.start,focus.end)}catch{}
    }
  }
}
