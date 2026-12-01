import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import {
  ArrowLeft,
  CalendarDays,
  CarFront,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Luggage,
  Minus,
  Plus,
  ShieldCheck,
  Users,
  Wind,
} from 'lucide-react'
import { journeysService } from '@/services/journeys.service'
import { bookingsService } from '@/services/bookings.service'
import { Button, Spinner } from '@/components/ui'
import { BottomSheet, ChatBar, DriverCard, RouteMap } from '@/components/ride/RideComponents'
import { useAuth } from '@/context/AuthContext'
import type { ApiError } from '@/types'

function formatRwf(amount: number) {
  return new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(amount)
}
function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
}

function CarPlaceholder() {
  return (
    <svg viewBox="0 0 170 100" role="img" aria-label="Illustration of a car" className="h-20 w-36 text-white/80">
      <path d="M37 18 Q43 8 57 8 H111 Q125 8 132 18 L144 35 Q155 39 157 50 V71 Q157 79 149 79 H22 Q14 79 14 71 V50 Q15 39 26 35 Z" fill="#30383b" stroke="#647074" strokeWidth="2" />
      <path d="M47 19 Q51 15 59 15 H109 Q117 15 122 20 L131 34 H37 Z" fill="#121719" stroke="#657175" strokeWidth="1.5" />
      <path d="M35 42 H136 V65 H35 Z" fill="#252c2f" stroke="#586266" strokeWidth="1.5" />
      <path d="M25 47 H34 V61 H25 Q20 61 20 56 V53 Q20 48 25 47 M137 47 H146 Q151 48 151 53 V56 Q151 61 146 61 H137" fill="#111517" />
      <path d="M30 37 H140 M30 70 H140" stroke="#d8f34a" strokeOpacity=".7" strokeWidth="2" />
      <circle cx="27" cy="73" r="5" fill="#101315" stroke="#697276" strokeWidth="2" />
      <circle cx="145" cy="73" r="5" fill="#101315" stroke="#697276" strokeWidth="2" />
    </svg>
  )
}

