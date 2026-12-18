import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { fieldA11y } from '@/lib/fieldA11y'
import { MESSAGE_MAX_LENGTH, messageSchema, type MessageInput } from '../schemas'

type MessageFormProps = {
  id: string
  label: string
  placeholder?: string
  submitLabel?: string
  pending: boolean
  // Başarılı olursa form temizlenir; hata durumunda metin korunur.
  onSend: (content: string) => Promise<unknown>
}

export function MessageForm({
  id,
  label,
  placeholder,
  submitLabel = 'Gönder',
  pending,
  onSend,
}: MessageFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<MessageInput>({
    resolver: zodResolver(messageSchema),
    defaultValues: { content: '' },
  })
  const length = useWatch({ control, name: 'content' })?.length ?? 0
  const error = errors.content?.message

  const submit = handleSubmit(async ({ content }) => {
    try {
      await onSend(content)
      reset({ content: '' })
    } catch {
      // Hata, çağıran bileşende ErrorAlert ile gösterilir.
    }
  })

  return (
    <form className="grid gap-2" noValidate onSubmit={submit}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Textarea
        rows={3}
        maxLength={MESSAGE_MAX_LENGTH}
        placeholder={placeholder}
        {...fieldA11y(id, error)}
        {...register('content')}
        onKeyDown={(event) => {
          // Ctrl/Cmd + Enter gönderir; düz Enter yeni satır açar.
          if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault()
            void submit()
          }
        }}
      />
      <div className="flex items-center justify-between gap-2">
        {error ? (
          <p id={`${id}-error`} className="text-sm text-destructive">
            {error}
          </p>
        ) : (
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {length}/{MESSAGE_MAX_LENGTH}
          </span>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? 'Gönderiliyor…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
