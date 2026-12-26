import {useEffect,useLayoutEffect,useState,useRef,useMemo} from 'react'
import type {PointerEvent} from 'react'
import {useShallow} from 'zustand/react/shallow'
import {ScanLine,Crosshair} from 'lucide-react'
import {axNames} from '../lib/catalog'
import {step,change,get,shownames,useStudy,useText} from '../stores/study'
import {identityTilt,linearIndex,clamp} from '../lib/space'
import type {Axis} from '../lib/space'
import {labelAt} from '../lib/volume'
import type {Volume} from '../lib/volume'
import {createRenderer,frame,toWorld} from '../lib/reslice'
import type {XY} from '../lib/reslice'
import {drawOverlay} from '../lib/overlay'
import {Button,PaneTitle,Tooltip} from './ui'

export type SliceProps={v:Volume;axis:Axis;name:string}
export default function SliceViewer({v,axis,name}:SliceProps){
  const lang=useStudy(s=>s.lang),t=useText()
  const [w,h]=useSize()
  const overlay=useRef<HTMLCanvasElement>(null),canvas=useRef<HTMLCanvasElement>(null)
  const renderer=useRef<ReturnType<typeof createRenderer>|null>(null)
  const [error,fail]=useState(false),[hint,setHint]=useState<{name:string;pos:XY}|null>(null)
  const d=useStudy(useShallow(s=>({
    point:s.point,tilt:s.axis===axis?s.tilt:identityTilt,quarter:s.quarter,flip:s.flip,
    zoom:s.zoom,pan:s.pan,ww:s.ww,wl:s.wl,invert:s.invert,
    selected:s.hidden.includes(s.selected)?0:s.selected,hovered:s.hidden.includes(s.hovered)?0:s.hovered,showCross:s.showCross,
  })))
  const current=useStudy(s=>s.axis===axis),tool=useStudy(s=>s.tool),low=useStudy(s=>s.low)
  const mpr=useStudy(s=>s.layout==='mpr')
  const f=useMemo(()=>frame(v,axis,w[0],w[1],d),[v,axis,w,d])
  const dpr=low?1:Math.min(devicePixelRatio,1.65)
  useLayoutEffect(()=>{
    const el=canvas.current!
    try{
      renderer.current=createRenderer(el,v)
      fail(false)
    }catch(err){console.error(err);fail(true)}
    return ()=>{renderer.current?.dispose();renderer.current=null}
  },[v])
  useLayoutEffect(()=>{
    if(!f.w||!f.h||!renderer.current)return
    renderer.current.render(f,dpr)
    drawOverlay(overlay.current!,dpr,f)
  },[dpr,f])
  useEffect(()=>{
    const container=h.current!
    const scroll=(e:WheelEvent)=>{
      e.preventDefault()
      if(e.ctrlKey||e.metaKey){change({zoom:clamp(get().zoom*Math.exp(-e.deltaY/420),.25,8)});return}
      if(e.deltaY)step(Math.sign(e.deltaY),axis)
    }
    container.addEventListener('wheel',scroll,{passive:false})
    return ()=>container.removeEventListener('wheel',scroll)
  },[axis,h])
  const pos=(e:PointerEvent<HTMLDivElement>):XY=>{
    const r=e.currentTarget.getBoundingClientRect()
    return [e.clientX-r.left,e.clientY-r.top]
  }
  const down=useRef<XY|null>(null)
  const pick=(e:PointerEvent<HTMLDivElement>)=>{
    const p=toWorld(pos(e),f)
    if(linearIndex(p,v)<0)return
    if(!current&&mpr)change({axis,tilt:[0,0]})
    get().move(p,true)
  }
  const onDown=(e:PointerEvent<HTMLDivElement>)=>{
    if(e.button!==0)return
    e.currentTarget.setPointerCapture(e.pointerId)
    down.current=pos(e)
    setHint(null)
    pick(e)
  }
  const onMove=(e:PointerEvent<HTMLDivElement>)=>{
    if(down.current){pick(e);return}
    const [x,y]=pos(e),s=get()
    const id=labelAt(v,toWorld([x,y],f))
    const item=s.items.find(it=>it.id===id&&!s.hidden.includes(id))
    if(s.hovered!==(item?.id||0))change({hovered:item?.id||0})
    if(item&&shownames(s))setHint({name:item[lang],pos:[clamp(x+10,4,f.w-166),Math.min(y+14,f.h-42)]})
    else if(hint)setHint(null)
  }
  return <section className={'pane slice '+(mpr&&current?'current':'')} data-pane={name}>
    <PaneTitle icon={ScanLine} title={<span>{v.modality} · {axNames[axis][lang]}{d.tilt.some(Boolean)?t(' nghiêng',' oblique'):''}</span>} name={name}>
      <Button label={t('Đường tham chiếu','Crosshair')} icon={Crosshair} size={15} active={d.showCross} onClick={()=>change({showCross:!d.showCross})}/>
    </PaneTitle>
    <div className={'image-area '+tool} ref={h} onContextMenu={e=>e.preventDefault()} onPointerDown={onDown} onPointerMove={onMove}
      onLostPointerCapture={()=>{down.current=null}} onPointerLeave={()=>{setHint(null);if(get().hovered)change({hovered:0})}}>
      <canvas className="scan" ref={canvas} aria-label={v.modality+' '+axNames[axis][lang]+' '+(f.b.index+1)} data-index={f.b.index}/>
      <canvas className="overlay" ref={overlay} aria-hidden/>
      {hint&&<Tooltip name={hint.name} x={hint.pos[0]} y={hint.pos[1]}/>}
      {error&&<p role="alert" className="failure">{t('Không đủ bộ nhớ đồ họa hoặc WebGL 2 không khả dụng. Thử tải lại.','GPU memory or WebGL 2 unavailable. Try reloading.')}</p>}
    </div>
  </section>
}
function useSize(){
  const ref=useRef<HTMLDivElement>(null)
  const [size,set]=useState<XY>([0,0])
  useLayoutEffect(()=>{
    const el=ref.current!
    const resize=()=>{
      const x=el.clientWidth,y=el.clientHeight
      set(old=>old[0]===x&&old[1]===y?old:[x,y])
    }
    const ro=new ResizeObserver(resize)
    ro.observe(el);resize()
    return ()=>ro.disconnect()
  },[])
  return [size,ref] as const
}
