import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Headphones, MessageCircle, RotateCcw, Send, X } from 'lucide-react'
import { useApplications } from '../../hooks/useApplications'
import { useAuth } from '../../hooks/useAuth'
import {
  CHATBOT_WELCOME_MESSAGE,
  getPageMeta,
  sendChatMessage,
} from '../../services/chatbotService'
import { formatIndianTime } from '../../utils/formatters'
import './SupportChatbot.css'

function createInitialMessages() {
  return [
    {
      id: 'welcome',
      role: 'assistant',
      text: CHATBOT_WELCOME_MESSAGE,
      time: formatIndianTime(),
    },
  ]
}

/**
 * NIVORA Help Assistant — page-aware customer service guide backed strictly by
 * the centralized NIVORA knowledge base (no external AI API).
 * Keeps conversation in React state only — never stored in browser storage.
 */
function SupportChatbot() {
  const location = useLocation()
  const { user } = useAuth()
  const { applications, cards } = useApplications()

  const pageMeta = getPageMeta(location.pathname)

  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState(() => createInitialMessages())
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isTyping, isOpen])

  const handleSend = async (rawText) => {
    const trimmed = (rawText ?? input).trim()
    if (!trimmed || isTyping) return

    const userMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      time: formatIndianTime(),
    }

    const nextHistory = [...messages, userMessage]
    setMessages(nextHistory)
    setInput('')
    setIsTyping(true)

    try {
      const response = await sendChatMessage(trimmed, {
        pathname: location.pathname,
        user,
        applications,
        cards,
      })
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: response.reply,
          time: formatIndianTime(),
        },
      ])
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          text:
            error.message ||
            "I'm sorry, I don't have confirmed information about that. Please contact the NIVORA support team.",
          time: formatIndianTime(),
        },
      ])
    } finally {
      setIsTyping(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  const handleReset = () => {
    setMessages(createInitialMessages())
    setInput('')
    setIsTyping(false)
  }

  return (
    <>
      {isOpen && (
        <section
          className="nv-help-window"
          role="dialog"
          aria-label="NIVORA Help Assistant"
        >
          <header className="nv-help-header">
            <div className="nv-help-header__identity">
              <span className="nv-help-avatar" aria-hidden="true">
                <Headphones size={19} />
              </span>
              <div>
                <h2 className="nv-help-title">NIVORA Help Assistant</h2>
                <p className="nv-help-subtitle">
                  <span className="nv-help-dot" aria-hidden="true" />
                  <span>Customer Support Guide</span>
                </p>
              </div>
            </div>

            <div className="nv-help-header__actions">
              <button
                type="button"
                className="nv-help-icon-btn"
                aria-label="Restart conversation"
                title="Restart conversation"
                onClick={handleReset}
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="nv-help-icon-btn"
                aria-label="Close help assistant"
                title="Close"
                onClick={() => setIsOpen(false)}
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="nv-help-context-bar">
            <span>
              Viewing: <strong>{pageMeta.label}</strong>
            </span>
            <span>Answers from NIVORA guide</span>
          </div>

          <div className="nv-help-messages" aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`nv-help-bubble-wrap nv-help-bubble-wrap--${msg.role}`}
              >
                <div
                  className={[
                    'nv-help-bubble',
                    `nv-help-bubble--${msg.role}`,
                    msg.isError ? 'nv-help-bubble--error' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {msg.text}
                </div>
                <span className="nv-help-time">{msg.time}</span>
              </div>
            ))}

            {!isTyping && (
              <>
                <span className="nv-help-suggestions-label">
                  Helpful on {pageMeta.label}
                </span>
                <div className="nv-help-suggestions" aria-label="Suggested questions">
                  {pageMeta.suggestions.map((question) => (
                    <button
                      key={question}
                      type="button"
                      className="nv-help-chip"
                      onClick={() => handleSend(question)}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </>
            )}

            {isTyping && (
              <div className="nv-help-bubble-wrap nv-help-bubble-wrap--assistant">
                <div className="nv-help-typing" role="status" aria-label="Assistant is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form
            className="nv-help-composer"
            onSubmit={(event) => {
              event.preventDefault()
              handleSend()
            }}
          >
            <input
              ref={inputRef}
              type="text"
              className="nv-help-input"
              aria-label="Ask a question"
              placeholder="Ask about cards, applying, or status..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping}
            />
            <button
              type="submit"
              className="nv-help-send"
              aria-label="Send message"
              disabled={isTyping || !input.trim()}
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>

          <p className="nv-help-footer-note">
            Never share your PIN, password, OTP, or CVV in chat.
          </p>
        </section>
      )}

      <div className="nv-help-launcher-wrap">
        {!isOpen && (
          <span className="nv-help-tooltip" role="tooltip">
            Need help?
          </span>
        )}
        <button
          type="button"
          className={`nv-help-launcher ${isOpen ? 'nv-help-launcher--open' : ''}`}
          aria-label={isOpen ? 'Close NIVORA Help Assistant' : 'Need help? Open NIVORA Help Assistant'}
          aria-expanded={isOpen}
          title="Need help?"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <MessageCircle size={24} aria-hidden="true" />
          )}
        </button>
      </div>
    </>
  )
}

export default SupportChatbot
