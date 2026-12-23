'use client'

import { createPortal } from 'react-dom'
import * as React from 'react'
import Link from 'next/link'
import { Slot } from '@radix-ui/react-slot'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import * as SwitchPrimitive from '@radix-ui/react-switch'
import * as SelectPrimitive from '@radix-ui/react-select'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as DropdownPrimitive from '@radix-ui/react-dropdown-menu'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { ArrowLeftIcon as ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { ArrowUpRightIcon as ArrowUpRight } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { CheckIcon as Check } from '@phosphor-icons/react/dist/csr/Check'
import { CaretDownIcon as ChevronDown } from '@phosphor-icons/react/dist/csr/CaretDown'
import { CaretRightIcon as ChevronRight } from '@phosphor-icons/react/dist/csr/CaretRight'
import { FileTextIcon as FileText } from '@phosphor-icons/react/dist/csr/FileText'
import { CircleNotchIcon as LoaderCircle } from '@phosphor-icons/react/dist/csr/CircleNotch'
import { MinusIcon as Minus } from '@phosphor-icons/react/dist/csr/Minus'
import { MagnifyingGlassIcon as Search } from '@phosphor-icons/react/dist/csr/MagnifyingGlass'
import { SlidersHorizontalIcon } from '@phosphor-icons/react/dist/csr/SlidersHorizontal'
import { DotsThreeIcon } from '@phosphor-icons/react/dist/csr/DotsThree'
import { XIcon as X } from '@phosphor-icons/react/dist/csr/X'
import '@/app/styles/tokens.css'
import '@/app/styles/foundation.css'
import './system.css'

const cx = (...values: (string | undefined | false)[]) => values.filter(Boolean).join(' ')
export function SystemScope({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cx('folio-ui', className)} {...props}/> }

type ButtonProps = React.ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'destructive'
  size?: 'default' | 'small' | 'icon'
  loading?: boolean
  asChild?: boolean
}
export function Button({ variant = 'primary', size = 'default', loading = false, disabled, asChild = false, children, className, type = 'button', onClick, ...props }: ButtonProps) {
  const blocked = disabled || loading
  const shared = { ...props, className: cx('ui-button', className), 'data-variant': variant, 'data-size': size, 'aria-busy': loading || undefined, 'aria-disabled': blocked || undefined }
  if (asChild) return <Slot {...shared} onClick={(event: React.MouseEvent<HTMLButtonElement>) => { if (blocked) event.preventDefault(); else onClick?.(event) }}>{children}</Slot>
  return <button {...shared} type={type} disabled={blocked} onClick={onClick}>{loading && <LoaderCircle className="ui-spinner" size={16} aria-hidden="true"/>}{children}</button>
}
/** Links navigate; trailing arrows distinguish internal and external destinations. */
export function NavigationButton({ href, external = false, children, variant = 'secondary', size = 'default', disabled = false, ...props }: Omit<React.ComponentProps<typeof Link>, 'href' | 'children' | 'className' | 'target' | 'rel'> & { href: string; children: React.ReactNode; external?: boolean; variant?: ButtonProps['variant']; size?: Exclude<ButtonProps['size'], 'icon'>; disabled?: boolean }) {
  const content = <>{children}{external ? <ArrowUpRight size={16} aria-hidden="true"/> : <ArrowRight size={16} aria-hidden="true"/>}{external && <span className="ui-sr-only">(opens in a new tab)</span>}</>
  if (disabled) return <Button variant={variant} size={size} disabled>{content}</Button>
  return <Button asChild variant={variant} size={size}><Link {...props} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{content}</Link></Button>
}
export function Input({ className, ...props }: React.ComponentProps<'input'>) { return <input className={cx('ui-input', className)} {...props}/> }
export function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) { return <textarea className={cx('ui-textarea', className)} {...props}/> }
export function Label({ className, ...props }: React.ComponentProps<'label'>) { return <label className={cx('ui-label', className)} {...props}/> }

