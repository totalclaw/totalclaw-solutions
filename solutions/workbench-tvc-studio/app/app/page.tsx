'use client'
import { useEffect } from 'react'

export default function Studio() {
  useEffect(() => {
    const script = document.createElement('script')
    script.type = 'module'
    script.src = '/studio.mjs'
    document.body.appendChild(script)
    return () => script.remove()
  }, [])
  return <><div id="studio"><p style={{padding: 24}}>正在打开帧序工作台…</p></div><dialog id="modal" className="modal"/><div id="toast" className="toast" role="status"/></>
}
