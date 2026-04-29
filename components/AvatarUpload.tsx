'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface AvatarUploadProps {
  userId: string
  fallbackLabel: string
  currentAvatarUrl: string | null
  onUploaded?: (url: string) => void
}

export function AvatarUpload({ userId, fallbackLabel, currentAvatarUrl, onUploaded }: AvatarUploadProps) {
  const router = useRouter()
  const [avatarUrl, setAvatarUrl] = useState<string | null>(currentAvatarUrl)
  const [isOpen, setIsOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setAvatarUrl(currentAvatarUrl)
  }, [currentAvatarUrl])

  useEffect(() => {
    return () => {
      if (selectedPreview?.startsWith('blob:')) {
        URL.revokeObjectURL(selectedPreview)
      }
    }
  }, [selectedPreview])

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.')
      e.target.value = ''
      return
    }

    setError(null)
    setSelectedFile(file)
    setSelectedPreview(URL.createObjectURL(file))
  }

  async function handleUpload() {
    if (!selectedFile) {
      setError('Please select an image first.')
      return
    }

    setError(null)
    setUploading(true)

    try {
      const supabase = createClient()
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError || !user || user.id !== userId) {
        setError('Please sign in again before uploading.')
        return
      }

      const path = `${user.id}/avatar`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, selectedFile, {
          cacheControl: '0',
          contentType: selectedFile.type,
          upsert: true,
        })

      if (uploadError) {
        setError(uploadError.message || 'Upload failed. Please try again.')
        return
      }

      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      const publicUrl = `${data.publicUrl}?v=${Date.now()}`

      const { error: updateError } = await supabase
        .from('users')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id)

      if (updateError) {
        setError(updateError.message || 'Failed to save avatar. Please try again.')
        return
      }

      setAvatarUrl(publicUrl)
      setSelectedFile(null)
      setSelectedPreview(null)
      if (inputRef.current) inputRef.current.value = ''
      setIsOpen(false)
      onUploaded?.(publicUrl)
      router.refresh()
    } catch {
      setError('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  function closeModal() {
    if (uploading) return
    setIsOpen(false)
    setSelectedFile(null)
    setSelectedPreview(null)
    setError(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const initial = fallbackLabel.trim().charAt(0).toUpperCase() || '?'
  const modalPreview = selectedPreview ?? avatarUrl

  return (
    <>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group relative h-14 w-14 overflow-hidden rounded-md border border-border-strong bg-background transition-colors hover:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 focus:ring-offset-background"
          title="Change profile picture"
        >
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt="avatar" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-surface-1 font-mono text-[18px] font-medium uppercase text-foreground">
              {initial}
            </span>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-background/80 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground opacity-0 backdrop-blur-[1px] transition-opacity group-hover:opacity-100">
            edit
          </span>
        </button>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary"
        >
          change_avatar
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="avatar-modal-title"
          onMouseDown={closeModal}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
            onMouseDown={(e) => e.stopPropagation()}
          >
            {/* Header strip */}
            <div className="flex items-center justify-between border-b border-border bg-surface-1 px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <h3
                  id="avatar-modal-title"
                  className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground"
                >
                  profile_picture
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={uploading}
                className="rounded-sm font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
              >
                close
              </button>
            </div>

            <div className="px-5 py-6">
              <div className="flex flex-col items-center gap-5">
                <div className="h-28 w-28 overflow-hidden rounded-md border border-border-strong bg-surface-1">
                  {modalPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={modalPreview} alt="avatar preview" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center font-mono text-[36px] font-medium uppercase text-foreground">
                      {initial}
                    </span>
                  )}
                </div>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={uploading}
                />

                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-surface-1 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-40"
                >
                  <span className="text-muted-foreground">+</span>
                  choose_image
                </button>

                {selectedFile && (
                  <p className="truncate font-mono text-[10px] text-muted-foreground">
                    {selectedFile.name}
                  </p>
                )}
              </div>

              {error && (
                <div className="mt-5 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-[12px] text-destructive">
                  {error}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-border bg-surface-1 px-5 py-3">
              <button
                type="button"
                onClick={closeModal}
                disabled={uploading}
                className="rounded-md border border-border bg-transparent px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground disabled:opacity-40"
              >
                cancel
              </button>
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading || !selectedFile}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-[12px] font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_24px_-8px_hsl(var(--primary)/0.6)] disabled:opacity-40 disabled:shadow-none"
              >
                {uploading ? 'uploading…' : 'upload'}
                {!uploading && (
                  <span className="font-mono text-[11px] opacity-70">↑</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
