 'use client'
import {useEffect, useState} from 'react'
import {API_BASE_URL} from './api'
export interface ProductInfo {
 max_upload_size_mb: number; max_pdf_pages: number; max_documents: number; max_uploads_per_day: number;
 max_messages_per_day?: number;
 pricing: string; answer_provider: string; embedding_provider: string;
 password_recovery_available: boolean; support_email: string | null;
 demo_questions_per_hour: number; sample_documents: {name: string; text: string}[];
}
export function upgradeRequestLink(supportEmail?: string | null) {
 const address = supportEmail?.trim() || 'hello@awaisnazir.tech'
 return `mailto:${encodeURI(address)}?subject=${encodeURIComponent('Folio plan upgrade request')}`
}
export function useProductInfo() {
 const [info, setInfo] = useState<ProductInfo | null>(null)
 useEffect(() => {const controller=new AbortController();fetch(`${API_BASE_URL}/product-info`, {signal:controller.signal}).then(r=>{if(!r.ok) throw Error();return r.json()}).then(setInfo).catch(()=>{});return()=>controller.abort()},[])
 return info
}
