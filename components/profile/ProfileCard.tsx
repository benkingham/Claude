'use client'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import { Badge } from '@/components/ui/Badge'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

interface FeedProfile {
  id: string
  firstName: string
  profile: {
    photoUrl: string
    suburb: string
    playingLevel: string | null
    baseSystem: string | null
    systemTags: string[]
    ambitions: string[]
    primaryClubId: string | null
  }
  badge: 'EXCELLENT' | 'GOOD' | 'POSSIBLE'
  primaryClubName?: string
}

interface ProfileCardProps {
  profile: FeedProfile
  onSwipe: (direction: 'LEFT' | 'RIGHT') => void
}

const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: 'Beginner', NOVICE: 'Novice', INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced', EXPERT: 'Expert',
}
const SYSTEM_LABELS: Record<string, string> = {
  STANDARD_AMERICAN: 'Standard American', TWO_OVER_ONE: '2/1',
  PRECISION: 'Precision', ACOL: 'Acol', NATURAL: 'Natural', OTHER: 'Other',
}
const BADGE_VARIANT: Record<string, 'excellent' | 'good' | 'possible'> = {
  EXCELLENT: 'excellent', GOOD: 'good', POSSIBLE: 'possible',
}

export function ProfileCard({ profile, onSwipe }: ProfileCardProps) {
  const router = useRouter()
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-15, 15])
  const heartOpacity = useTransform(x, [50, 150], [0, 1])
  const crossOpacity = useTransform(x, [-150, -50], [1, 0])

  function handleDragEnd(_: any, info: { offset: { x: number } }) {
    if (info.offset.x > 100) onSwipe('RIGHT')
    else if (info.offset.x < -100) onSwipe('LEFT')
  }

  return (
    <motion.div
      style={{ x, rotate, height: '580px' }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      onClick={() => {
        if (Math.abs(x.get()) < 5) router.push(`/profile/${profile.id}`)
      }}
      className="relative w-full max-w-sm mx-auto rounded-[12px] overflow-hidden shadow-lg cursor-grab active:cursor-grabbing select-none bg-white"
    >
      {/* Photo */}
      <div className="relative h-[58%]">
        {profile.profile.photoUrl ? (
          <Image src={profile.profile.photoUrl} alt={profile.firstName} fill className="object-cover" />
        ) : (
          <div className="w-full h-full bg-[#1B4332]/20 flex items-center justify-center text-6xl">🂡</div>
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        {/* Identity strip */}
        <div className="absolute bottom-3 left-4 right-4">
          <p className="font-display text-2xl font-bold text-white">{profile.firstName}</p>
          <div className="flex gap-2 mt-1 flex-wrap">
            {profile.profile.playingLevel && (
              <span className="bg-white/20 backdrop-blur text-white text-xs px-2 py-0.5 rounded-full">
                {LEVEL_LABELS[profile.profile.playingLevel]}
              </span>
            )}
            {profile.profile.baseSystem && (
              <span className="bg-[#C9A84C]/80 backdrop-blur text-white text-xs px-2 py-0.5 rounded-full">
                {SYSTEM_LABELS[profile.profile.baseSystem]}
              </span>
            )}
          </div>
        </div>
        {/* Swipe overlays */}
        <motion.div style={{ opacity: heartOpacity }} className="absolute top-4 right-4 bg-green-500 text-white text-2xl rounded-full w-12 h-12 flex items-center justify-center font-bold shadow">
          ❤️
        </motion.div>
        <motion.div style={{ opacity: crossOpacity }} className="absolute top-4 left-4 bg-red-500 text-white text-2xl rounded-full w-12 h-12 flex items-center justify-center font-bold shadow">
          ✕
        </motion.div>
      </div>

      {/* Lower panel */}
      <div className="p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <p className="text-sm text-[#6B6B6B]">{profile.profile.suburb || 'Victoria'}</p>
          <Badge
            label={profile.badge === 'EXCELLENT' ? 'Excellent Match' : profile.badge === 'GOOD' ? 'Good Match' : 'Possible Match'}
            variant={BADGE_VARIANT[profile.badge]}
          />
        </div>
        {profile.primaryClubName && (
          <p className="text-sm font-medium text-[#1B4332]">🏛 {profile.primaryClubName}</p>
        )}
        <div className="flex flex-wrap gap-1.5 mt-1">
          {profile.profile.ambitions.slice(0, 3).map(a => (
            <Badge key={a} label={a.replace(/_/g, ' ')} variant="default" />
          ))}
        </div>
      </div>
    </motion.div>
  )
}
