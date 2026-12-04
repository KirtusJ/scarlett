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
        } else if ('issuedSourceCommit' in file) {
          if (!/^[0-9a-f]{40}$/.test(file.issuedSourceCommit) ||
              file.pdf!=='https://github.com/KirtusJ/scarlett/blob/'+file.issuedSourceCommit+'/editions/'+serial+'/'+historicName)
            throw new Error('Invalid original deposit address')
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
      if ('companionRegister' in raw && raw.companionRegister!=='paired') throw new Error('Unknown companion register')
      files.push(...validateCompanions(raw.companions,files,raw.companionRegister==='paired','coreTiers' in raw))
    } else if ('companionRegister' in raw) {
      throw new Error('Missing companion register')
    }
    if ('coreTiers' in raw) {
      if (legacy || raw.companionRegister!=='paired' || !Array.isArray(raw.coreTiers) || raw.coreTiers.length!==12 ||
          raw.files.some(row=>row.family==='Scarlett' && row.current)) throw new Error('Invalid Core catalogue')
      const hashes=new Set(files.map(row=>row.sha256))
      const paths=new Set()
      for (const row of raw.coreTiers) {
        if (!row || !['Personal','Commercial','Enterprise'].includes(row.tier) || !['overview','specification'].includes(row.role) ||
            !['Colour','Bas-relief'].includes(row.treatment) || row.current!==true) throw new Error('Invalid Scarlett Core identity')
        const record='/scarlett/publications/scarlett/'+row.tier.toLowerCase()+'/'+row.role+'/'
        const pdf=record+row.treatment.toLowerCase()+'.pdf'
        if (row.module!=='Core' || row.title!=='Scarlett Core '+row.role+' · '+row.tier+' tier' || row.pdf!==pdf || row.record!==record || paths.has(pdf) ||
            !Number.isSafeInteger(row.bytes) || row.bytes<1 || !/^[0-9a-f]{64}$/.test(row.sha256) || hashes.has(row.sha256))
          throw new Error('Invalid Scarlett Core publication')
        paths.add(pdf)
        hashes.add(row.sha256)
        files.push({...row,name:row.title})
      }
    }
    if ('coreDeposits' in raw) {
      if (!Array.isArray(raw.coreDeposits) || !Array.isArray(raw.coreTiers)) throw new Error('Invalid Core deposits')
      const hashes = new Set(files.map(row => row.sha256))
      for (const row of raw.coreDeposits) {
        if (!row || !['Personal', 'Commercial', 'Enterprise'].includes(row.tier) ||
            !['overview', 'specification'].includes(row.role) || row.current !== false ||
            !['Colour', 'Bas-relief'].includes(row.treatment) || !Number.isSafeInteger(row.bytes) || row.bytes < 1 ||
            !/^[0-9a-f]{40}$/.test(row.sourceCommit) || !/^[0-9a-f]{64}$/.test(row.sha256) || hashes.has(row.sha256)) {
          throw new Error('Invalid deposited Core publication')
        }
        const path = 'publications/scarlett/' + row.tier.toLowerCase() + '/' + row.role + '/' + row.treatment.toLowerCase() + '.pdf'
        if (!['Scarlett ' + row.tier + ' Core ' + row.role, 'Scarlett Core ' + row.role + ' · ' + row.tier + ' tier'].includes(row.title) ||
            row.pdf !== 'https://github.com/KirtusJ/scarlett/blob/' + row.sourceCommit + '/' + path ||
            row.record !== '/scarlett/records/deposit/' + row.sha256 + '/') throw new Error('Invalid Core deposit address')
        hashes.add(row.sha256)
        files.push({...row, name: row.title})
      }
    }
    if ('archiveReaders' in raw) {
      if (!Array.isArray(raw.archiveReaders)) throw new Error('Invalid archive reading copies')
      const originals = new Map(raw.files.filter(row => row.issuedSourceCommit).map(row => [row.sha256, row]))
      const hashes = new Set(files.map(row => row.sha256))
      for (const copy of raw.archiveReaders) {
        const original = copy && originals.get(copy.originalSha256)
        if (!original || copy.current !== false || copy.issue !== original.issue || copy.family !== original.family ||
            copy.treatment !== original.treatment || copy.record !== original.record + '#portal-copies' ||
            copy.pdf !== '/scarlett/' + original.pdf.split('/' + original.issuedSourceCommit + '/')[1] ||
            !Number.isSafeInteger(copy.bytes) || copy.bytes < 1 || !/^[0-9a-f]{64}$/.test(copy.sha256) || hashes.has(copy.sha256))
          throw new Error('Invalid archive reading copy identity')
        originals.delete(copy.originalSha256)
        hashes.add(copy.sha256)
        files.push({...copy, name: copy.issue + ' portal reading copy'})
      }
      if (originals.size) throw new Error('Missing archive reading copies')
    }
    if ('brandGuides' in raw) {
      if (!Array.isArray(raw.brandGuides) || raw.brandGuides.length !== 2) throw new Error('Invalid Brand register')
      const expected = new Set(['Colour','Bas-relief'])
      for (const row of raw.brandGuides) {
        if (!row || !expected.delete(row.treatment) || row.current !== true || row.title !== 'Scarlett Brand overview' ||
            row.record !== '/scarlett/publications/scarlett/brand/' || row.pdf !== row.record + row.treatment.toLowerCase() + '.pdf' ||
            !Number.isSafeInteger(row.bytes) || row.bytes < 1 || !/^[0-9a-f]{64}$/.test(row.sha256) ||
            files.some(item => item.sha256 === row.sha256)) throw new Error('Invalid Brand guide')
        files.push({...row, name:row.title})
      }
    }
    if ('brandDeposits' in raw) {
      if (!Array.isArray(raw.brandDeposits) || !raw.brandGuides) throw new Error('Invalid Brand deposits')
      for (const row of raw.brandDeposits) {
        if (!row || row.current !== false || row.title !== 'Scarlett Brand overview' ||
            !['Colour', 'Bas-relief'].includes(row.treatment) ||
            !/^[0-9a-f]{40}$/.test(row.sourceCommit) || !/^[0-9a-f]{64}$/.test(row.sha256) ||
            !Number.isSafeInteger(row.bytes) || row.bytes < 1 || files.some(f => f.sha256 === row.sha256) ||
            row.record !== '/scarlett/records/deposit/' + row.sha256 + '/' ||
            row.pdf !== 'https://github.com/KirtusJ/scarlett/blob/' + row.sourceCommit + '/publications/scarlett/brand/' + row.treatment.toLowerCase() + '.pdf')
          throw new Error('Invalid deposited Brand overview')
        files.push({...row, name:row.title})
      }
    }
    return {files, noticeIndex:indexedNotices(raw,files)}
  }

  function validateCompanions(entries, guides, paired, tiered) {
    const expected = new Set(['/scarlett/publications/acr/specification/'])
    const modules = ['core','science','mathematics','engineering','cryptography','statistics','quality-assurance']
    for (const unit of modules) {
      for (const role of unit==='core' ? ['specification'] : ['overview','specification']) {
        expected.add('/scarlett/publications/scarlett/modules/'+unit+'/'+role+'/')
      }
    }
    if (!Array.isArray(entries)) throw new Error('Incomplete companion register')
    if (paired) return pairedCompanions(entries,guides,expected,tiered)
    if (entries.length!==expected.size) throw new Error('Incomplete companion register')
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

  function pairedCompanions(entries,guides,documents,tiered) {
    const hashes=new Set(guides.map(entry=>entry.sha256))
    const current=new Set()
    const archived=new Set()
    const pinnedFiles=new Set()
    const titles=new Map()
    const files=entries.map(entry=>{
      if (!entry || !documents.has(entry.document) || !Number.isSafeInteger(entry.bytes) || entry.bytes<1 ||
          typeof entry.sha256!=='string' || !/^[0-9a-f]{64}$/.test(entry.sha256) || hashes.has(entry.sha256) ||
          typeof entry.title!=='string' || !entry.title.trim() || entry.title.length>200 || entry.notices!==companionNotices)
        throw new Error('Invalid companion identity')
      hashes.add(entry.sha256)
      const sameTitle=titles.get(entry.title)
      if (sameTitle && sameTitle!==entry.document) throw new Error('Title bound to unrelated documents')
      titles.set(entry.title,entry.document)
      const isBrand=entry.document.startsWith('/scarlett/publications/scarlett/')
      const standard=isBrand?'Colour':'Red and white'
      if (entry.current===true) {
        if (tiered && entry.document==='/scarlett/publications/scarlett/modules/core/specification/') throw new Error('Generic Core specification marked current')
        const relief=entry.treatment==='Bas-relief'
        const file=relief?'bas-relief.pdf':isBrand?'colour.pdf':'red-and-white.pdf'
        if ((!relief && entry.treatment!==standard) || entry.pdf!==entry.document+file || entry.record!==entry.document ||
            'sourceCommit' in entry || 'source' in entry ||
            (relief ? !Array.isArray(entry.aliases) || entry.aliases.length!==1 || entry.aliases[0]!==entry.document+'document.pdf' : 'aliases' in entry))
          throw new Error('Invalid companion treatment or alias')
        if (current.has(entry.pdf)) throw new Error('Repeated companion treatment')
        current.add(entry.pdf)
      } else if (entry.current===false) {
        const repo=isBrand?'scarlett':'acr-protocol'
        const source='https://github.com/KirtusJ/'+repo+'/blob/'+entry.sourceCommit+'/'+entry.document.slice('/scarlett/'.length)
        const filenames={'Neutral':'document.pdf','Bas-relief':'bas-relief.pdf',[standard]:isBrand?'colour.pdf':'red-and-white.pdf'}
        if (!Object.hasOwn(filenames,entry.treatment) || typeof entry.sourceCommit!=='string' || !/^[0-9a-f]{40}$/.test(entry.sourceCommit) ||
            entry.record!=='/scarlett/records/deposit/'+entry.sha256+'/' || entry.pdf!==source+filenames[entry.treatment] ||
            entry.source!==source+'source.md' || typeof entry.sourceSha256!=='string' || !/^[0-9a-f]{64}$/.test(entry.sourceSha256) ||
            'aliases' in entry || pinnedFiles.has(entry.pdf)) throw new Error('Invalid companion deposit')
        pinnedFiles.add(entry.pdf)
        if (entry.treatment==='Neutral') archived.add(entry.document)
      } else throw new Error('Unknown companion status')
      return {name:entry.title,bytes:entry.bytes,sha256:entry.sha256,record:entry.record,notices:entry.notices,
              treatment:entry.treatment,current:entry.current,document:entry.document}
    })
    if (current.size!==2*(documents.size-(tiered?1:0)) || archived.size!==documents.size || titles.size!==documents.size) throw new Error('Incomplete companion treatments')
    return files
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

  function indexedNotices(raw, files) {
    const index = raw.noticeIndex
    if (!index || !index.types || !index.byDigest) return null
    const allowed = ['pdf-bookmarks','sc-cat-06-01','cover-08-paper','paper-record-address','pdf-inline-emphasis']
    const known = new Set(files.map(file => file.sha256))
    if (Object.keys(index.types).length !== allowed.length || allowed.some(id =>
      typeof index.types[id] !== 'string' || !index.types[id].trim())) return null
    const entries = Object.entries(index.byDigest)
    if (entries.length !== known.size || entries.some(([hash, ids]) =>
      !known.has(hash) || !Array.isArray(ids) || ids.some(id => !allowed.includes(id)) ||
      new Set(ids).size !== ids.length)) return null
    return index
  }

  function appendNotices(item, hash) {
    const index = register.noticeIndex
    if (!index) {
      item.append(element('p','The notice index is unavailable. Consult the publication notices for this record.'),
        link(historyUrl,'Open publication notices'))
      return
    }
    const ids = index.byDigest[hash]
    if (ids.length === 0) {
      item.append(element('p','The current register lists no specific notice for this file or its catalogue record.'),
        link(historyUrl,'Browse publication notices'))
      return
    }
    item.append(element('h4','Applicable publication notices'))
    const notices = document.createElement('ul')
    for (const id of ids) {
      const entry = document.createElement('li')
      entry.append(link(historyUrl+'#'+id,index.types[id]))
      notices.append(entry)
    }
    item.append(notices)
  }

  function showMatches(matches, citation) {
    const plural = matches.length > 1
    const list = document.createElement('ul')
    for (const entry of matches) {
      const li = document.createElement('li')
      const record = entry.current === false ? entry.record.split('#')[0]+'#file-'+entry.sha256 : entry.record
      if (entry.notices) {
        const prior=entry.current===false
        li.append(element('strong',entry.treatment ? entry.name+' · '+entry.treatment : entry.name),
          element('p',prior ? 'Archived companion publication' : 'Current companion publication'),
          link(record,prior ? 'Open the permanent record for this PDF' : 'Read this companion'),
          document.createTextNode(' · '),link(entry.notices,'Check companion notices'))
      } else li.append(element('strong',entry.name + ' · ' + entry.treatment),
        element('p',entry.current ? 'Current publication' : 'Archived publication'),
        link(record,entry.current ? 'Open the current publication record' : 'Open the historical publication record'))
      appendNotices(li,entry.sha256)
      list.append(li)
    }
    const target = citation ? document.getElementById('citation-result') : result
    const heading = citation ? 'Publication record for the cited digest' : plural ? 'Exact match to several register entries' : 'Exact byte match'
    target.replaceChildren(element('h3',heading))
    if (citation) target.append(element('p','The recorded digest identifies the entries below. No PDF was examined in this lookup.'))
    target.append(list,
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
    loadState.textContent = 'Loading the public PDF register…'
    try {
      const response = await fetch('register.json', {
        mode:'same-origin', credentials:'omit', cache:'no-cache', redirect:'error', referrerPolicy:'no-referrer'
      })
      if (!response.ok) throw new Error('Register unavailable')
      register = validate(await response.json())
      loadState.textContent = 'The public register is ready.'
      const form = document.getElementById('citation-form')
      const field = document.getElementById('citation-digest')
      const answer = document.getElementById('citation-result')
      form.addEventListener('submit',event => {
        event.preventDefault()
        const hash = field.value.trim().toLowerCase()
        if (!/^[0-9a-f]{64}$/.test(hash)) {
          field.setAttribute('aria-invalid','true')
          answer.replaceChildren(element('p','Enter exactly 64 characters using digits 0–9 and letters A–F.'))
          field.focus()
          return
        }
        field.removeAttribute('aria-invalid')
        const matches = register.files.filter(file => file.sha256 === hash)
        if (matches.length) showMatches(matches,hash)
        else answer.replaceChildren(element('p','The loaded register contains no entry for this digest. Check the complete value against the citation.'),link(historyUrl,'Browse publication records and notices'))
      })
      field.addEventListener('input',() => {
        field.removeAttribute('aria-invalid')
        answer.replaceChildren()
      })
      form.hidden = false
      const citations = new URLSearchParams(window.location.search).getAll('sha256')
      if (citations.length === 1 && /^[0-9a-f]{64}$/i.test(citations[0])) {
        field.value = citations[0].toLowerCase()
        form.requestSubmit()
      }
      if (!window.isSecureContext || !window.crypto?.subtle || typeof Blob.prototype.arrayBuffer !== 'function') {
        loadState.textContent = 'The register is ready. This browser can look up a recorded digest. File comparison requires local SHA-256 support.'
        return
      }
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
