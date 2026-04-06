'use client'

export function PlatformSkeleton({ color }: { color: string }) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      {/* Header */}
      <div className={`h-1 w-full bg-gradient-to-r ${color}`} />
      <div className="p-6 space-y-6">
        {/* Profile */}
        <div className="flex items-center gap-4">
          <div className="shimmer w-16 h-16 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="shimmer h-5 w-3/4 rounded" />
            <div className="shimmer h-3 w-1/2 rounded" />
          </div>
        </div>
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="shimmer h-20 rounded-xl" />
          ))}
        </div>
        {/* Videos */}
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-3 items-start">
              <div className="shimmer w-20 h-14 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="shimmer h-3 w-full rounded" />
                <div className="shimmer h-3 w-3/4 rounded" />
                <div className="shimmer h-3 w-1/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
