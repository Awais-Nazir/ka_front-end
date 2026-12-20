'use client'
import { useState } from 'react'
import { BusinessProfileForm } from '@/components/business/profile-form'
import { useBusiness } from '@/lib/business'
import { dashboardPage,dashboardCard,PageHeader } from '@/components/dashboard/page-header'
import { Button } from '@/components/ui/button'

export default function BusinessSettingsPage(){
  const {state,setState,loading,error,refresh}=useBusiness()
  const [saved,setSaved]=useState(false)
  return <div className={dashboardPage}><PageHeader title="Business details" description="Manage the profile and contact information behind your customer chatbot."/>
    {loading?<p role="status">Loading your business…</p>:error?<div role="alert"><p>{error}</p><Button onClick={()=>void refresh()}>Try again</Button></div>:state&&<section className={dashboardCard}>{saved&&<p role="status" className="mb-5 text-sm text-primary">Business details saved.</p>}<BusinessProfileForm initial={state} onSaved={next=>{setState(next);setSaved(true)}}/></section>}
  </div>
}
