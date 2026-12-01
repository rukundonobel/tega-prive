import { useState, type FormEvent } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  CalendarDays,
  CarFront,
  ChevronRight,
  Clock3,
  MapPin,
  Search,
  SearchX,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui'
import { LocationInputCard, RouteMap } from '@/components/ride/RideComponents'
import { journeysService, locationsService } from '@/services/journeys.service'
import type { Journey } from '@/types'
import { useIsDesktop } from '@/hooks/useMediaQuery'

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
}
function formatRwf(amount: number) {
  return new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(amount)
}
function rideLabel(category: string) {
  if (category === 'LUXURY') return 'Luxury'
  if (category === 'SUV' || category === 'VAN') return 'Comfort'
  return 'Standard'
}

function getLocalDateString() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function JourneyCard({ journey }: { journey: Journey }) {
  const navigate = useNavigate()
  return (
    <article className="ride-card overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-white/20">
      <div className="relative h-36 overflow-hidden bg-[#121619]">
        {journey.vehiclePrimaryPhotoUrl ? (
          <img src={journey.vehiclePrimaryPhotoUrl} alt={`${journey.vehicleMake} ${journey.vehicleModel}`} loading="lazy" decoding="async" className="h-full w-full max-w-full object-cover opacity-85" />
        ) : (
          <div className="grid h-full place-items-center text-white/25"><CarFront className="h-12 w-12" /></div>
        )}
        <span className="absolute right-3 top-3 rounded-full border border-white/10 bg-[#0b0d0f]/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
          {journey.availableSeats} seat{journey.availableSeats === 1 ? '' : 's'} left
        </span>
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-[color:var(--ride-lime)]/10 px-3 py-1 text-[11px] font-semibold text-[color:var(--ride-lime)]">{rideLabel(journey.vehicleCategory)}</span>
          <span className="flex items-center gap-1 text-xs text-white/65"><Clock3 className="h-3.5 w-3.5" />{formatTime(journey.departureTime)} · {formatDate(journey.departureTime)}</span>
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-white">
          <MapPin className="h-4 w-4 shrink-0 text-[color:var(--ride-lime)]" />
          <span className="truncate">{journey.originName}</span>
          <span className="text-white/30">→</span>
          <span className="truncate">{journey.destinationName}</span>
        </div>
        <div className="mt-4 flex items-center gap-3 border-t border-white/[0.08] pt-4">
          <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[color:var(--ride-lime)]/15 text-sm font-bold text-[color:var(--ride-lime)]">
            {journey.driverPhotoUrl ? <img src={journey.driverPhotoUrl} alt={journey.driverName} loading="lazy" decoding="async" className="h-full w-full max-w-full object-cover" /> : journey.driverName.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{journey.driverName}</p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-white/45">
              <Star className="h-3 w-3 shrink-0 fill-[color:var(--ride-lime)] text-[color:var(--ride-lime)]" />
              {journey.driverRating.toFixed(1)} <span className="text-white/20">·</span> {journey.vehicleMake} {journey.vehicleModel}
            </p>
          </div>
          {journey.driverVerified && <ShieldCheck className="h-4 w-4 shrink-0 text-[color:var(--ride-lime)]" />}
        </div>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-lg font-semibold text-white">{formatRwf(journey.pricePerSeat)}</p>
            <p className="text-[11px] text-white/40">per seat · {journey.vehicleSeats} seats</p>
          </div>
          <button type="button" onClick={() => navigate(`/journeys/${journey.id}`)} className="inline-flex h-10 items-center gap-2 rounded-full bg-[color:var(--ride-lime)] px-4 text-xs font-bold text-[#15180d] transition hover:brightness-105 active:scale-95">
            Select ride <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  )
}

export default function SearchPage() {
  const isDesktop = useIsDesktop()
  const [searchParams, setSearchParams] = useSearchParams()
  const [from, setFrom] = useState(searchParams.get('from') ?? '')
  const [to, setTo] = useState(searchParams.get('to') ?? '')
  const [date, setDate] = useState(searchParams.get('date') ?? '')
  const [seats, setSeats] = useState(Number(searchParams.get('passengers') ?? 1))
  const [formError, setFormError] = useState<string | null>(null)

  const { data: locations, isLoading: locationsLoading, isError: locationsError, refetch } = useQuery({
    queryKey: ['locations'],
    queryFn: locationsService.list,
  })
  const originId = locations?.find((location) => location.name === from)?.id
  const destinationId = locations?.find((location) => location.name === to)?.id

  const { data: results, isLoading, isFetching, isError, refetch: retrySearch } = useQuery({
    queryKey: ['journeys', 'search', originId, destinationId, date, seats],
    queryFn: () => journeysService.search({ originId: originId!, destinationId: destinationId!, date, seats }),
    enabled: !!originId && !!destinationId && !!date && date >= getLocalDateString() && seats > 0 && from !== to,
  })

  const onSearch = (event: FormEvent) => {
    event.preventDefault()
    if (!from.trim() || !to.trim()) {
      setFormError('Choose both a pick-up and a destination.')
      return
    }
    if (from === to) {
      setFormError('Choose two different cities for your journey.')
      return
    }
    if (!originId || !destinationId) {
      setFormError('Choose each city from the suggestions so we can find matching rides.')
      return
    }
    if (!date) {
      setFormError('Choose a travel date to find available rides.')
      return
    }
    if (date < getLocalDateString()) {
      setFormError('Choose today or a future date.')
      return
    }
    setFormError(null)
    const params = new URLSearchParams()
    params.set('from', from)
    params.set('to', to)
    params.set('date', date)
    if (seats !== 1) params.set('passengers', String(seats))
    setSearchParams(params)
  }
  const swapLocations = () => {
    setFrom(to)
    setTo(from)
    setFormError(null)
  }
  const hasSearched = !!originId && !!destinationId && !!date && date >= getLocalDateString() && seats > 0 && from !== to
  const busy = isLoading || isFetching

  return (
    <div className="ride-page">
      <div className="ride-search-layout px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-7 sm:px-6 sm:pt-10 lg:px-8">
        <section className="min-w-0">
        <div className="mb-6">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[color:var(--ride-lime)]">Ride search</p>
          <h1 className="mt-2 text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-tight text-white">Find your next ride</h1>
          <p className="mt-2 text-sm text-white/45">Compare verified drivers and clear per-seat pricing.</p>
        </div>
        <form onSubmit={onSearch} className="ride-card p-4 sm:p-5">
          <LocationInputCard
            locations={locations}
            from={from}
            to={to}
            onFromChange={(value) => { setFrom(value); setFormError(null) }}
            onToChange={(value) => { setTo(value); setFormError(null) }}
            onSwap={swapLocations}
            loading={locationsLoading}
          />
          {formError && <p role="alert" className="mt-3 rounded-xl border border-amber-200/10 bg-amber-200/[0.05] px-4 py-3 text-sm text-amber-100/85">{formError}</p>}
          {locationsError && (
            <div role="alert" className="mt-3 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/10 p-4">
              <div>
                <p className="text-sm font-medium text-white">Cities couldn't be loaded</p>
                <p className="mt-1 text-xs text-white/45">Check your connection and retry.</p>
              </div>
              <button type="button" onClick={() => refetch()} className="rounded-full bg-[color:var(--ride-lime)] px-4 py-2 text-xs font-bold text-[#15180d]">Retry</button>
            </div>
          )}
          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <label className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/10 px-3 py-3">
              <CalendarDays className="h-4 w-4 text-[color:var(--ride-lime)]" />
              <span className="flex-1"><span className="block text-[10px] text-white/40">Travel date</span><input aria-label="Travel date" type="date" min={getLocalDateString()} value={date} onInvalid={(event) => { event.preventDefault(); setFormError('Choose today or a future date.') }} onChange={(event) => { setDate(event.target.value); setFormError(null) }} className="ride-field mt-1 text-sm" /></span>
            </label>
            <label className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/10 px-3 py-3">
              <Users className="h-4 w-4 text-[color:var(--ride-lime)]" />
              <span className="flex-1"><span className="block text-[10px] text-white/40">Passengers</span><select aria-label="Passengers" value={seats} onChange={(event) => { setSeats(Number(event.target.value)); setFormError(null) }} className="ride-field mt-1 text-sm">{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} passenger{n === 1 ? '' : 's'}</option>)}</select></span>
            </label>
            <Button type="submit" className="ride-primary h-full min-h-12 rounded-full px-6 font-semibold"><Search className="h-4 w-4" /> Search</Button>
          </div>
          {from && to && from === to && <p role="alert" className="mt-3 text-xs text-amber-200">Choose two different cities for your journey.</p>}
        </form>

        <div className="mt-7">
          {busy && (
            <>
              <p className="mb-4 text-sm text-white/50">Finding available rides…</p>
              <div className="ride-search-results">{[1, 2, 3].map((item) => <div key={item} className="ride-skeleton h-80 rounded-[24px]" />)}</div>
            </>
          )}
          {!busy && isError && hasSearched && (
            <div role="alert" className="ride-card p-8 text-center">
              <SearchX className="mx-auto h-8 w-8 text-white/40" />
              <p className="mt-4 font-semibold text-white">We couldn't find rides right now</p>
              <p className="mt-2 text-sm text-white/45">Please try the search again.</p>
              <button type="button" onClick={() => retrySearch()} className="mt-5 rounded-full bg-[color:var(--ride-lime)] px-5 py-2.5 text-sm font-bold text-[#15180d]">Retry search</button>
            </div>
          )}
          {!busy && hasSearched && results && results.length > 0 && (
            <>
              <p className="mb-4 text-sm text-white/50"><span className="font-semibold text-white">{results.length} ride{results.length === 1 ? '' : 's'}</span> found · {from} → {to}</p>
              <div className="ride-search-results">{results.map((journey) => <JourneyCard key={journey.id} journey={journey} />)}</div>
            </>
          )}
          {!busy && hasSearched && results?.length === 0 && (
            <div className="ride-card p-10 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white/[0.06]"><SearchX className="h-6 w-6 text-white/50" /></div>
              <p className="mt-5 font-semibold text-white">No rides found</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-white/45">There are no journeys from {from} to {to} on this date. Try changing the date or number of passengers.</p>
            </div>
          )}
          {!hasSearched && (
            <div className="ride-card flex items-center gap-4 p-6 text-sm text-white/50">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[color:var(--ride-lime)]/10 text-[color:var(--ride-lime)]"><MapPin className="h-5 w-5" /></span>
              <span>Select your pick-up, destination and travel date to see available rides and prices.</span>
            </div>
          )}
        </div>
        </section>
        {isDesktop && hasSearched && (
          <aside className="ride-search-map">
            <RouteMap from={from} to={to} className="h-full w-full" />
          </aside>
        )}
      </div>
    </div>
  )
}
