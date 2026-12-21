import { Activity, LockKeyhole, Sparkles } from 'lucide-react'

export function AuthMotion() {
  return (
    <div
      className="gth-auth-motion pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="gth-auth-grid absolute inset-0" />
      <div className="gth-auth-glow absolute left-[8%] top-[20%] h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
      <div className="gth-auth-glow absolute bottom-[10%] right-[4%] h-80 w-80 rounded-full bg-secondary/10 blur-3xl [animation-delay:1.4s]" />
      <div className="gth-auth-orbit absolute left-[8%] top-[28%] hidden h-72 w-72 rounded-full border border-primary/20 lg:block" />
      <div className="gth-auth-orbit gth-auth-orbit-2 absolute right-[7%] top-[16%] hidden h-96 w-96 rounded-full border border-secondary/15 lg:block" />
      <div className="gth-auth-node absolute left-[15%] top-[33%] hidden lg:flex">
        <Activity size={16} />
      </div>
      <div className="gth-auth-node absolute right-[17%] top-[25%] hidden lg:flex [animation-delay:800ms]">
        <LockKeyhole size={16} />
      </div>
      <div className="gth-auth-node absolute bottom-[22%] right-[28%] hidden lg:flex [animation-delay:1.6s]">
        <Sparkles size={16} />
      </div>
    </div>
  )
}
