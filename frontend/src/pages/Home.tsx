import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  CalendarDays,
  CarFront,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Package,
  Search,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui'
import { LocationInputCard, RideSectionTitle, RideTypeCard, RouteMap } from '@/components/ride/RideComponents'
import { journeysService, locationsService } from '@/services/journeys.service'
import { useAuth } from '@/context/AuthContext'
import { useMediaQuery } from '@/hooks/useMediaQuery'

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

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const showTabletMap = useMediaQuery('(min-width: 768px) and (min-height: 501px)')
  const { data: locations, isLoading: locationsLoading, isError: locationsError, refetch } = useQuery({
    queryKey: ['locations'],
    queryFn: locationsService.list,
  })
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const [passengers, setPassengers] = useState('1')
  const [rideMode, setRideMode] = useState<'driver' | 'package'>('driver')
  const [formError, setFormError] = useState<string | null>(null)
  const originId = locations?.find((location) => location.name === from)?.id
  const destinationId = locations?.find((location) => location.name === to)?.id

  const { data: journeys, isLoading: journeysLoading, isError: journeysError, refetch: retryJourneys } = useQuery({
    queryKey: ['journeys', 'home-preview', originId, destinationId, date, passengers],
    queryFn: () => journeysService.search({
      originId: originId!,
      destinationId: destinationId!,
      date,
      seats: Number(passengers),
    }),
    enabled: !!originId && !!destinationId && !!date && date >= getLocalDateString() && from !== to,
  })
  const featuredJourney = journeys?.[0]

  const swapLocations = () => {
    setFrom(to)
    setTo(from)
    setFormError(null)
  }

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
    if (passengers !== '1') params.set('passengers', passengers)
    navigate(`/search?${params.toString()}`)
  }

  const rideOptions = journeys?.slice(0, 6)

  return (
    <div className="ride-page">
      <div className="ride-home-layout mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8">
        <section className="ride-home-content px-0 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-7 sm:pt-10 lg:pt-4">
        <div id="how" className="mb-7 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium tracking-wide text-white/45">Tega Privé · Rwanda</p>
            <h1 className="mt-1 text-[clamp(1.7rem,3vw,2.4rem)] font-semibold leading-tight tracking-[-0.04em] text-white">
              Where do you want to go?
            </h1>
          </div>
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[color:var(--ride-lime)] text-sm font-bold text-[#15180d]">
            {user?.firstName.slice(0, 1).toUpperCase() ?? 'T'}
          </div>
        </div>

        <div id="safety" className="mb-5 flex items-center gap-3 rounded-full border border-white/[0.07] bg-white/[0.035] py-2 pl-2 pr-4">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[color:var(--ride-lime)]/10 text-[color:var(--ride-lime)]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{featuredJourney ? featuredJourney.driverName : user ? `Hi, ${user.firstName}` : 'Your next ride starts here'}</p>
            <p className="truncate text-[11px] text-white/45">
              {featuredJourney
                ? `${featuredJourney.vehicleMake} ${featuredJourney.vehicleModel} · ${featuredJourney.driverRating.toFixed(1)} rating`
                : 'Verified drivers across Rwanda'}
            </p>
          </div>
          <span className="flex items-center gap-1 text-xs text-white/65">
            <Star className="h-3 w-3 fill-[color:var(--ride-lime)] text-[color:var(--ride-lime)]" />
            {featuredJourney ? featuredJourney.driverRating.toFixed(1) : 'Trusted rides'}
          </span>
        </div>

        <form onSubmit={onSearch}>
          <div id="destinations">
            <LocationInputCard
              locations={locations}
              from={from}
              to={to}
              onFromChange={(value) => { setFrom(value); setFormError(null) }}
              onToChange={(value) => { setTo(value); setFormError(null) }}
              onSwap={swapLocations}
              loading={locationsLoading}
            />
          </div>

          {formError && <p role="alert" className="mt-3 rounded-xl border border-amber-200/10 bg-amber-200/[0.05] px-4 py-3 text-sm text-amber-100/85">{formError}</p>}

          {locationsError && (
            <div role="alert" className="mt-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1b1f23] p-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/5 text-white/60"><CircleHelp className="h-4 w-4" /></span>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">We couldn't load the cities</p>
                <p className="mt-0.5 text-xs text-white/45">Please check your connection and try again.</p>
              </div>
              <button type="button" onClick={() => refetch()} className="rounded-full bg-[color:var(--ride-lime)] px-4 py-2 text-xs font-bold text-[#15180d] transition hover:brightness-105">
                Retry
              </button>
            </div>
          )}

          <div className="mt-4 flex rounded-full bg-[#1b1f23] p-1">
            <button type="button" onClick={() => setRideMode('driver')} className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition ${rideMode === 'driver' ? 'bg-[color:var(--ride-lime)] text-[#15180d]' : 'text-white/55 hover:text-white'}`}>
              <CarFront className="h-4 w-4" /> Driver
            </button>
            <button type="button" onClick={() => setRideMode('package')} className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition ${rideMode === 'package' ? 'bg-[color:var(--ride-lime)] text-[#15180d]' : 'text-white/55 hover:text-white'}`}>
              <Package className="h-4 w-4" /> Package
              <span className={`rounded-full px-2 py-0.5 text-[9px] uppercase tracking-wide ${rideMode === 'package' ? 'bg-black/10 text-black/60' : 'bg-white/10 text-white/45'}`}>Soon</span>
            </button>
          </div>

          <div className="ride-card mt-4 p-4 sm:p-5">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">When and who is travelling?</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/10 px-3 py-3">
                <CalendarDays className="h-4 w-4 shrink-0 text-[color:var(--ride-lime)]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] text-white/40">Travel date</span>
                  <input aria-label="Travel date" type="date" min={getLocalDateString()} value={date} onInvalid={(event) => { event.preventDefault(); setFormError('Choose today or a future date.') }} onChange={(event) => { setDate(event.target.value); setFormError(null) }} className="ride-field mt-1 text-sm" />
                </span>
              </label>
              <label className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/10 px-3 py-3">
                <Users className="h-4 w-4 shrink-0 text-[color:var(--ride-lime)]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] text-white/40">Passengers</span>
                  <select aria-label="Passengers" value={passengers} onChange={(event) => { setPassengers(event.target.value); setFormError(null) }} className="ride-field mt-1 text-sm">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} passenger{n === 1 ? '' : 's'}</option>)}
                  </select>
                </span>
              </label>
            </div>
            <Button type="submit" size="lg" className="ride-primary mt-4 h-12 w-full rounded-full font-semibold" disabled={rideMode === 'package'}>
              <Search className="h-4 w-4" /> {rideMode === 'package' ? 'Packages coming soon' : 'Find a ride'}
            </Button>
          </div>
        </form>

        <div className="mt-7">
          <RideSectionTitle action={<button type="button" onClick={() => navigate('/search')} className="text-xs font-medium text-[color:var(--ride-lime)]">See all <ChevronRight className="inline h-3.5 w-3.5" /></button>}>
            {rideOptions ? `Rides ${from} → ${to}` : 'Choose your ride'}
          </RideSectionTitle>
          {journeysError ? (
            <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#1b1f23] p-4">
              <span className="text-xs text-white/55">Ride fares could not be loaded.</span>
              <button type="button" onClick={() => retryJourneys()} className="rounded-full bg-[color:var(--ride-lime)] px-4 py-2 text-xs font-bold text-[#15180d]">Retry</button>
            </div>
          ) : journeysLoading ? (
            <div className="ride-home-options">
              {[1, 2, 3].map((item) => <div key={item} className="ride-skeleton h-32 min-w-[164px] flex-1 rounded-[22px]" />)}
            </div>
          ) : rideOptions?.length ? (
            <div className="ride-home-options">
              {rideOptions.map((journey, index) => (
                <RideTypeCard
                  key={journey.id}
                  title={rideLabel(journey.vehicleCategory)}
                  eta={journey.estimatedArrival ? `${Math.max(1, Math.round((new Date(journey.estimatedArrival).getTime() - new Date(journey.departureTime).getTime()) / 60000))}` : '—'}
                  seats={journey.availableSeats}
                  price={formatRwf(journey.pricePerSeat)}
                  selected={index === 0}
                  onClick={() => navigate(`/journeys/${journey.id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="ride-card rounded-[22px] p-5 text-sm text-white/50">
              {from && to && date
                ? 'No rides are available for this route and date yet.'
                : 'Choose a route and travel date to see available rides and prices.'}
            </div>
          )}
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-white/35"><Clock3 className="h-3 w-3" /> Live fares appear after you choose a route and date.</p>
        </div>
        <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-white/35">
          <Check className="h-3 w-3 text-[color:var(--ride-lime)]" /> Secure bookings · Transparent per-seat pricing
        </div>
        <details id="faq" className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-white/75">How are drivers verified?</summary>
          <p className="mt-3 text-xs leading-relaxed text-white/45">Drivers and vehicles are reviewed before journeys can be offered. Booking and payment continue through the existing secure flow.</p>
        </details>
        </section>
        {showTabletMap && (
          <aside className="ride-home-map">
            <RouteMap from={from} to={to} showRoute={Boolean(from && to)} className="h-full w-full" />
          </aside>
        )}
      </div>
    </div>
  )
}
