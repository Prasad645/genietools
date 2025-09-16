export function Background() {
  return (
    <div className="fixed inset-0 -z-10 w-screen h-screen bg-white dark:bg-[#0b0f0c] transition-colors duration-500">
      {/* Subtle gradient pattern for light mode */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#d5f5e3_0%,transparent_60%)] dark:bg-none opacity-30 dark:opacity-0" />

      {/* Subtle green radial mesh for dark mode */}
      <div className="absolute inset-0 hidden dark:block bg-[radial-gradient(circle_at_30%_30%,#1f3d2b_0%,transparent_60%)] opacity-40" />

      {/* Soft green glow top-right (both modes) */}
      <div className="absolute top-[-100px] right-[-100px] h-[400px] w-[400px] rounded-full bg-[rgba(0,255,150,0.1)] dark:bg-[rgba(0,255,150,0.15)] blur-[120px]" />

      {/* Soft green glow bottom-left (both modes) */}
      <div className="absolute bottom-[-100px] left-[-100px] h-[400px] w-[400px] rounded-full bg-[rgba(0,255,150,0.1)] dark:bg-[rgba(0,255,150,0.15)] blur-[120px]" />
    </div>
  )
}
