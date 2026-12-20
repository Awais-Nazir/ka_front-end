import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
 return {id:'/dashboard',name:'Folio by Saswares',short_name:'Folio',description:'Your business knowledge and customer inquiries.',start_url:'/dashboard',scope:'/',display:'standalone',background_color:'#fcfcfa',theme_color:'#2858cf',icons:[{src:'/pwa-icon?size=192',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/pwa-icon?size=512',sizes:'512x512',type:'image/png',purpose:'any'},{src:'/pwa-icon?size=512&maskable=1',sizes:'512x512',type:'image/png',purpose:'maskable'}]}
}
