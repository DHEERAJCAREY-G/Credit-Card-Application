import { useEffect, useRef, useState } from 'react'
import { Bot, MessageCircle, RotateCcw, Send, X } from 'lucide-react'
import { useApplications } from '../../hooks/useApplications'
import { useAuth } from '../../hooks/useAuth'
import {
  CHATBOT_SUGGESTED_QUESTIONS,
  CHATBOT_WELCOME_MESSAGE,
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
 * Floating NIVORA virtual banking assistant.
 * Accessible across public, auth, and customer workspace routes.
 * Keeps conversation in session memory only — NEVER writes chat logs to browser storage.
 */
function SupportChatbot() {
  const { user } = useAuth()
  const { applications, cards } = useApplications()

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
      const response = await sendChatMessage(trimmed, nextHistory, {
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
            'Sorry, I could not reply right now. Please try again in a moment.',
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

  const showSuggestions = messages.length <= 2

  return (
    <>
      {isOpen && (
        <section
          className="nv-chat-window"
          role="dialog"
          aria-label="NIVORA virtual banking assistant"
        >
          <header className="nv-chat-header">
            <div className="nv-chat-header__identity">
              <span className="nv-chat-avatar" aria-hidden="true">
                <Bot size={19} />
              </span>
              <div>
                <h2 className="nv-chat-title">NIVORA Assistant</h2>
                <p className="nv-chat-status">Temporary demo mode</p>
              </div>
            </div>

            <div className="nv-chat-header__actions">
              <button
                type="button"
                className="nv-chat-icon-btn"
                aria-label="Restart chat"
                title="Restart chat"
                onClick={handleReset}
              >
                <RotateCcw size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="nv-chat-icon-btn"
                aria-label="Close chat assistant"
                title="Close chat"
                onClick={() => setIsOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="nv-chat-notice">
            Demo mode — no live AI backend is connected yet. Please never share passwords, OTPs,
            PINs, CVVs, or full card numbers.
          </div>

          <div className="nv-chat-messages" aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`nv-chat-bubble-wrap nv-chat-bubble-wrap--${msg.role}`}
              >
                <div
                  className={[
                    'nv-chat-bubble',
                    `nv-chat-bubble--${msg.role}`,
                    msg.isError ? 'nv-chat-bubble--error' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {msg.text}
                </div>
                <span className="nv-chat-time">{msg.time}</span>
              </div>
            ))}

            {showSuggestions && !isTyping && (
              <div className="nv-chat-suggestions" aria-label="Suggested questions">
                {CHATBOT_SUGGESTED_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    className="nv-chat-chip"
                    onClick={() => handleSend(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {isTyping && (
              <div className="nv-chat-bubble-wrap nv-chat-bubble-wrap--assistant">
                <div className="nv-chat-typing" role="status" aria-label="Assistant is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form
            className="nv-chat-composer"
            onSubmit={(event) => {
              event.preventDefault()
              handleSend()
            }}
          >
            <input
              ref={inputRef}
              type="text"
              className="nv-chat-input"
              aria-label="Ask a question"
              placeholder="Type your question..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping}
            />
            <button
              type="submit"
              className="nv-chat-send"
              aria-label="Send message"
              disabled={isTyping || !input.trim()}
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`nv-chat-launcher ${isOpen ? 'nv-chat-launcher--open' : ''}`}
        aria-label={isOpen ? 'Close NIVORA help chat' : 'Open NIVORA help chat'}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {isOpen ? (
          <X size={22} aria-hidden="true" />
        ) : (
          <>
            <MessageCircle size={20} aria-hidden="true" />
            <span className="nv-chat-launcher__text">Need help?</span>
          </>
        )}
      </button>
    </>
  )
}

export default SupportChatbot
