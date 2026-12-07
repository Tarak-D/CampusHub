import * as DialogPrimitive from '@radix-ui/react-dialog'
import { cva, type VariantProps } from 'class-variance-authority'
import { X } from 'lucide-react'
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cn } from '../lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-light-primary text-light-on-primary shadow-sm hover:bg-light-on-primary-container',
        secondary: 'border border-light-outline-variant bg-light-surface text-light-on-surface shadow-sm hover:bg-light-surface-subtle',
        outline: 'border border-light-outline-variant bg-light-surface text-light-primary hover:bg-light-primary-container',
        ghost: 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>

export function Button({ className, variant, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />
}

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn('bg-light-surface border border-light-outline-variant rounded-lg p-5 shadow-sm', className)} {...props}>
      {children}
    </section>
  )
}

const badgeVariants = cva('inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-md', {
  variants: {
    variant: {
      neutral: 'bg-light-surface-container text-light-on-secondary-container',
      info: 'bg-light-primary-container text-light-on-primary-container',
      success: 'bg-light-success-container text-light-on-success-container',
      warning: 'bg-light-warning-container text-light-on-warning-container',
      error: 'bg-light-error-container text-light-on-error-container',
    },
  },
  defaultVariants: { variant: 'neutral' },
})

export function Badge({
  className,
  variant,
  ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full rounded bg-light-surface-subtle border border-light-outline-variant font-body text-body-md text-light-on-surface px-3.5 py-2 placeholder:text-light-on-surface-variant focus:bg-light-surface focus:border-brand-blue focus:ring-2 focus:ring-light-primary-container focus:outline-none transition-colors duration-state-change',
        className,
      )}
      {...props}
    />
  )
}

export function NativeSelect({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'rounded bg-light-surface-subtle border border-light-outline-variant font-body text-body-sm text-light-on-surface py-2 pl-3 pr-8 focus:bg-light-surface focus:border-brand-blue focus:ring-2 focus:ring-light-primary-container focus:outline-none',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'w-full rounded bg-light-surface-subtle border border-light-outline-variant font-body text-body-md text-light-on-surface px-3.5 py-2 placeholder:text-light-on-surface-variant focus:bg-light-surface focus:border-brand-blue focus:ring-2 focus:ring-light-primary-container focus:outline-none transition-colors duration-state-change resize-y',
        className,
      )}
      {...props}
    />
  )
}

export function Modal({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-light-on-surface/40" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-light-outline-variant bg-light-surface p-6 shadow-lg">
          <div className="mb-gutter-md flex items-center justify-between">
            <DialogPrimitive.Title className="font-headline text-title-lg text-light-on-surface">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" className="h-8 w-8 p-0" aria-label="Close modal"><X className="h-4 w-4" /></Button>
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export function ErrorNotice({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded border border-light-outline-variant bg-light-error-container p-3 font-body text-body-sm text-light-on-error-container">
      {message}
    </div>
  )
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return <p className="py-10 text-center font-body text-body-md text-light-on-surface-variant">{label}</p>
}

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-light-surface-container text-light-on-surface-variant">
        <span aria-hidden="true">⌕</span>
      </div>
      <div>
        <h3 className="font-title text-title-md text-light-on-surface">{title}</h3>
        <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">{description}</p>
      </div>
      {children}
    </div>
  )
}
