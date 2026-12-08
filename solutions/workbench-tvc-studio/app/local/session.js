{
  const match=/^#session=([a-f0-9]{64})$/.exec(location.hash)
  if(match){
    localStorage.setItem('frame-local-session',match[1])
    history.replaceState(null,'',location.pathname+location.search)
  }
}

