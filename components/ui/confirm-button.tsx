'use client'

import { Button } from './button'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './alert-dialog'

export function ConfirmButton({ label, description, disabled, quiet, destructive, onConfirm }: {
  label: string
  description: string
  disabled?: boolean
  quiet?: boolean
  destructive?: boolean
  onConfirm: () => void
}) {
  return <AlertDialog>
    <AlertDialogTrigger asChild>
      <Button type="button" disabled={disabled} variant={quiet ? 'link' : 'default'}>{label}</Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{label}?</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction variant={destructive ? 'destructive' : 'default'} disabled={disabled} onClick={onConfirm}>{label}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
}
