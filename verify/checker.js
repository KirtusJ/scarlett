'use strict'

;(() => {
  const input = document.getElementById('pdf')
  const clearButton = document.getElementById('clear')
  const result = document.getElementById('result')
  const details = document.getElementById('fingerprint')
  const digestOutput = document.getElementById('digest')
  const loadState = document.getElementById('load-state')
  const historyUrl = '/scarlett/corrections/'
  const companionNotices = historyUrl+'#companions'
  let register
  let selection = 0

  function element(tag, text) {
    const child = document.createElement(tag)
    child.textContent = text
    return child
  }

  function link(url, text) {
    const anchor = element('a', text)
    anchor.href = url
    return anchor
  }

  function validate(raw) {
    const editionId = /^(?:0[1-9]|[1-9][0-9]+)$/
    if (!raw || !Array.isArray(raw.files) || raw.files.length === 0) throw new Error('Invalid register')
    const legacy = typeof raw.edition === 'string' && editionId.test(raw.edition) && !('currentPublication' in raw)
    if (!legacy && raw.currentPublication !== 'Scarlett and Adversarial Claim Review') throw new Error('Invalid publication register')
    const identities = new Set()
    const files = raw.files.map(file => {
      if (!file || !['Scarlett','ACR'].includes(file.family) ||
          !Number.isSafeInteger(file.bytes) || file.bytes < 1 ||
          typeof file.sha256 !== 'string' || !/^[0-9a-f]{64}$/i.test(file.sha256) ||
          !['Colour','Red and white','Bas-relief','Original'].includes(file.treatment) ||
          typeof file.pdf !== 'string' || !file.pdf.trim()) throw new Error('Invalid register entry')
      const isBrand = file.family === 'Scarlett'
      const prefix = isBrand ? 'SC-BR-' : 'ACR-OV-'
      const archivedId = typeof file.issue === 'string' && file.issue.startsWith(prefix) && editionId.test(file.issue.slice(prefix.length))
      const deposit = !legacy && file.current === false && file.issue === file.family
      if (legacy && (typeof file.edition !== 'string' || !editionId.test(file.edition) ||
          Number(file.edition)>Number(raw.edition) || file.issue!==prefix+file.edition)) throw new Error('Invalid historical key')
      if (!legacy && (typeof file.current !== 'boolean' ||
          (file.current ? file.issue !== file.family : !archivedId && !deposit))) throw new Error('Invalid publication key')
      const current = legacy ? file.edition === raw.edition : file.current
      if (!legacy && (current || deposit) && !isBrand && file.productVersion!=='v1.0.0') throw new Error('Invalid protocol record')
      if (file.productVersion !== undefined && (legacy || (!current && !deposit) || isBrand || file.productVersion!=='v1.0.0')) throw new Error('Invalid protocol identity')
      const familyPath = file.family.toLowerCase()
      const standard = isBrand ? 'Colour' : 'Red and white'
      const currentName = file.treatment==='Bas-relief' ? 'bas-relief.pdf' : isBrand ? 'colour.pdf' : 'red-and-white.pdf'
      const publicPath = 'publications/'+familyPath+'/'+currentName
      const repo = isBrand ? 'scarlett' : 'acr-protocol'
      if (file.treatment !== 'Bas-relief' && file.treatment !== standard && !(archivedId && file.issue===prefix+'01' && file.treatment==='Original')) throw new Error('Invalid treatment')
      if (archivedId) {
        const serial = file.issue.slice(prefix.length)
        if (file.edition !== undefined && file.edition !== serial) throw new Error('Conflicting historical keys')
        if (serial === '01' && file.treatment !== 'Original') throw new Error('Invalid original treatment')
        const historicName = serial==='01' ? (isBrand ? 'Scarlett-brand-overview.pdf' : 'ACR-protocol-overview.pdf') :
          familyPath+(file.treatment==='Bas-relief' ? '-relief' : '')+'.pdf'
        if (serial==='01' || serial==='02') {
          const pinned = /^https:\/\/github\.com\/KirtusJ\/([^/]+)\/blob\/([0-9a-f]{40})\/(.+)$/.exec(file.pdf)
          if (!pinned || pinned[1]!==repo || pinned[3]!=='editions/2026-12-03/'+serial+'/'+historicName) throw new Error('Invalid early PDF source')
        } else if (file.pdf!=='/scarlett/editions/'+serial+'/'+historicName) throw new Error('Invalid historical PDF source')
      }
      if (deposit) {
        if (!/^[0-9a-f]{40}$/.test(file.sourceCommit || '') ||
            file.pdf !== 'https://github.com/KirtusJ/'+repo+'/blob/'+file.sourceCommit+'/'+publicPath) throw new Error('Invalid archived PDF source')
      } else if (file.sourceCommit !== undefined) throw new Error('Unexpected archive source')
      if (!legacy && current && file.pdf !== '/scarlett/'+publicPath) throw new Error('Invalid current PDF source')
      const allowed = !legacy && current ? ['/scarlett/records/'+familyPath+'/', '/scarlett/'+familyPath+'/'] : []
      if (archivedId) allowed.push('/scarlett/records/'+file.issue.toLowerCase()+'/')
      if (deposit) allowed.push('/scarlett/records/deposit/'+file.sha256.toLowerCase()+'/')
      const record = allowed.find(url => file.record===url || file.record==='https://kirtusj.github.io'+url)
      if (!record) throw new Error('Invalid publication record')
      const identity = deposit ? record : file.issue+'|'+file.treatment
      if (identities.has(identity)) throw new Error('Duplicate publication record')
      identities.add(identity)
      const name = file.productVersion ? 'ACR Protocol '+file.productVersion : file.family
      return {name, current, treatment:file.treatment, bytes:file.bytes, sha256:file.sha256.toLowerCase(), record}
    })
    if ('companions' in raw) {
      if (legacy) throw new Error('Unexpected companion register')
      files.push(...validateCompanions(raw.companions,files))
    }
    return {files}
  }

  function validateCompanions(entries, guides) {
    const expected = new Set(['/scarlett/publications/acr/specification/'])
    const modules = ['core','science','mathematics','engineering','cryptography','statistics','quality-assurance']
    for (const unit of modules) {
      for (const role of unit==='core' ? ['specification'] : ['overview','specification']) {
        expected.add('/scarlett/publications/scarlett/modules/'+unit+'/'+role+'/')
      }
    }
    if (!Array.isArray(entries) || entries.length!==expected.size) throw new Error('Incomplete companion register')
    const hashes = new Set(guides.map(guide=>guide.sha256))
    return entries.map(entry=>{
      if (!entry || !expected.delete(entry.record) || entry.pdf!==entry.record+'document.pdf' ||
          entry.notices!==companionNotices || !Number.isSafeInteger(entry.bytes) || entry.bytes<1 ||
          typeof entry.title!=='string' || !entry.title.trim() || entry.title.length>200 ||
          typeof entry.sha256!=='string' || !/^[0-9a-f]{64}$/.test(entry.sha256) || hashes.has(entry.sha256)) throw new Error('Invalid companion identity')
      hashes.add(entry.sha256)
      return {name:entry.title,bytes:entry.bytes,sha256:entry.sha256,record:entry.record,notices:entry.notices}
    })
  }

  function forgetDigest() {
    details.hidden = true
    details.open = false
    digestOutput.textContent = ''
  }

  function showUnmatched(reason) {
    result.replaceChildren(element('h3','No exact match in this register'), element('p',reason),
      element('p','A re-saved PDF can have different bytes even when its pages look the same. Look up the title and print treatment in the publication history.'),
      link(historyUrl,'Open publication history and corrections'))
  }

  function showMatches(matches) {
    const plural = matches.length > 1
    const list = document.createElement('ul')
    for (const entry of matches) {
      const li = document.createElement('li')
      if (entry.notices) {
        li.append(element('strong',entry.name),element('p','Current companion publication'),
          link(entry.record,'Read this companion'),document.createTextNode(' · '),link(entry.notices,'Check companion notices'))
      } else li.append(element('strong',entry.name + ' · ' + entry.treatment),
        element('p',entry.current ? 'Current publication' : 'Archived publication'),
        link(entry.record,entry.current ? 'Open the current publication record' : 'Open the historical publication record'))
      list.append(li)
    }
    result.replaceChildren(element('h3',plural ? 'Exact match to several register entries' : 'Exact byte match'),list,
      element('p','This status comes from the loaded register. Check the linked record for later notices.'))
  }

  async function checkSelection() {
    const version = ++selection
    const file = input.files[0]
    forgetDigest()
    clearButton.disabled = !file
    if (!file) {
      result.replaceChildren(element('p','Selection cleared. Choose another PDF to check.'))
      return
    }
    const candidates = register.files.filter(entry => entry.bytes === file.size)
    if (candidates.length === 0) {
      showUnmatched('The selected file has ' + file.size.toLocaleString() + ' bytes. The register lists no PDF of this length.')
      return
    }
    result.replaceChildren(element('p','Computing SHA-256 on this device…'))
    try {
      const bytes = await file.arrayBuffer()
      if (version !== selection) return
      const output = await window.crypto.subtle.digest('SHA-256',bytes)
      if (version !== selection) return
      const digest = Array.from(new Uint8Array(output),byte => byte.toString(16).padStart(2,'0')).join('')
      const matches = candidates.filter(entry => entry.sha256 === digest)
      if (matches.length) showMatches(matches)
      else showUnmatched('The SHA-256 computed from your copy differs from the registered files of this length.')
      digestOutput.textContent = digest
      details.hidden = false
    } catch {
      if (version !== selection) return
      result.replaceChildren(element('h3','The file could not be compared'),
        element('p','Choose the saved PDF again or look up its title and print treatment in the publication history.'),
        link(historyUrl,'Open publication history and corrections'))
    }
  }

  async function start() {
    if (!window.isSecureContext || !window.crypto?.subtle || typeof Blob.prototype.arrayBuffer !== 'function') {
      loadState.textContent = 'This browser cannot compute SHA-256 here. Use the printed copy lookup below.'
      return
    }
    loadState.textContent = 'Loading the public PDF register…'
    try {
      const response = await fetch('register.json', {
        mode:'same-origin', credentials:'omit', cache:'no-cache', redirect:'error', referrerPolicy:'no-referrer'
      })
      if (!response.ok) throw new Error('Register unavailable')
      register = validate(await response.json())
      loadState.textContent = 'The public register is ready.'
      input.addEventListener('change',checkSelection)
      clearButton.addEventListener('click',() => {
        input.value = ''
        checkSelection()
        input.focus()
      })
      input.disabled = false
      document.getElementById('controls').hidden = false
    } catch {
      loadState.replaceChildren(document.createTextNode('The public register could not be loaded or validated. '),
        link('./','Reload the checker'),document.createTextNode(' or use the printed copy lookup below.'))
    }
  }
  start()
})()
