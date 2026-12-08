// Keep the credential and its non-exportable encryption key out of project data.
async function record(mode, operation) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('frame-studio-credentials', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('settings')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('settings', mode)
      const request = operation(tx.objectStore('settings'))
      tx.oncomplete = () => resolve(request.result)
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}

export async function readWriterPreference() {
  const saved = await record('readonly', store => store.get('deepseek'))
  if (!saved) return null
  if (!saved.ciphertext) return {writer:'', rememberWriter:saved.remember}
  const bytes = await crypto.subtle.decrypt({name:'AES-GCM', iv:saved.iv}, saved.key, saved.ciphertext)
  return {writer:new TextDecoder().decode(bytes), rememberWriter:true}
}

export async function saveWriterPreference(writer, remember) {
  const saved = {remember}
  if (remember && writer) {
    saved.key = await crypto.subtle.generateKey({name:'AES-GCM', length:256}, false, ['encrypt', 'decrypt'])
    saved.iv = crypto.getRandomValues(new Uint8Array(12))
    saved.ciphertext = await crypto.subtle.encrypt({name:'AES-GCM', iv:saved.iv}, saved.key, new TextEncoder().encode(writer))
  }
  await record('readwrite', store => store.put(saved, 'deepseek'))
}
