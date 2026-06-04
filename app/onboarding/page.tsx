'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import Image from 'next/image'

const PLAYING_LEVELS = ['BEGINNER', 'NOVICE', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']
const PLAYING_LEVEL_LABELS: Record<string, string> = {
  BEGINNER: 'Beginner', NOVICE: 'Novice', INTERMEDIATE: 'Intermediate', ADVANCED: 'Advanced', EXPERT: 'Expert',
}
const BASE_SYSTEMS = ['STANDARD_AMERICAN', 'TWO_OVER_ONE', 'PRECISION', 'ACOL', 'NATURAL', 'OTHER']
const BASE_SYSTEM_LABELS: Record<string, string> = {
  STANDARD_AMERICAN: 'Standard American', TWO_OVER_ONE: '2/1', PRECISION: 'Precision', ACOL: 'Acol', NATURAL: 'Natural', OTHER: 'Other',
}
const SYSTEM_TAGS = ['Strong NT', 'Weak NT', 'Five-card majors', 'Transfers', 'Multi 2♦']
const AMBITIONS = ['Regular club competition', 'Congress play', 'State-level competition', 'National competition']
const RADIUS_OPTIONS = [10, 25, 50, 100, 0]
const RADIUS_LABELS: Record<number, string> = { 10: '10 km', 25: '25 km', 50: '50 km', 100: '100 km', 0: 'Any' }

export default function OnboardingPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [step, setStep] = useState(2)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Step 2 - Photo
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  // Step 3 - Location
  const [suburb, setSuburb] = useState('')

  // Step 4 - Clubs
  const [clubs, setClubs] = useState<{ id: string; name: string }[]>([])
  const [primaryClubId, setPrimaryClubId] = useState('')
  const [additionalClubIds, setAdditionalClubIds] = useState<string[]>([])
  const [showSuggest, setShowSuggest] = useState(false)
  const [suggestName, setSuggestName] = useState('')
  const [suggestSuburb, setSuggestSuburb] = useState('')

  // Step 5 - Bridge Profile
  const [playingLevel, setPlayingLevel] = useState('')
  const [baseSystem, setBaseSystem] = useState('')
  const [systemTags, setSystemTags] = useState<string[]>([])

  // Step 6 - Ambitions
  const [ambitions, setAmbitions] = useState<string[]>([])

  // Step 7 - About
  const [aboutMe, setAboutMe] = useState('')

  // Step 8 - Contact
  const [contactEmail, setContactEmail] = useState('')
  const [contactPhone, setContactPhone] = useState('')

  // Step 9 - Preferences
  const [prefLevel, setPrefLevel] = useState('ANY')
  const [prefRadiusKm, setPrefRadiusKm] = useState(50)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
    if (session?.user) setContactEmail(session.user.email)
  }, [session, status, router])

  useEffect(() => {
    if (step === 4) {
      fetch('/api/clubs').then(r => r.json()).then(setClubs)
    }
  }, [step])

  useEffect(() => {
    fetch('/api/onboarding/status').then(r => r.json()).then(data => {
      if (data.profileComplete) router.push('/swipe')
      else if (data.currentStep) setStep(Math.max(2, data.currentStep))
    })
  }, [router])

  function onPhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setPhotoFile(f)
    setPhotoPreview(URL.createObjectURL(f))
  }

  async function uploadPhoto() {
    if (!photoFile) return
    const fd = new FormData()
    fd.append('photo', photoFile)
    const res = await fetch('/api/onboarding/photo', { method: 'POST', body: fd })
    if (!res.ok) throw new Error('Photo upload failed')
  }

  async function saveProfile(data: Record<string, any>, complete = false) {
    const res = await fetch('/api/onboarding/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, complete }),
    })
    if (!res.ok) throw new Error('Save failed')
  }

  async function handleNext() {
    setSaving(true)
    setError('')
    try {
      if (step === 2) {
        if (!photoFile && !photoPreview) throw new Error('Please upload a profile photo')
        if (photoFile) await uploadPhoto()
      } else if (step === 3) {
        if (!suburb.trim()) throw new Error('Please enter your suburb')
        await saveProfile({ suburb })
      } else if (step === 4) {
        if (!primaryClubId) throw new Error('Please select your primary club')
        await saveProfile({ primaryClubId, additionalClubIds: [primaryClubId, ...additionalClubIds] })
      } else if (step === 5) {
        if (!playingLevel) throw new Error('Please select your playing level')
        if (!baseSystem) throw new Error('Please select your base system')
        await saveProfile({ playingLevel, baseSystem, systemTags })
      } else if (step === 6) {
        if (ambitions.length === 0) throw new Error('Please select at least one ambition')
        await saveProfile({ ambitions })
      } else if (step === 7) {
        await saveProfile({ aboutMe })
      } else if (step === 8) {
        if (!contactEmail) throw new Error('Contact email is required')
        await saveProfile({ contactEmail, contactPhone })
      } else if (step === 9) {
        await saveProfile({ prefLevel, prefRadiusKm }, true)
        router.push('/swipe')
        return
      }
      setStep(s => s + 1)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function suggestClub() {
    await fetch('/api/clubs/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clubName: suggestName, suburb: suggestSuburb }),
    })
    setShowSuggest(false)
    setSuggestName('')
    setSuggestSuburb('')
    alert('Club suggestion submitted! Thank you.')
  }

  const stepTitles = ['', '', 'Profile Photo', 'Location', 'Your Clubs', 'Bridge Profile', 'Ambitions', 'About Me', 'Contact Info', 'Preferences']

  return (
    <div className="min-h-screen bg-[#F9F6EF]">
      {/* Header */}
      <div className="bg-[#1B4332] px-6 py-4">
        <div className="max-w-lg mx-auto">
          <div className="flex justify-between items-center mb-3">
            <span className="text-white/80 text-sm">Step {step} of 9</span>
            <span className="text-white font-display font-semibold">{stepTitles[step]}</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-1.5">
            <div className="bg-[#C9A84C] h-1.5 rounded-full transition-all" style={{ width: `${((step - 1) / 8) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-6 py-8">
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl mb-6">{error}</div>}

        {/* Step 2 — Photo */}
        {step === 2 && (
          <div className="flex flex-col items-center gap-6">
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">Add a profile photo</h2>
            <p className="text-[#6B6B6B] text-sm text-center">A photo helps other players recognise you at the club.</p>
            <div
              onClick={() => fileRef.current?.click()}
              className="w-48 h-48 rounded-full bg-white border-2 border-dashed border-[#1B4332]/30 flex items-center justify-center cursor-pointer overflow-hidden hover:border-[#1B4332] transition-colors"
            >
              {photoPreview ? (
                <Image src={photoPreview} alt="Preview" width={192} height={192} className="object-cover w-full h-full" />
              ) : (
                <div className="text-center text-[#6B6B6B]">
                  <div className="text-4xl">📷</div>
                  <p className="text-xs mt-2">Tap to upload</p>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhotoChange} />
            {photoPreview && (
              <Button variant="ghost" size="sm" onClick={() => fileRef.current?.click()}>Change photo</Button>
            )}
          </div>
        )}

        {/* Step 3 — Location */}
        {step === 3 && (
          <div className="flex flex-col gap-6">
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">Where are you based?</h2>
            <Input label="Suburb" value={suburb} onChange={e => setSuburb(e.target.value)} placeholder="e.g. South Yarra" />
            <div className="flex gap-3">
              <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                <p className="text-xs text-[#6B6B6B] mb-0.5">State</p>
                <p className="text-sm font-medium text-[#1A1A1A]">VIC</p>
              </div>
              <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                <p className="text-xs text-[#6B6B6B] mb-0.5">Country</p>
                <p className="text-sm font-medium text-[#1A1A1A]">Australia</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 4 — Clubs */}
        {step === 4 && (
          <div className="flex flex-col gap-6">
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">Your Clubs</h2>
            <div>
              <label className="text-sm font-medium text-[#1A1A1A] mb-2 block">Primary Club *</label>
              <select
                value={primaryClubId}
                onChange={e => setPrimaryClubId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/40 text-sm"
              >
                <option value="">Select your primary club…</option>
                {clubs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-[#1A1A1A] mb-2 block">Additional Clubs (optional)</label>
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                {clubs.filter(c => c.id !== primaryClubId).map(c => (
                  <label key={c.id} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={additionalClubIds.includes(c.id)}
                      onChange={e => setAdditionalClubIds(prev => e.target.checked ? [...prev, c.id] : prev.filter(id => id !== c.id))}
                      className="accent-[#1B4332]"
                    />
                    <span className="text-sm">{c.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <button onClick={() => setShowSuggest(!showSuggest)} className="text-sm text-[#1B4332] underline text-left">
              Can't find your club? Suggest it →
            </button>
            {showSuggest && (
              <div className="bg-[#1B4332]/5 rounded-xl p-4 flex flex-col gap-3">
                <Input label="Club Name" value={suggestName} onChange={e => setSuggestName(e.target.value)} />
                <Input label="Suburb" value={suggestSuburb} onChange={e => setSuggestSuburb(e.target.value)} />
                <Button size="sm" onClick={suggestClub} disabled={!suggestName}>Submit Suggestion</Button>
              </div>
            )}
          </div>
        )}

        {/* Step 5 — Bridge Profile */}
        {step === 5 && (
          <div className="flex flex-col gap-6">
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">Bridge Profile</h2>
            <div>
              <p className="text-sm font-medium text-[#1A1A1A] mb-3">Playing Level *</p>
              <div className="flex flex-col gap-2">
                {PLAYING_LEVELS.map(l => (
                  <label key={l} className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${playingLevel === l ? 'border-[#1B4332] bg-[#1B4332]/5' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
                    <input type="radio" name="level" value={l} checked={playingLevel === l} onChange={() => setPlayingLevel(l)} className="accent-[#1B4332]" />
                    <span className="text-sm font-medium">{PLAYING_LEVEL_LABELS[l]}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-[#1A1A1A] mb-3">Base System *</p>
              <div className="flex flex-col gap-2">
                {BASE_SYSTEMS.map(s => (
                  <label key={s} className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${baseSystem === s ? 'border-[#1B4332] bg-[#1B4332]/5' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
                    <input type="radio" name="system" value={s} checked={baseSystem === s} onChange={() => setBaseSystem(s)} className="accent-[#1B4332]" />
                    <span className="text-sm font-medium">{BASE_SYSTEM_LABELS[s]}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-[#1A1A1A] mb-3">System Tags (optional)</p>
              <div className="flex flex-wrap gap-2">
                {SYSTEM_TAGS.map(t => (
                  <button
                    key={t}
                    onClick={() => setSystemTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${systemTags.includes(t) ? 'bg-[#1B4332] text-white border-[#1B4332]' : 'bg-white text-[#1A1A1A] border-gray-200 hover:border-[#1B4332]'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 6 — Ambitions */}
        {step === 6 && (
          <div className="flex flex-col gap-6">
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">Your Ambitions</h2>
            <p className="text-[#6B6B6B] text-sm">Select all that apply (at least one required).</p>
            <div className="flex flex-col gap-3">
              {AMBITIONS.map(a => (
                <label key={a} className={`flex items-center gap-3 px-4 py-4 rounded-xl border cursor-pointer transition-colors ${ambitions.includes(a) ? 'border-[#1B4332] bg-[#1B4332]/5' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
                  <input type="checkbox" checked={ambitions.includes(a)} onChange={e => setAmbitions(prev => e.target.checked ? [...prev, a] : prev.filter(x => x !== a))} className="accent-[#1B4332]" />
                  <span className="text-sm font-medium">{a}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Step 7 — About Me */}
        {step === 7 && (
          <div className="flex flex-col gap-6">
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">About Me</h2>
            <p className="text-[#6B6B6B] text-sm">Optional — tell other players a bit about yourself.</p>
            <div>
              <textarea
                value={aboutMe}
                onChange={e => setAboutMe(e.target.value.slice(0, 500))}
                rows={6}
                placeholder="e.g. I've been playing bridge for 20 years and love congress events…"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white resize-none focus:outline-none focus:ring-2 focus:ring-[#1B4332]/40 text-sm"
              />
              <p className="text-xs text-[#6B6B6B] text-right mt-1">{aboutMe.length}/500</p>
            </div>
          </div>
        )}

        {/* Step 8 — Contact Info */}
        {step === 8 && (
          <div className="flex flex-col gap-6">
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">Contact Info</h2>
            <p className="text-[#6B6B6B] text-sm">Only shared with mutual matches.</p>
            <Input label="Contact Email *" type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} />
            <Input label="Mobile Phone (optional)" type="tel" value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="04XX XXX XXX" />
          </div>
        )}

        {/* Step 9 — Preferences */}
        {step === 9 && (
          <div className="flex flex-col gap-6">
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">Partner Preferences</h2>
            <div>
              <p className="text-sm font-medium text-[#1A1A1A] mb-3">Preferred Playing Level</p>
              <div className="flex flex-col gap-2">
                {[['SAME', 'Same level'], ['HIGHER', 'Higher level'], ['LOWER', 'Lower level'], ['ANY', 'Any level']].map(([val, label]) => (
                  <label key={val} className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${prefLevel === val ? 'border-[#1B4332] bg-[#1B4332]/5' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
                    <input type="radio" checked={prefLevel === val} onChange={() => setPrefLevel(val)} className="accent-[#1B4332]" />
                    <span className="text-sm font-medium">{label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-[#1A1A1A] mb-3">Distance Radius</p>
              <div className="flex flex-wrap gap-2">
                {RADIUS_OPTIONS.map(r => (
                  <button
                    key={r}
                    onClick={() => setPrefRadiusKm(r)}
                    className={`px-4 py-2 rounded-full text-sm border transition-colors ${prefRadiusKm === r ? 'bg-[#1B4332] text-white border-[#1B4332]' : 'bg-white text-[#1A1A1A] border-gray-200 hover:border-[#1B4332]'}`}
                  >
                    {RADIUS_LABELS[r]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-10">
          {step > 2 && (
            <Button variant="secondary" onClick={() => setStep(s => s - 1)} className="flex-1">← Back</Button>
          )}
          <Button onClick={handleNext} disabled={saving} className="flex-1">
            {saving ? 'Saving…' : step === 9 ? 'Complete Profile ✓' : 'Continue →'}
          </Button>
        </div>
      </div>
    </div>
  )
}
