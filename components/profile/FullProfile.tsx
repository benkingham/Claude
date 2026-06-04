import Image from 'next/image'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: 'Beginner', NOVICE: 'Novice', INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced', EXPERT: 'Expert',
}
const SYSTEM_LABELS: Record<string, string> = {
  STANDARD_AMERICAN: 'Standard American', TWO_OVER_ONE: '2/1',
  PRECISION: 'Precision', ACOL: 'Acol', NATURAL: 'Natural', OTHER: 'Other',
}

interface FullProfileProps {
  user: {
    id: string
    firstName: string
    lastName: string
  }
  profile: {
    photoUrl: string
    suburb: string
    playingLevel: string | null
    baseSystem: string | null
    systemTags: string[]
    ambitions: string[]
    aboutMe: string | null
    contactEmail?: string
    contactPhone?: string | null
    primaryClubId: string | null
  }
  primaryClubName?: string
  additionalClubs?: string[]
  isOwn?: boolean
  isMatched?: boolean
  hasSwiped?: boolean
  onSwipeRight?: () => void
}

export function FullProfile({
  user, profile, primaryClubName, additionalClubs = [],
  isOwn, isMatched, hasSwiped, onSwipeRight,
}: FullProfileProps) {
  return (
    <div className="max-w-lg mx-auto pb-24">
      {/* Header */}
      <div className="relative h-72">
        {profile.photoUrl ? (
          <Image src={profile.photoUrl} alt={user.firstName} fill className="object-cover" />
        ) : (
          <div className="w-full h-full bg-[#1B4332]/20 flex items-center justify-center text-8xl">🂡</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-5">
          <h1 className="font-display text-3xl font-bold text-white">{user.firstName} {user.lastName}</h1>
          <div className="flex gap-2 mt-1 flex-wrap">
            {profile.playingLevel && (
              <span className="bg-white/20 backdrop-blur text-white text-xs px-3 py-1 rounded-full">
                {LEVEL_LABELS[profile.playingLevel]}
              </span>
            )}
            {profile.baseSystem && (
              <span className="bg-[#C9A84C]/80 backdrop-blur text-white text-xs px-3 py-1 rounded-full">
                {SYSTEM_LABELS[profile.baseSystem]}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-5 flex flex-col gap-6">
        {/* Action button */}
        {!isOwn && (
          <div>
            {isMatched ? null : hasSwiped ? (
              <Button disabled className="w-full">Request Sent</Button>
            ) : (
              <Button onClick={onSwipeRight} className="w-full">Interested ❤️</Button>
            )}
          </div>
        )}
        {isOwn && (
          <a href="/profile/edit">
            <Button variant="secondary" className="w-full">Edit Profile</Button>
          </a>
        )}

        {/* About */}
        {profile.aboutMe && (
          <section>
            <h2 className="font-display text-lg font-semibold text-[#1B4332] mb-2">About Me</h2>
            <p className="text-sm text-[#1A1A1A] leading-relaxed">{profile.aboutMe}</p>
          </section>
        )}

        {/* Bridge details */}
        <section>
          <h2 className="font-display text-lg font-semibold text-[#1B4332] mb-2">Bridge Details</h2>
          <div className="flex flex-wrap gap-2">
            {profile.playingLevel && <Badge label={LEVEL_LABELS[profile.playingLevel]} variant="level" />}
            {profile.baseSystem && <Badge label={SYSTEM_LABELS[profile.baseSystem]} variant="system" />}
            {profile.systemTags.map(t => <Badge key={t} label={t} />)}
          </div>
        </section>

        {/* Clubs */}
        <section>
          <h2 className="font-display text-lg font-semibold text-[#1B4332] mb-2">Clubs</h2>
          {primaryClubName && (
            <p className="text-sm font-medium text-[#1B4332] mb-1">🏛 {primaryClubName} <span className="text-xs text-[#6B6B6B] font-normal">(primary)</span></p>
          )}
          {additionalClubs.map(c => (
            <p key={c} className="text-sm text-[#1A1A1A]">• {c}</p>
          ))}
        </section>

        {/* Ambitions */}
        <section>
          <h2 className="font-display text-lg font-semibold text-[#1B4332] mb-2">Ambitions</h2>
          <div className="flex flex-wrap gap-2">
            {profile.ambitions.map(a => <Badge key={a} label={a.replace(/_/g, ' ')} />)}
          </div>
        </section>

        {/* Location */}
        <section>
          <h2 className="font-display text-lg font-semibold text-[#1B4332] mb-2">Location</h2>
          <p className="text-sm text-[#1A1A1A]">{profile.suburb}, VIC</p>
        </section>

        {/* Contact */}
        <section>
          <h2 className="font-display text-lg font-semibold text-[#1B4332] mb-2">Contact Details</h2>
          {isMatched || isOwn ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex flex-col gap-1">
              <p className="text-sm">📧 {profile.contactEmail}</p>
              {profile.contactPhone && <p className="text-sm">📱 {profile.contactPhone}</p>}
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3">
              <span className="text-2xl">🔒</span>
              <p className="text-sm text-[#6B6B6B]">Match to unlock contact details</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
