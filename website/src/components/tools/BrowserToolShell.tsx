'use client'

import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { Upload, Lock } from 'lucide-react'
import ToolHero, { ToolWorkspace } from '@/components/tools/ToolHero'
import { useHandoffFile } from '@/lib/handoff'

interface ShellProps {
  icon: ReactNode
  title: string
  subtitle: string
  children: ReactNode
  content: ReactNode
}

/** Page frame shared by the tools that run in the browser (direction E). */
export default function BrowserToolShell({ icon, title, subtitle, children, content }: ShellProps) {
  return (
    <div className="min-h-screen bg-sg-bg">
      <Navbar />
      <main className="pb-4 pt-16">
        <ToolHero icon={icon} title={title} subtitle={subtitle} />
        <ToolWorkspace>{children}</ToolWorkspace>
      </main>
      {content}
      <Footer />
    </div>
  )
}

interface DropProps {
  accept: string
  multiple?: boolean
  label: string
  hint: string
  onFiles: (files: File[]) => void
}

export function FileDrop({ accept, multiple = false, label, hint, onFiles }: DropProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  // A file dropped on the home page is opened here directly.
  useHandoffFile((f) => onFiles([f]), accept)
  const pick = (list: FileList | null) => {
    const files = Array.from(list || [])
    if (files.length) onFiles(multiple ? files : files.slice(0, 1))
  }
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          inputRef.current?.click()
        }
      }}
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files) }}
      className={`mb-6 cursor-pointer rounded-[14px] border-[1.5px] border-dashed px-4 py-10 text-center transition-colors duration-150 ease-out-quad sm:px-6 sm:py-12 ${
        over ? 'border-sg-teal bg-sg-teal-soft' : 'border-[#B9BEB5] bg-sg-soft hover:border-sg-ink'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => { pick(e.target.files); e.target.value = '' }}
      />
      <div className="flex flex-col items-center gap-2">
        <Upload className="h-9 w-9 text-sg-muted" strokeWidth={1.75} aria-hidden="true" />
        <p className="mt-1 text-lg font-semibold text-sg-ink sm:text-xl">{label}</p>
        <p className="text-sm text-sg-muted">{hint}</p>
        <p className="mt-2 font-mono text-xs font-medium text-sg-browser-text">
          <Lock className="-mt-0.5 mr-1.5 inline h-3.5 w-3.5 align-middle" aria-hidden="true" />
          Processed on this device, never uploaded
        </p>
      </div>
    </div>
  )
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null
  return (
    <div role="alert" className="mb-6 rounded-xl border border-[#F4C7C3] bg-[#FDECEC] px-4 py-3 text-sm text-[#B42318]">
      {message}
    </div>
  )
}

export function PrimaryButton({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] bg-sg-teal px-[22px] text-base font-semibold text-white transition-colors duration-150 ease-out-quad hover:bg-sg-teal-dark active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-sg-teal disabled:active:translate-y-0"
    >
      {children}
    </button>
  )
}