type FieldControl = React.ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }>
export function Field({ id, label, description, error, children }: { id: string; label: string; description?: string; error?: string; children: FieldControl }) {
  const helpId = description ? `${id}-help` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [children.props['aria-describedby'], helpId, errorId].filter(Boolean).join(' ') || undefined
  return <div className="ui-field"><Label htmlFor={id}>{label}</Label>{React.cloneElement(children, { id, 'aria-invalid': !!error, 'aria-describedby': describedBy })}{description && <p id={helpId} className="ui-help">{description}</p>}{error && <p id={errorId} className="ui-error" role="alert">{error}</p>}</div>
}
export function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) { return <CheckboxPrimitive.Root className={cx('ui-checkbox', className)} {...props}><CheckboxPrimitive.Indicator><Check className="ui-checkmark" size={14} aria-hidden="true"/><Minus className="ui-indeterminate" size={14} aria-hidden="true"/></CheckboxPrimitive.Indicator></CheckboxPrimitive.Root> }
export function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) { return <SwitchPrimitive.Root className={cx('ui-switch', className)} {...props}><SwitchPrimitive.Thumb className="ui-switch-thumb"/></SwitchPrimitive.Root> }
export function Select({ id, options, placeholder = 'Choose an option', label, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...props }: React.ComponentProps<typeof SelectPrimitive.Root> & { id?: string; label: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean; placeholder?: string; options: { value: string; label: string; disabled?: boolean }[] }) {
  return <SelectPrimitive.Root {...props}><SelectPrimitive.Trigger id={id} aria-label={label} aria-describedby={describedBy} aria-invalid={invalid} className="ui-select-trigger"><SelectPrimitive.Value placeholder={placeholder}/><SelectPrimitive.Icon><ChevronDown size={16} aria-hidden="true"/></SelectPrimitive.Icon></SelectPrimitive.Trigger><SelectPrimitive.Portal><SelectPrimitive.Content className="folio-ui-portal ui-select-menu" position="popper" sideOffset={4}><SelectPrimitive.Viewport>{options.map(option => <SelectPrimitive.Item className="ui-select-item" key={option.value} value={option.value} disabled={option.disabled}><SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText><SelectPrimitive.ItemIndicator><Check size={14} aria-hidden="true"/></SelectPrimitive.ItemIndicator></SelectPrimitive.Item>)}</SelectPrimitive.Viewport></SelectPrimitive.Content></SelectPrimitive.Portal></SelectPrimitive.Root>
}
export function Card({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cx('ui-card', className)} {...props}/> }
export function CardHeader({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cx('ui-card-header', className)} {...props}/> }
export function CardTitle({ className, ...props }: React.ComponentProps<'h3'>) { return <h3 className={cx('ui-card-title', className)} {...props}/> }
export function CardContent({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cx('ui-card-content', className)} {...props}/> }
export function Badge({ tone = 'neutral', className, ...props }: React.ComponentProps<'span'> & { tone?: 'neutral' | 'success' | 'warning' | 'danger' }) { return <span className={cx('ui-badge', className)} data-tone={tone} {...props}/> }
export const Tabs = TabsPrimitive.Root
export function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) { return <TabsPrimitive.List className={cx('ui-tabs-list', className)} {...props}/> }
export function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) { return <TabsPrimitive.Trigger className={cx('ui-tabs-trigger', className)} {...props}/> }
export function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) { return <TabsPrimitive.Content className={cx('ui-tabs-content', className)} {...props}/> }
export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close
export function DialogContent({ children, className, size = 'default', closeDisabled = false, ...props }: React.ComponentProps<typeof DialogPrimitive.Content> & { size?: 'small' | 'default' | 'large'; closeDisabled?: boolean }) {
  return <DialogPrimitive.Portal><DialogPrimitive.Overlay className="folio-ui-portal ui-dialog-overlay"/><DialogPrimitive.Content className={cx('folio-ui-portal ui-dialog', className)} data-size={size} {...props}>{children}<DialogPrimitive.Close className="ui-dialog-close" aria-label="Close dialog" disabled={closeDisabled}><X size={18} aria-hidden="true"/></DialogPrimitive.Close></DialogPrimitive.Content></DialogPrimitive.Portal>
}
export function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) { return <DialogPrimitive.Title className={cx('ui-dialog-title', className)} {...props}/> }
export function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) { return <DialogPrimitive.Description className={cx('ui-help', className)} {...props}/> }
export const DropdownMenu = DropdownPrimitive.Root
export const DropdownMenuTrigger = DropdownPrimitive.Trigger
export function DropdownMenuContent({ className, sideOffset = 4, ...props }: React.ComponentProps<typeof DropdownPrimitive.Content>) { return <DropdownPrimitive.Portal><DropdownPrimitive.Content className={cx('folio-ui-portal ui-menu', className)} sideOffset={sideOffset} {...props}/></DropdownPrimitive.Portal> }
export function DropdownMenuItem({ className, destructive, ...props }: React.ComponentProps<typeof DropdownPrimitive.Item> & { destructive?: boolean }) { return <DropdownPrimitive.Item className={cx('ui-menu-item', className)} data-destructive={destructive || undefined} {...props}/> }
export function DropdownMenuSeparator() { return <DropdownPrimitive.Separator className="ui-menu-separator"/> }
export function Tooltip({ children, content }: { children: React.ReactElement; content: string }) { return <TooltipPrimitive.Provider delayDuration={200}><TooltipPrimitive.Root><TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger><TooltipPrimitive.Portal><TooltipPrimitive.Content className="folio-ui-portal ui-tooltip" sideOffset={8}>{content}</TooltipPrimitive.Content></TooltipPrimitive.Portal></TooltipPrimitive.Root></TooltipPrimitive.Provider> }
export function Toast({ open, onOpenChange, title, description }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string }) {
  React.useEffect(() => { if (!open) return; const timer = window.setTimeout(() => onOpenChange(false), 6000); return () => window.clearTimeout(timer) }, [open, onOpenChange])
  return <div className="ui-toast-region" role="status" aria-live="polite" aria-atomic="true">{open && <div className="ui-toast"><div><strong>{title}</strong>{description && <p>{description}</p>}</div><Button variant="tertiary" size="icon" aria-label="Dismiss notification" onClick={() => onOpenChange(false)}><X size={16} aria-hidden="true"/></Button></div>}</div>
}
export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) { return <div className="ui-empty"><FileText size={24} aria-hidden="true"/><h3>{title}</h3><p>{description}</p>{action}</div> }
export function Skeleton({ className, ...props }: React.ComponentProps<'div'>) { return <div aria-hidden="true" className={cx('ui-skeleton', className)} {...props}/> }
export function Table({ children, label }: { children: React.ReactNode; label: string }) { return <div className="ui-table-wrap" role="region" aria-label={label} tabIndex={0}><table className="ui-table"><caption className="ui-sr-only">{label}</caption>{children}</table></div> }
export type BackTarget = { label: string; href: string; onClick?: never } | { label: string; onClick: () => void; href?: never }
export function BackButton({ iconOnly = false, ...target }: BackTarget & { iconOnly?: boolean }) {
  const content = <><ArrowLeft size={18} aria-hidden="true"/>{!iconOnly && <span>{target.label}</span>}</>
  const button = typeof target.href === 'string'
    ? <Button asChild variant="tertiary" size={iconOnly ? 'icon' : 'default'}><Link href={target.href} aria-label={target.label}>{content}</Link></Button>
    : <Button variant="tertiary" size={iconOnly ? 'icon' : 'default'} aria-label={target.label} onClick={target.onClick}>{content}</Button>
  return iconOnly ? <Tooltip content={target.label}>{button}</Tooltip> : button
}
// WhatsApp glyph from Simple Icons v13 (CC0), https://simpleicons.org/
export function WhatsAppMark({size=20}: {size?:number}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="wa-brand">
    <circle cx="12" cy="12" r="12" fill="#25D366"/>
    <path transform="translate(3 3) scale(.75)" fill="white" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
}

