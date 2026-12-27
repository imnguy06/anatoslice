/** Editorial aid only. Candidate APA records go to .cache, not the app.
 * Read the actual passages and reconcile any discrepancies before inclusion.
 * The independent check:refs verifier stores the accepted release receipts. */
import { execFileSync } from 'node:child_process'
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
const papers = {
  'heart-axes': [
    '17707319',
    '2706116',
    'Step 1 · cardiac apex; step 2 · midpoint of the mitral valve; short-axis plane',
  ],
  'pulmonary-anatomy': [
    '30057869',
    '6039811',
    'Pulmonary arterial anatomy · main pulmonary artery and bifurcation',
  ],
  'mpa-reference': [
    '22178898',
    '3275437',
    'CT measurements · Figure 1 · healthy referent sample · Conclusions',
  ],
  'ctr-pa': ['34066783', '8125954', 'Cardiothoracic ratio measurement · PA projection · 0.42–0.50'],
  'sternum-ct': ['27413263', '4931775', 'Normal anatomy · Figure 3 · Manubriosternal joint'],
  'oks-paper': [
    '33659588',
    '7890148',
    'Specimen ID / Side · MRI files by specimen · imaging protocol · oks001 (Cartilage)',
  ],
  'meniscus-mri': ['33101555', '7571514', 'Menisci · normal anatomy and MRI appearance'],
  'pleural-imaging': ['38482187', '10928554', 'Pleural thickening and pleural effusion · Fig. 1'],
  'pleural-hu': ['28289482', '5330209', 'Summary · Material and Methods · Discussion'],
  recess: ['36237707', '9431844', 'Fluid in pericardial recess and sinus · Superior aortic recess'],
  'renal-review': [
    '31900669',
    '6942066',
    'Bosniak classification system for renal cysts · Category I renal cysts · Renal abscess',
  ],
  'bosniak-pitfalls': [
    '33484283',
    '8751648',
    'Interpretive pitfalls · Technical pitfalls · Pseudoenhancement',
  ],
  'pdac-mimics': [
    '30386851',
    '6208287',
    'Imaging Features of PDAC · Imaging Features of Neoplastic Mimics · Imaging Features of Inflammatory Mimics',
  ],
  'pdac-ct': [
    '32335790',
    '7183518',
    'Small and isoattenuating PDAC · Uncinate process PDAC · Evolving imaging criteria for tumor resectability',
  ],
  'pdac-history': ['28634594', '5468763', 'Case 2', 'case'],
  'stroke-mimics': ['29934921', '6206386', 'Acute ischaemic stroke · Fig. 1 · Seizure'],
  'stroke-mri': ['38003957', '10673396', 'Diffusion-weighted imaging · §3.4.3 Acute · T2 shine through'],
  'stroke-history': ['10588111', '7657789', 'Case Reports · Case 2', 'case'],
  'glioma-guide': ['39233205', '11418107', 'Presentation · Diagnostic imaging · Figs. 1–2'],
  'glioma-who': ['38927556', '11202067', 'Adult-type diffuse gliomas · molecular markers'],
  'glioma-clinic': ['41458936', '12741841', 'Abstract · Methods · Results'],
  'glioma-mri': ['28486641', '5581219', 'Conventional magnetic resonance imaging features · Structural MRI'],
  garden: ['29389800', '6259691', 'Description · Fig. 1 · Limitations'],
  'neck-history': ['41005130', '12508903', 'Abstract · Case presentation', 'case'],
  'pelvis-lines': ['34409477', '8801847', 'Shenton arc or line'],
  'hip-review': [
    '36538067',
    '10509135',
    'Classification systems of hip osteoarthritis · Radiological diagnosis of hip osteoarthritis',
  ],
  'hip-primer': ['29309269', '5760056', 'Etiologies and risk factors · Clinical presentation'],
  'hip-xray': ['27536615', '4972716', 'Standard radiographic techniques · Evaluation of images · Fig. 6'],
}
const data = {
  ts1: [
    '10.5281/zenodo.6802614',
    'Version 1.0 · s0372 · ct.nii.gz, heart_{atrium,ventricle}_{left,right}, heart_myocardium, pulmonary_artery',
  ],
  oks: ['10.18735/4e78-1311', 'MRI_JointMech · license.txt · mri/mri-oks001 · Cartilage 3D T1 FS'],
  isles: [
    '10.5281/zenodo.7960856',
    'ISLES-2022.zip · sub-strokecase0102/ses-0001 · dwi, adc, derivatives/msk',
  ],
  warsaw: [
    '10.5281/zenodo.22205631',
    'v3 · 2_1_preop_scans_coreg · 3_1_preop_masks · 127_0 · segment_1, segment_3',
  ],
  suman: [
    '10.5281/zenodo.5510650',
    'C3N_00249 · Volume files · Pancreas_segmentations · Tumor_segmentations · Metadata.xlsx, serial 26',
  ],
  cptac: ['10.7937/k9/tcia.2018.sc20fo18', 'Radiology images · CPTAC-PDA · C3N-00249 · TCIA'],
  'mni-t2': ['10.5281/zenodo.15470657', 'Version 1 · icbm_mni152_t2_09a_sym_bet.nii.gz · Rights'],
}
const folder = '.cache/registry/'
mkdirSync(folder, { recursive: true })
const accessed = '2026-12-27'
async function fetchRecord(id, url) {
  const path = folder + id + '.json'
  if (!existsSync(path)) {
    await delay(650)
    const body = execFileSync('curl', ['-fsSL', '--max-time', '28', '--retry', '2', url], {
      encoding: 'utf8',
      maxBuffer: 2e6,
    })
    writeFileSync(path, JSON.stringify(JSON.parse(body)))
  }
  return JSON.parse(readFileSync(path, 'utf8'))
}
function name(s) {
  if (typeof s === 'string')
    return s.replace(/ ([A-Z]+)$/, (_, i) => ', ' + [...i].map((c) => c + '.').join(' '))
  if (!s.familyName) return s.name
  return (
    s.familyName +
    ', ' +
    s.givenName
      .split(/\s+/)
      .filter(Boolean)
      .map((k) => k[0] + '.')
      .join(' ')
  )
}
function list(people) {
  return people.length > 20
    ? people.slice(0, 19).join(', ') + ', … ' + people.at(-1)
    : people.length > 1
      ? people.slice(0, -1).join(', ') + ', & ' + people.at(-1)
      : people[0]
}
const items = []
for (const [id, [pmid, pmc, location, level]] of Object.entries(papers)) {
  try {
    const pm = (
      await fetchRecord(
        id,
        'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=' + pmid + '&retmode=json',
      )
    ).result[pmid]
    const find = (tag) => pm.articleids.find((a) => a.idtype === tag)?.value
    if (find('pmc') !== 'PMC' + pmc) throw Error('PMCID mismatch ' + find('pmc'))
    const doi = find('doi') ?? null,
      title = pm.title.replace(/\.$/, '')
    const url = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC' + pmc + '/'
    const people = pm.authors.map((a) => name(a.name)),
      year = Number(pm.pubdate.slice(0, 4))
    const volume = pm.volume,
      issue = pm.issue,
      pages = pm.pages.replace(/-/g, '–')
    const publisher = pm.fulljournalname
    const apa =
      list(people) +
      ' (' +
      year +
      '). ' +
      title +
      (title.endsWith('?') ? '' : '.') +
      ' ' +
      publisher +
      ', ' +
      volume +
      (issue ? '(' + issue + ')' : '') +
      (pages ? ', ' + pages : '') +
      '. ' +
      (doi ? 'https://doi.org/' + doi : url)
    items.push({
      id,
      type: 'article',
      level,
      author: people.join('; '),
      year,
      title,
      publisher,
      volume,
      issue,
      pages,
      pmid,
      doi,
      url,
      apa,
      location,
      accessed,
      status: 'verified',
    })
    console.log(id, title, year, volume, issue, pages, doi)
  } catch (e) {
    console.error(id, e.message)
  }
}
for (const [id, [doi, location]] of Object.entries(data)) {
  try {
    const m = (await fetchRecord(id, 'https://api.datacite.org/dois/' + doi)).data.attributes
    const people = m.creators.map(name),
      year = m.publicationYear,
      title = m.titles[0].title.replace(/\.$/, '')
    const publisher = m.publisher
    const url =
      id === 'oks'
        ? 'https://doi.org/' + doi
        : id === 'cptac'
          ? 'https://www.cancerimagingarchive.net/collection/cptac-pda/'
          : 'https://zenodo.org/records/' + doi.split('.').at(-1)
    const apa =
      list(people) +
      ' (' +
      year +
      '). ' +
      title +
      (m.version ? ' (Version ' + m.version + ')' : '') +
      ' [Data set]. ' +
      publisher +
      '. https://doi.org/' +
      doi
    console.log(
      id,
      people.length,
      year,
      m.version,
      m.rightsList?.map((x) => x.rightsIdentifier ?? x.rights),
      title,
    )
    items.push({
      id,
      type: 'dataset',
      author: people.join('; '),
      year,
      title,
      publisher,
      doi,
      pmid: null,
      url,
      apa,
      location,
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      accessed,
      status: 'verified',
    })
  } catch (e) {
    console.error(id, e.message)
  }
}
writeFileSync('.cache/path-sources.json', JSON.stringify(items, null, 2) + '\n')
