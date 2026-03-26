export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-4xl">🍄</span>
          <p className="text-zinc-500 text-sm mt-2">fungi — the wood wide web</p>
        </div>
        {children}
      </div>
    </div>
  )
}
