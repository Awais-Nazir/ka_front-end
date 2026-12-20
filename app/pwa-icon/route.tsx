import { ImageResponse } from 'next/og'
import { FolioMark } from '@/components/brand'
export function GET(request:Request){const requested=new URL(request.url).searchParams.get('size');const size=requested==='192'?192:512;return new ImageResponse(<div style={{display:'flex',alignItems:'center',justifyContent:'center',width:'100%',height:'100%',background:'#2858cf',color:'#fff'}}><FolioMark size={Math.round(size*.55)}/></div>,{width:size,height:size,headers:{'Cache-Control':'public, max-age=86400'}})}