// Outside the application frame, standalone pages keep their own heading.
export const HeaderContextSlot = React.createContext<HTMLElement | null | undefined>(undefined)
export function HeaderContext({children}: {children:React.ReactNode}) {
  const slot = React.useContext(HeaderContextSlot)
  if (slot === undefined) return <h1>{children}</h1>
  return slot ? createPortal(children, slot) : null
}

export const HeaderSlot = React.createContext<HTMLElement | null | undefined>(undefined)
export function HeaderActions({children}: {children:React.ReactNode}) {
  const slot=React.useContext(HeaderSlot)
  return slot === undefined ? children : slot ? createPortal(children,slot) : null
}

export function PageHeader({ title, description, breadcrumbs = [], action, back, headingLevel = 'h1' }: { title: string; description?: string; breadcrumbs?: { label: string; href?: string }[]; action?: React.ReactNode; back?: BackTarget; headingLevel?: 'h1' | 'h2' }) {
  const slot=React.useContext(HeaderSlot)
  if(slot !== undefined && headingLevel==='h1' && !breadcrumbs.length && !back) {
    return <>
      {action && <HeaderActions>{action}</HeaderActions>}
      {description && <p className="workspace-context">{description}</p>}
    </>
  }
  const Heading = headingLevel
  return <header className="ui-page-header">{breadcrumbs.length > 0 && <nav aria-label="Breadcrumb"><ol className="ui-breadcrumbs">{breadcrumbs.map((item,index) => <li key={item.label}>{index > 0 && <ChevronRight size={12} aria-hidden="true"/>}{item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</li>)}</ol></nav>}<div className="ui-page-header-row"><div className="ui-page-heading">{back && <BackButton {...back} iconOnly/>}<div><Heading>{title}</Heading>{description && <p>{description}</p>}</div></div>{action && <div className="ui-page-header-action">{action}</div>}</div></header>
}
export function DialogHeader({ title, description }: { title: string; description: string }) { return <header className="ui-modal-header"><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></header> }
export function DialogBody({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cx('ui-modal-body', className)} {...props}/> }
export function DialogFooter({ className, ...props }: React.ComponentProps<'div'>) { return <footer className={cx('ui-modal-footer', className)} {...props}/> }

type FilterOption = { value: string; label: string; disabled?: boolean }
type FilterDefinition = { id: string; label: string; value: string; defaultValue?: string; options: FilterOption[]; onChange: (value: string) => void }
export function FilterBar({ label = 'Filters', search, filters = [], onClear, resultLabel, disabled = false, compactOnMobile = false }: { compactOnMobile?: boolean; label?: string; search?: { id?: string; label?: string; placeholder?: string; value: string; onChange: (value: string) => void }; filters?: FilterDefinition[]; onClear?: () => void; resultLabel?: string; disabled?: boolean }) {
  const generatedId = React.useId()
  const [expanded,setExpanded] = React.useState(false)
  const searchId = search?.id || `${generatedId}-search`
  const activeCount = (search?.value.trim() ? 1 : 0) + filters.filter(filter => filter.value !== (filter.defaultValue ?? 'all')).length
  return <section className="ui-filter-bar" data-compact-mobile={compactOnMobile} aria-label={label}><div className="ui-filter-controls">{search && <div className="ui-filter-search"><Label htmlFor={searchId}>{search.label || 'Search'}</Label><div><Search size={16} aria-hidden="true"/><Input id={searchId} type="search" placeholder={search.placeholder || 'Search'} value={search.value} disabled={disabled} onChange={event => search.onChange(event.target.value)}/></div></div>}{compactOnMobile&&filters.length>0&&<Button variant="tertiary" className="ui-filter-toggle" disabled={disabled} aria-expanded={expanded} aria-controls={`${generatedId}-advanced`} onClick={()=>setExpanded(value=>!value)}><SlidersHorizontalIcon size={16} aria-hidden="true"/>Filters</Button>}<div className="ui-filter-extra" id={`${generatedId}-advanced`} data-expanded={expanded}>{filters.map(filter => <div className="ui-filter-select" key={filter.id}><Label htmlFor={filter.id}>{filter.label}</Label><Select id={filter.id} label={filter.label} value={filter.value} onValueChange={filter.onChange} options={filter.options} disabled={disabled}/></div>)}</div>{activeCount > 0 && onClear && <Button variant="tertiary" disabled={disabled} onClick={onClear}>Clear filters</Button>}</div>{(resultLabel || activeCount > 0) && <div className="ui-filter-summary">{resultLabel && <p role="status" aria-live="polite">{resultLabel}</p>}{activeCount > 0 && <Badge>{activeCount} active {activeCount === 1 ? 'filter' : 'filters'}</Badge>}</div>}</section>
}

type DangerProps={
  label:string;description:string;disabled?:boolean;onConfirm:()=>Promise<void>
}
export function RowActions({name,children,danger,hideDanger}:{
  name:string;children:React.ReactNode;danger:DangerProps;hideDanger?:boolean
}) {
  if(hideDanger)return <DropdownMenu><DropdownMenuTrigger asChild><Button size="icon" variant="tertiary" aria-label={'More actions for '+name}><DotsThreeIcon size={20}/></Button></DropdownMenuTrigger><DropdownMenuContent align="end">{children}</DropdownMenuContent></DropdownMenu>
  return <DangerAction {...danger} menuName={name}>{children}</DangerAction>
}

export function DangerAction({label,description,disabled,onConfirm,menuName,children}:DangerProps & {
  menuName?:string;children?:React.ReactNode
}) {
  const trigger=React.useRef<HTMLButtonElement>(null)
  const [open,setOpen]=React.useState(false)
  const [busy,setBusy]=React.useState(false)
  async function confirm(){
    if(busy||disabled)return
    setBusy(true)
    try{await onConfirm();setOpen(false)}finally{setBusy(false)}
  }
  return <Dialog open={open} onOpenChange={value=>{if(!busy)setOpen(value)}}>
    {menuName?<DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button ref={trigger} size="icon" variant="tertiary" disabled={disabled} aria-label={'More actions for '+menuName}><DotsThreeIcon size={20}/></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {children}
        <DropdownMenuItem destructive onSelect={()=>setOpen(true)}>{label}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>:<DialogTrigger asChild><Button className="danger-action" variant="tertiary" disabled={disabled}>{label}</Button></DialogTrigger>}
    <DialogContent closeDisabled={busy} onCloseAutoFocus={event=>{if(trigger.current){event.preventDefault();trigger.current.focus()}}}>
      <DialogHeader title={label+'?'} description={description}/>
      <DialogFooter>
        <Button variant="secondary" disabled={busy} onClick={()=>setOpen(false)}>Cancel</Button>
        <Button variant="destructive" disabled={disabled} loading={busy} onClick={confirm}>{label}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
}
