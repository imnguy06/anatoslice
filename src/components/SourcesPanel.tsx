import refs from '../data/references.json'
import {useText} from '../stores/study'
import {BookOpen,ChevronDown} from 'lucide-react'
export type Ref=typeof refs[number]
export function Notes({ids}:{ids:string[]}){
  return <sup>{ids.map(id=>{
    const i=refs.findIndex(r=>r.id===id)
    return <a key={id} title={refs[i].title} href={refs[i].url} target="_blank" rel="noreferrer">[{i+1}]</a>
  })}</sup>
}
export function Sources({ids}:{ids:string[]}){
  const t=useText()
  return <details className="sources">
    <summary><BookOpen size={15}/>{t('Nguồn','Sources')} <span className="small-count">{ids.length}</span><ChevronDown size={14}/></summary>
    {ids.map(id=>{
      const i=refs.findIndex(r=>r.id===id),ref=refs[i]
      return <p key={id} className="citation"><a href={ref.url} target="_blank" rel="noreferrer">[{i+1}]</a> {ref.apa}</p>
    })}
  </details>
}
