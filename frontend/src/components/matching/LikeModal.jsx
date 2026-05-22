import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, X } from 'lucide-react'

export default function LikeModal({ profile, onConfirm, onCancel }) {
  const [message, setMessage] = useState('')

  const handleConfirm = () => {
    onConfirm(profile, message.trim())
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-maroon/10 rounded-full flex items-center justify-center">
                <Heart className="w-5 h-5 text-maroon fill-maroon" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Send Interest</h3>
                <p className="text-gray-500 text-sm">to {profile?.full_name}</p>
              </div>
            </div>
            <button onClick={onCancel} className="p-2 rounded-full hover:bg-gray-100">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Message input */}
          <div className="mb-5">
            <label className="label">
              Add a personal message <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Hi ${profile?.full_name?.split(' ')[0]}, I came across your profile and would love to connect...`}
              maxLength={500}
              rows={4}
              className="input-field resize-none"
            />
            <p className="text-xs text-gray-400 text-right mt-1">{message.length}/500</p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={onCancel} className="flex-1 btn-secondary py-3">
              Cancel
            </button>
            <button onClick={handleConfirm} className="flex-1 btn-primary py-3 flex items-center justify-center gap-2">
              <Heart className="w-4 h-4 fill-white" />
              Send Interest
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
