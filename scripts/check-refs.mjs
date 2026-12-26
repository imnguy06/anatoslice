import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'

const dir = 'src/data/'
const json = name => JSON.parse(readFileSync(dir+name+'.json','utf8'))
const entries = ['structures','cases','quiz','checklist','presets','imaging']
const records = json('references')
const datasets = readdirSync(dir+'datasets').filter(x=>x.endsWith('.json')).map(x=>json('datasets/'+x.slice(0,-5)))
const checking = process.argv.includes('--online')
const seen = new Set(), used = new Set(), failures = []
const verify = (ok,msg) => { if (!ok) failures.push(msg) }
const norm = s => String(s).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'')
const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex')
const readUrl = url => {
  const response = execFileSync('curl',['--silent','--show-error','--retry','2','--max-time','35','--location','-w','\n%{http_code}',url],{maxBuffer:8*1024*1024,encoding:'utf8'})
  const at = response.lastIndexOf('\n'), status = Number(response.slice(at+1))
  if(status===404) return {status}
  if(status!==200) throw Error(url+' HTTP '+status)
  return {status, json:JSON.parse(response.slice(0,at))}
}
const receiptFile = dir+'verification.json'
const receipts = existsSync(receiptFile)?json('verification'):{}
const checkItem = (item,where)=>{
  const ids = item.referenceId
  verify(Array.isArray(ids) && ids.length>0, where+' missing referenceId')
  if(Array.isArray(ids)) {
    verify(new Set(ids).size===ids.length,where+' contains duplicate referenceId')
    for(const id of ids) {
      verify(records.some(r=>r.id===id),where+' unknown reference '+id)
      used.add(id)
    }
  }
  if(item.steps) for(const step of item.steps) checkItem(step,where+' step '+step.id)
}
for(const d of datasets) checkItem(d,'dataset '+d.id)
let count=0
for(const file of entries) {
  const list = json(file), ids = new Set()
  count += list.length
  for(const x of list) {
    const key = (x.dataset||'')+':'+x.id
    verify(x.id!=null&&!ids.has(key),file+' invalid or duplicate '+key)
    ids.add(key)
    checkItem(x,file+' '+key)
    if(x.dataset) verify(datasets.some(d=>d.id===x.dataset),key+' orphan dataset')
    if(file==='quiz') verify(json('structures').some(s=>s.id===x.answer && s.dataset===x.dataset),key+' invalid answer')
  }
}
for(const r of records) {
  const {id,doi,pmid}=r
  for(const prop of ['id','type','title','author','year','publisher','apa','url','accessed','location']) verify(r[prop],id+' missing '+prop)
  for(const k of ['id','doi','pmid','url','title']) if(r[k]) {
    const key=k+':'+String(r[k]).trim().toLowerCase()
    verify(!seen.has(key),'duplicate '+key)
    seen.add(key)
  }
  verify(r.status==='verified' && /^https:\/\//.test(r.url) && !Number.isNaN(Date.parse(r.accessed)),id+' not verified')
  verify(used.has(id),'orphan '+id)
  if(r.type==='article') verify(doi||pmid,id+' article has no DOI/PMID')
  if(doi) verify(/^10\.\d{4,9}\/[-._;()/:A-Z0-9]+$/i.test(doi)&&r.apa.includes(doi),id+' bad DOI')
  if(pmid) verify(/^[1-9]\d{0,8}$/.test(pmid),id+' bad PMID')
  if(checking) {
    const receipt = {checked:new Date().toISOString(), fingerprint:hash(r), url:r.url}
    if(doi) {
      const crossref = 'https://api.crossref.org/works/'+doi
      const hit = readUrl(crossref)
      receipt.crossref = {url:crossref,status:hit.status}
      let title, found
      if(hit.status===404 && r.type==='dataset') {
        const url = 'https://api.datacite.org/dois/'+doi
        const meta=readUrl(url).json.data.attributes
        receipt.datacite={url,status:200,license:meta.rightsList?.[0]?.rightsUri}
        title=meta.titles[0].title
        found=meta.doi
      } else {
        const meta = hit.json.message
        title=meta.title[0]
        found=meta.DOI
      }
      receipt.doi = found
      receipt.title = title
    }
    if(pmid) {
      await delay(400)
      const url='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id='+pmid+'&retmode=json'
      const pm = readUrl(url).json.result[pmid]
      receipt.pubmed = {url,pmid:pm.uid,title:pm.title,doi:pm.articleids.find(a=>a.idtype==='doi')?.value}
    }
    if(r.type==='standard') {
      // Standards are versioned HTML, not journal identifiers. Preserve the
      // independently fetched receipt; the CLI network can block NEMA.
      const web=JSON.parse(readFileSync('scripts/standard-evidence.json','utf8')).find(x=>x.id===id)
      if(!web||web.probe!==r.probe||web.url!==r.url||!web.sha256)throw Error('Recheck NEMA standard '+id)
      receipt.web=web
      receipt.checked=web.checked
      console.log('Using document receipt (not a live DOI lookup):',id,web.checked)
    }else if(!doi&&!pmid) {
      const res=execFileSync('curl',['--fail','--silent','--show-error','--location','--max-time','35','--retry','2',r.url],{maxBuffer:8*1024*1024})
      verify(res.length>500 && res.toString().toLowerCase().includes(r.probe?.toLowerCase()||r.title.toLowerCase()),id+' missing title marker')
      receipt.web={bytes:res.length,sha256:createHash('sha256').update(res).digest('hex')}
    }
    receipts[id]=receipt
    console.log('Looked up',id, receipt.title||receipt.pubmed?.title||r.url)
  }
  const p=receipts[id]
  verify(p && p.fingerprint===hash(r) && p.url===r.url,id+' missing or stale evidence; run npm run verify:refs')
  if(doi) verify(p?.doi?.toLowerCase()===doi.toLowerCase() && norm(p.title)===norm(r.title) && (p.crossref?.status===200 || (r.type==='dataset'&&p.datacite?.status===200)),id+' DOI/title mismatch')
  if(pmid) verify(p?.pubmed?.pmid===pmid && norm(p.pubmed.title)===norm(r.title) && (!doi||p.pubmed.doi?.toLowerCase()===doi.toLowerCase()),id+' PMID/title/DOI mismatch')
  if(!doi&&!pmid) verify(p?.web?.bytes>500,id+' no web receipt')
}
for(const id of Object.keys(receipts)) verify(records.some(r=>r.id===id),'orphan receipt '+id)
if(failures.length){console.error(failures.join('\n'));process.exit(1)}
if(checking) writeFileSync(receiptFile,JSON.stringify(receipts,null,2)+'\n')
console.log('References OK:',records.length,'verified;',count,'items;',datasets.length,'atlas dataset(s); no duplicates or orphans.')
