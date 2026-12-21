'use client'

import * as React from 'react'
import { Select as SelectPrimitive } from '@base-ui/react/select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const SelectRoot = SelectPrimitive.Root
const SelectGroup = SelectPrimitive.Group

function SelectValue({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn('truncate text-left', className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        'group flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-input bg-card px-3.5 py-2 text-sm font-medium text-foreground shadow-2xs transition-colors hover:border-primary/40 hover:bg-background/60 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 data-[popup-open]:border-primary data-[popup-open]:ring-2 data-[popup-open]:ring-primary/20',
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="shrink-0 text-muted-foreground transition-transform duration-200 group-data-[popup-open]:rotate-180 group-data-[popup-open]:text-primary">
        <ChevronDown className="size-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  sideOffset = 6,
  align = 'start',
  alignItemWithTrigger = false,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Popup> & {
  sideOffset?: number
  align?: 'start' | 'center' | 'end'
  alignItemWithTrigger?: boolean
}) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        sideOffset={sideOffset}
        align={align}
        alignItemWithTrigger={alignItemWithTrigger}
        className="z-50 outline-none"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            'max-h-72 min-w-[max(var(--anchor-width),4.5rem)] overflow-hidden rounded-xl border border-border bg-card p-1.5 text-foreground shadow-lg ring-1 ring-abyss-glow/15 outline-none transition-[opacity,transform] duration-150 ease-out data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0',
            className,
          )}
          {...props}
        >
          <SelectPrimitive.List className="max-h-68 overflow-y-auto outline-none">
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.GroupLabel>) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn('px-2.5 py-1.5 text-xs font-semibold text-muted-foreground', className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center justify-between gap-2 rounded-lg py-2 pr-8 pl-2.5 text-sm font-medium text-foreground outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[highlighted]:bg-muted data-[highlighted]:text-foreground data-[selected]:bg-primary/10 data-[selected]:font-semibold data-[selected]:text-primary',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="truncate">{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2.5 flex items-center justify-center text-primary">
        <Check className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn('my-1 h-px bg-border', className)}
      {...props}
    />
  )
}

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

function extractOptions(children: React.ReactNode): SelectOption[] {
  const out: SelectOption[] = []

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return
    if (child.type === React.Fragment) {
      const fragProps = child.props as { children?: React.ReactNode }
      out.push(...extractOptions(fragProps.children))
      return
    }
    if (child.type === 'option') {
      const props = child.props as React.OptionHTMLAttributes<HTMLOptionElement>
      const rawText = extractText(props.children)
      const val = props.value !== undefined ? String(props.value) : rawText
      out.push({
        value: val,
        label: rawText || val,
        disabled: Boolean(props.disabled),
      })
    }
  })

  return out
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode }
    return extractText(props.children)
  }
  return ''
}

/**
 * Drop-in custom Select compatible with native `<select><option>` usage.
 * Lets every existing filter/form in LearnSphere render the styled Base UI dropdown.
 */
function Select({
  className,
  children,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
  name,
  id,
  form,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-invalid': ariaInvalid,
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const options = React.useMemo(() => extractOptions(children), [children])
  const items = React.useMemo(
    () =>
      Object.fromEntries(options.map((opt) => [opt.value, opt.label])) as Record<
        string,
        string
      >,
    [options],
  )

  const isControlled = value !== undefined
  const firstEnabled = options.find((opt) => !opt.disabled)?.value ?? ''
  const normalizedValue = isControlled
    ? Array.isArray(value)
      ? String(value[0] ?? '')
      : String(value)
    : undefined
  const normalizedDefault =
    defaultValue !== undefined
      ? Array.isArray(defaultValue)
        ? String(defaultValue[0] ?? '')
        : String(defaultValue)
      : firstEnabled

  return (
    <SelectPrimitive.Root<string>
      items={items}
      modal={false}
      disabled={disabled}
      required={required}
      name={name}
      id={id}
      form={form}
      value={isControlled ? normalizedValue : undefined}
      defaultValue={!isControlled ? normalizedDefault : undefined}
      onValueChange={(next) => {
        if (!onChange || next === null) return
        const syntheticEvent = {
          target: { value: next, name: name ?? '' },
          currentTarget: { value: next, name: name ?? '' },
        } as React.ChangeEvent<HTMLSelectElement>
        onChange(syntheticEvent)
      }}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-invalid={ariaInvalid}
        className={cn('w-auto', className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem
            key={`${opt.value}-${opt.label}`}
            value={opt.value}
            disabled={opt.disabled}
          >
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectPrimitive.Root>
  )
}

export {
  Select,
  SelectRoot,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
}
