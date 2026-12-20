import Link from 'next/link'
import { ArrowLeft, Compass } from 'lucide-react'
import { Brand } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { folioMarketingUrl } from '@/lib/folio-seo'
export default function NotFound(){
 return <div className="min-h-dvh bg-[#fcfcfa] text-[#202c39] px-6"><header className="mx-auto max-w-6xl py-7"><Brand/></header><main className="mx-auto flex min-h-[65dvh] max-w-md flex-col justify-center items-start gap-6"><Compass size={38} aria-hidden="true" className="text-[#667b74]"/><p className="text-sm text-[#58636e]">404 · Page not found</p><h1 className="text-3xl font-medium tracking-tight">Let’s get you back on track.</h1><p className="text-base leading-relaxed text-[#58636e]">This page may have moved, or the link is no longer available.</p><div className="flex flex-wrap gap-3"><Button asChild><Link href="/dashboard"><ArrowLeft size={16}/>Open workspace</Link></Button><Button asChild variant="outline"><a href={folioMarketingUrl}>Folio home</a></Button></div></main></div>
}
