import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, Ref, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'default' | 'outline' | 'ghost' | 'destructive' | 'secondary';
type Size = 'sm' | 'default' | 'icon';

export function Button({ variant = 'default', size = 'default', className, type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:pointer-events-none disabled:opacity-50',
        variant === 'default' && 'bg-primary text-primary-foreground hover:opacity-90',
        variant === 'destructive' && 'bg-destructive text-white hover:opacity-90',
        variant === 'outline' && 'border bg-card hover:bg-accent',
        variant === 'secondary' && 'bg-muted hover:bg-accent',
        variant === 'ghost' && 'hover:bg-accent',
        size === 'default' && 'h-9 px-3.5 text-sm',
        size === 'sm' && 'h-8 px-2.5 text-[13px]',
        size === 'icon' && 'h-8 w-8',
        className,
      )}
      {...props}
    />
  );
}

const fieldClass = 'w-full rounded-lg border bg-card px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:opacity-50';

export function Input({ className, ref, ...props }: InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }) {
  return <input ref={ref} className={cn(fieldClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldClass, 'min-h-20 resize-y', className)} {...props} />;
}

export function Select({ className, label, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="sr-only">{label}</span>}
      <select className={cn(fieldClass, 'appearance-none pr-8', className)} {...props}>
        {children}
      </select>
    </label>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn('rounded-xl border bg-card text-card-foreground shadow-sm', className)}>{children}</section>;
}

export function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-[13px] font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

export function Badge({ className, children, style }: { className?: string; children: ReactNode; style?: React.CSSProperties }) {
  return (
    <span style={style} className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium', className)}>
      {children}
    </span>
  );
}

export function IconButton(props: ButtonHTMLAttributes<HTMLButtonElement> & { 'aria-label': string }) {
  const { className, ...rest } = props;
  return <Button variant="ghost" size="icon" className={cn('text-muted-foreground hover:text-foreground', className)} {...rest} />;
}