export default function JourneyDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [seats, setSeats] = useState(1)
  const [bookingId, setBookingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { data: journey, isLoading, isError, refetch } = useQuery({
    queryKey: ['journey', id],
    queryFn: () => journeysService.get(id!),
    enabled: !!id,
  })

  const bookMut = useMutation({
    mutationFn: () => bookingsService.create(id!, seats),
    onSuccess: (booking) => setBookingId(booking.id),
    onError: (reason) => setError((reason as ApiError).message),
  })

  if (isLoading) {
    return <div className="ride-page grid min-h-[calc(100dvh-4rem)] place-items-center pb-20 sm:pb-0"><Spinner className="h-8 w-8" /></div>
  }
  if (isError || !journey) {
    return (
      <div className="ride-page grid min-h-[calc(100dvh-4rem)] place-items-center px-4 pb-20 sm:pb-0">
        <div role="alert" className="ride-card max-w-sm p-8 text-center">
          <p className="font-semibold text-white">This ride couldn't be loaded</p>
          <p className="mt-2 text-sm text-white/45">Please try again, or return to search.</p>
          <div className="mt-5 flex justify-center gap-2">
            <button type="button" onClick={() => refetch()} className="rounded-full bg-[color:var(--ride-lime)] px-4 py-2 text-sm font-bold text-[#15180d]">Retry</button>
            <button type="button" onClick={() => navigate('/search')} className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/75">Search</button>
          </div>
        </div>
      </div>
    )
  }

  const serviceFee = journey.pricePerSeat * seats * 0.03
  const total = journey.pricePerSeat * seats + serviceFee

  if (bookingId) {
    return (
      <div className="ride-page flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4 py-16 pb-24 sm:pb-16">
        <div className="ride-card w-full max-w-sm p-8 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[color:var(--ride-lime)]/10"><CheckCircle2 className="h-8 w-8 text-[color:var(--ride-lime)]" /></div>
          <h1 className="mt-5 text-xl font-semibold text-white">Booking created</h1>
          <p className="mt-2 text-sm text-white/50">Your booking is pending payment. Complete payment to confirm your seat.</p>
          <div className="mt-6 space-y-2">
            <Button className="ride-primary w-full rounded-full font-semibold" onClick={() => navigate(`/bookings/${bookingId}`)}>View booking & pay <ChevronRight className="h-4 w-4" /></Button>
            <button type="button" className="w-full rounded-full py-3 text-sm text-white/60 hover:text-white" onClick={() => navigate('/bookings')}>My bookings</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="ride-page ride-detail-page">
      <div className="ride-detail-map">
        <RouteMap from={journey.originName} to={journey.destinationName} className="h-full w-full" />
      </div>
      <button type="button" onClick={() => navigate(-1)} aria-label="Go back" className="ride-detail-back grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-[#0b0d0f]/80 text-white backdrop-blur transition hover:bg-[#1b1f23]">
        <ArrowLeft className="h-5 w-5" />
      </button>
      <div className="ride-detail-panel">
        <BottomSheet className="overflow-hidden p-0">
          <div className="flex items-center gap-2 bg-[color:var(--ride-lime)] px-5 py-3 text-xs font-bold text-[#15180d]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#15180d]" />
            Ride details · {journey.status.toLowerCase()}
          </div>
          <div className="px-4 pb-4 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold text-white">{journey.vehicleCategory === 'LUXURY' ? 'Luxury' : journey.vehicleCategory === 'SUV' || journey.vehicleCategory === 'VAN' ? 'Comfort' : 'Standard'} ride</h1>
                <p className="mt-1 text-sm text-white/50">{journey.vehicleMake} {journey.vehicleModel}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-white">{formatRwf(journey.pricePerSeat)}</p>
                <p className="text-[11px] text-white/40">per seat</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto]">
              <DriverCard journey={journey} />
              <div className="flex items-center justify-center rounded-[22px] border border-white/[0.07] bg-black/10 px-3">
                <CarPlaceholder />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat icon={<Users className="h-3.5 w-3.5" />} label={`${journey.availableSeats} available`} />
              <Stat icon={<ShieldCheck className="h-3.5 w-3.5" />} label={`${journey.driverRatingCount} reviews`} />
              <Stat icon={<CalendarDays className="h-3.5 w-3.5" />} label={formatDate(journey.departureTime)} />
              <Stat icon={<Clock3 className="h-3.5 w-3.5" />} label={formatTime(journey.departureTime)} />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {journey.vehicleHasAc && <Feature icon={<Wind className="h-3.5 w-3.5" />} text="Air conditioning" />}
              <Feature icon={<Luggage className="h-3.5 w-3.5" />} text="Luggage" />
              <Feature icon={<CarFront className="h-3.5 w-3.5" />} text={journey.driverVerified ? 'Verified driver' : 'Driver profile'} />
            </div>

            {(journey.pickupInstructions || journey.dropoffInstructions || journey.notes) && (
              <div className="mt-4 space-y-2 rounded-2xl border border-white/[0.07] bg-black/10 p-4 text-sm text-white/65">
                {journey.pickupInstructions && <p><strong className="text-white">Pick-up:</strong> {journey.pickupInstructions}</p>}
                {journey.dropoffInstructions && <p><strong className="text-white">Drop-off:</strong> {journey.dropoffInstructions}</p>}
                {journey.notes && <p><strong className="text-white">Notes:</strong> {journey.notes}</p>}
              </div>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-5">
              <div>
                <p className="text-sm font-semibold text-white">Choose seats</p>
                <p className="mt-1 text-xs text-white/45">{journey.availableSeats} seats available</p>
              </div>
              <div className="flex items-center gap-3">
                <button type="button" aria-label="Remove one seat" className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white transition hover:border-white/30 disabled:opacity-30" onClick={() => setSeats((count) => Math.max(1, count - 1))} disabled={seats <= 1}><Minus className="h-4 w-4" /></button>
                <span className="w-5 text-center text-base font-semibold text-white">{seats}</span>
                <button type="button" aria-label="Add one seat" className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white transition hover:border-white/30 disabled:opacity-30" onClick={() => setSeats((count) => Math.min(journey.availableSeats, count + 1))} disabled={seats >= journey.availableSeats}><Plus className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="mt-4 space-y-2 rounded-2xl bg-black/15 p-4 text-sm">
              <CostRow label={`Fare · ${seats} seat${seats === 1 ? '' : 's'}`} value={formatRwf(journey.pricePerSeat * seats)} />
              <CostRow label="Service fee (3%)" value={formatRwf(serviceFee)} muted />
              <div className="border-t border-white/10 pt-2"><CostRow label="Total" value={formatRwf(total)} bold /></div>
            </div>
            {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
            <div className="mt-4"><ChatBar /></div>
            <div className="ride-detail-action">
              {user ? (
                <Button className="ride-primary h-12 w-full rounded-full text-sm font-bold" loading={bookMut.isPending} onClick={() => bookMut.mutate()} disabled={journey.availableSeats === 0}>
                  {journey.availableSeats === 0 ? 'Fully booked' : `Book ${seats} seat${seats === 1 ? '' : 's'} · ${formatRwf(total)}`}
                  {journey.availableSeats > 0 && <ChevronRight className="h-5 w-5" />}
                </Button>
              ) : (
                <Button className="ride-primary h-12 w-full rounded-full text-sm font-bold" onClick={() => navigate('/login', { state: { from: `/journeys/${id}` } })}>
                  Sign in to book <ChevronRight className="h-5 w-5" />
                </Button>
              )}
            </div>
          </div>
        </BottomSheet>
      </div>
    </div>
  )
}

function Stat({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-2 text-[11px] text-white/65">{icon}<span className="truncate">{label}</span></span>
}

function Feature({ icon, text }: { icon: React.ReactNode; text: string }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] px-3 py-1.5 text-[11px] text-white/55">{icon}{text}</span>
}

function CostRow({ label, value, muted = false, bold = false }: { label: string; value: string; muted?: boolean; bold?: boolean }) {
  return <div className={`flex justify-between ${muted ? 'text-white/45' : 'text-white/70'} ${bold ? 'font-semibold text-white' : ''}`}><span>{label}</span><span>{value}</span></div>
}
