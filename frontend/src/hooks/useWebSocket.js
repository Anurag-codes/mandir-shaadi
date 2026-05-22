import { useEffect, useRef, useCallback } from 'react'
import { useSelector } from 'react-redux'
import { selectAuth } from '../store/authSlice'

const WS_BASE = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'

export function useWebSocket(conversationId, onMessage) {
  const wsRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)
  const { accessToken } = useSelector(selectAuth)

  const connect = useCallback(() => {
    if (!conversationId || !accessToken) return

    const wsUrl = `${WS_BASE}/ws/chat/${conversationId}/?token=${accessToken}`
    const ws = new WebSocket(wsUrl)

    ws.onopen = () => {
      console.log(`WebSocket connected for conversation ${conversationId}`)
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        onMessage?.(data)
      } catch (err) {
        console.error('WebSocket message parse error:', err)
      }
    }

    ws.onclose = (event) => {
      if (event.code !== 1000 && event.code !== 4001 && event.code !== 4003) {
        // Auto-reconnect after 3 seconds (unless auth error)
        reconnectTimeoutRef.current = setTimeout(connect, 3000)
      }
    }

    ws.onerror = (err) => {
      console.error('WebSocket error:', err)
    }

    wsRef.current = ws
  }, [conversationId, accessToken, onMessage])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectTimeoutRef.current)
      if (wsRef.current) {
        wsRef.current.close(1000)
        wsRef.current = null
      }
    }
  }, [connect])

  const sendMessage = useCallback((data) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
      return true
    }
    return false
  }, [])

  const sendTyping = useCallback((isTyping) => {
    sendMessage({ type: 'typing', is_typing: isTyping })
  }, [sendMessage])

  return { sendMessage, sendTyping }
}
