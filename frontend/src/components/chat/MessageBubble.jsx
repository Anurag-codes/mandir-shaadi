import { format } from 'date-fns'

export default function MessageBubble({ message }) {
  const isMine = message.is_mine

  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[75%] ${isMine ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={isMine ? 'message-bubble-sent' : 'message-bubble-received'}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <span className="text-xs text-gray-400 px-1">
          {format(new Date(message.created_at), 'h:mm a')}
          {isMine && (
            <span className="ml-1">{message.is_read ? '✓✓' : '✓'}</span>
          )}
        </span>
      </div>
    </div>
  )
}
