export default function Loader({ size = 'md', text = 'Loading...' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`${sizes[size]} border-3 border-maroon/20 border-t-maroon rounded-full animate-spin`}
        style={{ borderWidth: '3px' }}
      />
      {text && <p className="text-gray-500 text-sm">{text}</p>}
    </div>
  )
}
