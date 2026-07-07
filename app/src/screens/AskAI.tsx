import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Mic, Send } from 'lucide-react'
import { CHAT_MESSAGES } from '../lib/mock'
import type { ChatMessage } from '../lib/mock'
import { cn } from '../lib/cn'

// Screen 12. Master Spec §4.9.
export default function AskAI() {
  const nav = useNavigate()
  const [messages, setMessages] = useState<ChatMessage[]>(CHAT_MESSAGES)
  const [draft, setDraft] = useState('')

  const send = () => {
    const text = draft.trim()
    if (!text) return
    setMessages((m) => [...m, { id: `u-${m.length}`, role: 'user', content: text }])
    setDraft('')
  }

  return (
    <div className="flex min-h-screen flex-col bg-bone">
      <header className="flex h-14 items-center gap-1 px-2">
        <button type="button" onClick={() => nav('/home')} aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full text-charcoal active:bg-line">
          <ChevronLeft size={24} strokeWidth={1.75} />
        </button>
        <span className="label-caps flex-1 text-body-lg font-bold tracking-wide text-charcoal">Ask AI</span>
        <span className="w-10" />
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((m) =>
          m.role === 'user' ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-forest px-4 py-2.5 text-body-lg text-paper">
                {m.content}
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-line bg-paper px-4 py-3 text-body text-charcoal shadow-card">
                <p>{m.content}</p>
                {m.range && (
                  <p className="mt-2 inline-block rounded-input bg-brass-tint px-2 py-1 font-mono text-body-lg font-medium text-charcoal" data-mono>
                    {m.range}
                  </p>
                )}
                {m.action && (
                  <button type="button" className="mt-2 block text-body font-semibold text-brass">{m.action} →</button>
                )}
              </div>
            </div>
          ),
        )}
      </div>

      {/* Composer */}
      <div className="flex items-center gap-2 border-t border-line bg-bone p-3">
        <div className="flex min-h-touch flex-1 items-center rounded-full border border-line bg-paper px-4">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Ask anything…"
            className="w-full bg-transparent text-body-lg text-charcoal outline-none placeholder:text-steel"
          />
        </div>
        <button
          type="button"
          onClick={send}
          aria-label={draft.trim() ? 'Send' : 'Dictate'}
          className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-full', draft.trim() ? 'bg-forest text-paper' : 'bg-brass text-paper')}
        >
          {draft.trim() ? <Send size={20} strokeWidth={1.75} /> : <Mic size={20} strokeWidth={1.75} />}
        </button>
      </div>
    </div>
  )
}
