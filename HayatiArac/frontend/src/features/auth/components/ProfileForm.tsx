import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import { ErrorAlert } from '@/components/ErrorAlert'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { advertKeys } from '@/features/adverts/api'
import { applyServerFieldErrors } from '@/lib/api/formErrors'
import { fieldA11y } from '@/lib/fieldA11y'
import { updateProfile, userKeys } from '../api'
import { profileSchema, type ProfileInput } from '../schemas'
import type { UserProfile } from '../types'

const PROFILE_FIELDS = ['firstName', 'lastName', 'city', 'district', 'bio'] as const
const BIO_MAX_LENGTH = 500

type ProfileFormProps = {
  profile: UserProfile
  onSaved: () => void
  onCancel: () => void
}

export function ProfileForm({ profile, onSaved, onCancel }: ProfileFormProps) {
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      city: profile.city ?? '',
      district: profile.district ?? '',
      bio: profile.bio ?? '',
    },
  })

  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: async () => {
      // Satıcı adı ilan kartlarında da değişir (sunucuda olayla, kısa gecikmeyle güncellenir).
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.me }),
        queryClient.invalidateQueries({ queryKey: advertKeys.all }),
      ])
      onSaved()
    },
    onError: (error) => applyServerFieldErrors(error, setError, PROFILE_FIELDS),
  })

  const field = (name: (typeof PROFILE_FIELDS)[number]) => fieldA11y(name, errors[name]?.message)
  const bioLength = useWatch({ control, name: 'bio' })?.length ?? 0

  return (
    <form
      className="grid gap-4"
      noValidate
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
    >
      <ErrorAlert error={mutation.error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="firstName" label="Ad" error={errors.firstName?.message}>
          <Input
            maxLength={50}
            autoComplete="given-name"
            {...field('firstName')}
            {...register('firstName')}
          />
        </FormField>
        <FormField id="lastName" label="Soyad" error={errors.lastName?.message}>
          <Input
            maxLength={50}
            autoComplete="family-name"
            {...field('lastName')}
            {...register('lastName')}
          />
        </FormField>
        <FormField id="city" label="Şehir" error={errors.city?.message}>
          <Input
            maxLength={100}
            autoComplete="address-level1"
            {...field('city')}
            {...register('city')}
          />
        </FormField>
        <FormField id="district" label="İlçe" error={errors.district?.message}>
          <Input
            maxLength={100}
            autoComplete="address-level2"
            {...field('district')}
            {...register('district')}
          />
        </FormField>
      </div>

      <FormField id="bio" label="Hakkımda" error={errors.bio?.message}>
        <Textarea rows={4} maxLength={BIO_MAX_LENGTH} {...field('bio')} {...register('bio')} />
        <p className="text-right text-xs text-muted-foreground" aria-live="polite">
          {bioLength}/{BIO_MAX_LENGTH}
        </p>
      </FormField>

      <p className="text-sm text-muted-foreground">
        E-posta ({profile.email}) ve telefon şimdilik buradan değiştirilemez.
      </p>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" disabled={mutation.isPending} onClick={onCancel}>
          Vazgeç
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Kaydediliyor…' : 'Kaydet'}
        </Button>
      </div>
    </form>
  )
}
