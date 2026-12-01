import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  ArrowDownUp,
  CarFront,
  ChevronRight,
  CircleDot,
  MapPin,
  MessageCircle,
  Navigation,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react'
import type { Journey, Location } from '@/types'
import { useIsMobile } from '@/hooks/useMediaQuery'

export function LocationInputCard({
  locations,
  from,
  to,
  onFromChange,
  onToChange,
  onSwap,
  loading = false,
}: {
  locations?: Location[]
  from: string
  to: string
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
  onSwap: () => void
  loading?: boolean
}) {
  return (
    <div className="ride-card relative p-4 sm:p-5">
      <div className="pointer-events-none absolute bottom-10 left-[2.15rem] top-10 border-l border-dashed border-white/20" />
      <div className="relative flex min-h-14 items-center gap-3 pr-12">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/5 text-white/65">
          <CircleDot className="h-4 w-4" />
        </span>
        <LocationCombobox
          id="pickup-location"
          label="Pick-up"
          placeholder="Add a pick-up location"
          value={from}
          locations={locations}
          excludedName={to}
          loading={loading}
          onChange={onFromChange}
        />
      </div>
      <div className="mx-12 border-t border-white/[0.07]" />
      <div className="relative flex min-h-14 items-center gap-3 pr-12">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[color:var(--ride-lime)]/10 text-[color:var(--ride-lime)]">
          <MapPin className="h-4 w-4" />
        </span>
        <LocationCombobox
          id="destination-location"
          label="Destination"
          placeholder="Add your destination"
          value={to}
          locations={locations}
          excludedName={from}
          loading={loading}
          onChange={onToChange}
        />
      </div>
      <button
        type="button"
        onClick={onSwap}
        aria-label="Swap pick-up and destination"
        className="absolute right-4 top-1/2 z-40 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-[#252a2e] text-white/75 transition hover:border-[color:var(--ride-lime)]/40 hover:text-[color:var(--ride-lime)] active:scale-95"
      >
        <ArrowDownUp className="h-4 w-4" />
      </button>
      {!loading && locations?.length === 0 && (
        <p role="status" className="mt-3 text-xs text-white/45">No cities are available right now.</p>
      )}
    </div>
  )
}

function LocationCombobox({
  id,
  label,
  placeholder,
  value,
  locations,
  excludedName,
  loading,
  onChange,
}: {
  id: string
  label: string
  placeholder: string
  value: string
  locations?: Location[]
  excludedName: string
  loading: boolean
  onChange: (value: string) => void
}) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const query = value.trim().toLocaleLowerCase()
  const options = (locations ?? []).filter((location) =>
    location.name !== excludedName
    && `${location.name} ${location.region ?? ''}`.toLocaleLowerCase().includes(query),
  )

  const choose = (name: string) => {
    onChange(name)
    setOpen(false)
    setActiveIndex(-1)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key === 'ArrowDown' && options.length) {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) => Math.min(index + 1, options.length - 1))
      return
    }
    if (event.key === 'ArrowUp' && options.length) {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) => index < 0 ? options.length - 1 : Math.max(index - 1, 0))
      return
    }
    if (event.key === 'Enter' && open && options.length) {
      event.preventDefault()
      choose(options[activeIndex < 0 ? 0 : activeIndex].name)
    }
  }

  return (
    <span className={`relative min-w-0 flex-1 ${open ? 'z-30' : ''}`}>
      <label htmlFor={id} className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">{label}</label>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-label={label === 'Pick-up' ? 'Pick-up location' : 'Destination'}
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && options[activeIndex] ? `${listId}-${options[activeIndex].id}` : undefined}
        aria-required="true"
        autoComplete="off"
        className="ride-field text-sm font-medium"
        placeholder={placeholder}
        value={value}
        onFocus={() => {
          setOpen(true)
          setActiveIndex(-1)
        }}
        onBlur={() => setTimeout(() => setOpen(false), 0)}
        onChange={(event) => {
          onChange(event.target.value)
          setActiveIndex(-1)
          setOpen(true)
        }}
        onKeyDown={handleKeyDown}
      />
      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label={`${label} city suggestions`}
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-56 min-w-48 overflow-y-auto rounded-2xl border border-white/10 bg-[#1b1f23] p-1 shadow-2xl"
        >
          {loading ? (
            <p role="status" className="px-3 py-3 text-xs text-white/50">Loading cities…</p>
          ) : options.length ? (
            options.map((location, index) => (
              <button
                key={location.id}
                id={`${listId}-${location.id}`}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(location.name)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  index === activeIndex ? 'bg-white/[0.08] text-[color:var(--ride-lime)]' : 'text-white/80 hover:bg-white/[0.06]'
                }`}
              >
                <span>{location.name}</span>
                {location.region && <span className="truncate text-xs text-white/40">{location.region}</span>}
              </button>
            ))
          ) : (
            <p role="status" className="px-3 py-3 text-xs text-white/50">
              {locations?.length ? 'No matching cities.' : 'No cities are available right now.'}
            </p>
          )}
        </div>
      )}
    </span>
  )
}

export function RideTypeCard({
  title,
  eta,
  seats,
  price,
  selected = false,
  onClick,
}: {
  title: string
  eta: string
  seats: number
  price: string
  selected?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-w-[164px] flex-1 rounded-[22px] border p-4 text-left transition duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${
        selected
          ? 'border-[color:var(--ride-lime)] bg-[color:var(--ride-lime)]/[0.09] shadow-[0_0_0_1px_rgba(216,243,74,0.12)]'
          : 'border-[color:var(--ride-border)] bg-[color:var(--ride-card)] hover:border-white/20'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-white">{title}</p>
          <p className="mt-1 text-xs text-white/45">{eta === '—' ? 'Trip estimate unavailable' : `~${eta} min trip`}</p>
        </div>
        <span className={`grid h-9 w-9 place-items-center rounded-full ${selected ? 'bg-[color:var(--ride-lime)] text-[#11140b]' : 'bg-white/5 text-white/65'}`}>
          <CarFront className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-5 flex items-center justify-between gap-2 text-xs text-white/55">
        <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{seats > 0 ? `${seats} seats` : 'Select route'}</span>
        <span className="text-right font-semibold text-white">{price}</span>
      </div>
    </button>
  )
}

export function PlateBadge({ plate }: { plate?: string }) {
  if (!plate) return null
  return (
    <span className="inline-flex items-center rounded-md border border-white/20 bg-white px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider text-[#1b1f23]">
      {plate}
    </span>
  )
}

export function DriverCard({ journey }: { journey: Journey }) {
  return (
    <div className="relative overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#202529] p-5">
      <div className="absolute -right-4 -top-4 h-40 w-40 rounded-full bg-[color:var(--ride-lime)]/[0.04]" />
      <div className="relative flex items-center gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[color:var(--ride-lime)] text-sm font-bold text-[#15180d]">
          {journey.driverPhotoUrl
            ? <img src={journey.driverPhotoUrl} alt={journey.driverName} loading="lazy" decoding="async" className="h-full w-full max-w-full object-cover" />
            : journey.driverName.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate font-semibold text-white">{journey.driverName}</p>
            {journey.driverVerified && <ShieldCheck className="h-4 w-4 shrink-0 text-[color:var(--ride-lime)]" />}
          </div>
          <p className="truncate text-xs text-white/50">{journey.vehicleMake} {journey.vehicleModel}</p>
        </div>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-white">
          <Star className="h-3.5 w-3.5 fill-[color:var(--ride-lime)] text-[color:var(--ride-lime)]" />
          {journey.driverRating.toFixed(1)}
        </span>
      </div>
      <div className="relative mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-white/[0.07] px-3 py-1 text-xs text-white/65">{journey.vehicleCategory}</span>
        <span className="rounded-full bg-white/[0.07] px-3 py-1 text-xs text-white/65">{journey.vehicleSeats} seats</span>
      </div>
      <div className="relative mt-5">
        <div className="flex items-center justify-between text-xs text-white/55">
          <span>User safety rating</span>
          <span className="font-medium text-white">{Math.round((journey.driverRating / 5) * 100)}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-[color:var(--ride-lime)]" style={{ width: `${Math.min(100, Math.max(0, journey.driverRating * 20))}%` }} />
        </div>
      </div>
    </div>
  )
}

const cityCoordinates: Record<string, L.LatLngTuple> = {
  Kigali: [-1.9441, 30.0619],
  Musanze: [-1.4998, 29.6349],
  Rubavu: [-1.6792, 29.2600],
  Huye: [-2.5967, 29.7394],
  Nyagatare: [-1.2975, 30.3250],
  Rusizi: [-2.4846, 28.9075],
  Karongi: [-2.1533, 29.3500],
  Muhanga: [-2.0840, 29.7500],
}

export function RouteMap({
  from,
  to,
  className = '',
  showRoute = true,
}: {
  from: string
  to: string
  className?: string
  showRoute?: boolean
}) {
  const mapElement = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mapElement.current) return

    const start = cityCoordinates[from] ?? cityCoordinates.Kigali
    const end = cityCoordinates[to] ?? cityCoordinates.Musanze
    const map = L.map(mapElement.current, {
      attributionControl: false,
      zoomControl: false,
      scrollWheelZoom: false,
    })
    L.control.attribution({ position: 'topright', prefix: 'Leaflet' }).addTo(map)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      subdomains: 'abc',
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map)
    if (showRoute && from && to) {
      const route = L.polyline([start, end], {
        color: '#d8f34a',
        weight: 5,
        opacity: 0.95,
        lineCap: 'round',
      }).addTo(map)
      L.circleMarker(start, {
        radius: 8,
        color: '#121619',
        weight: 4,
        fillColor: '#d8f34a',
        fillOpacity: 1,
      }).addTo(map)
      L.circleMarker(end, {
        radius: 8,
        color: '#d8f34a',
        weight: 4,
        fillColor: '#121619',
        fillOpacity: 1,
      }).addTo(map)
      map.fitBounds(route.getBounds(), { padding: [48, 48], maxZoom: 9 })
    } else {
      map.setView(cityCoordinates.Kigali, 8)
    }

    const resizeMap = () => map.invalidateSize()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resizeMap)
    observer?.observe(mapElement.current)
    window.addEventListener('resize', resizeMap)
    window.addEventListener('orientationchange', resizeMap)
    const resizeFrame = requestAnimationFrame(() => map.invalidateSize())

    return () => {
      cancelAnimationFrame(resizeFrame)
      observer?.disconnect()
      window.removeEventListener('resize', resizeMap)
      window.removeEventListener('orientationchange', resizeMap)
      map.remove()
    }
  }, [from, showRoute, to])

  return (
    <div className={`relative isolate overflow-hidden bg-[#121619] ${className}`}>
      <div ref={mapElement} role="img" aria-label={`Map route from ${from || 'pick-up'} to ${to || 'destination'}`} className="ride-map-canvas absolute inset-0" />
      <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/10 bg-[#101416]/85 px-3 py-2 text-xs text-white/75 backdrop-blur">
        <Navigation className="h-3.5 w-3.5 text-[color:var(--ride-lime)]" />
        {showRoute && from && to ? `Rwanda · ${from} to ${to}` : 'Rwanda · Map preview'}
      </div>
    </div>
  )
}

export function BottomSheet({ children, className = '' }: { children: ReactNode; className?: string }) {
  const isMobile = useIsMobile()
  const [expanded, setExpanded] = useState(false)
  const pointerStart = useRef<number | null>(null)
  const wasDragged = useRef(false)
  const contentId = useId()

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    pointerStart.current = event.clientY
    wasDragged.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (pointerStart.current === null) return
    const movement = pointerStart.current - event.clientY
    pointerStart.current = null
    if (Math.abs(movement) > 24) {
      wasDragged.current = true
      setExpanded(movement > 0)
    }
  }
  const handleToggle = () => {
    if (wasDragged.current) {
      wasDragged.current = false
      return
    }
    setExpanded((value) => !value)
  }

  return (
    <section className={`ride-card ride-bottom-sheet ${expanded ? 'is-expanded' : ''} ${className}`}>
      {isMobile && (
        <button
          type="button"
          className="ride-sheet-handle"
          aria-label={expanded ? 'Collapse ride details' : 'Expand ride details'}
          aria-controls={contentId}
          aria-expanded={expanded}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => { pointerStart.current = null }}
          onClick={handleToggle}
        />
      )}
      <div id={contentId}>{children}</div>
    </section>
  )
}

export function ChatBar({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      title={!onClick ? 'Driver messaging is not available yet' : undefined}
      className="flex w-full items-center gap-3 rounded-[20px] border border-white/10 bg-[#202529] px-4 py-4 text-left transition hover:border-[color:var(--ride-lime)]/30 disabled:cursor-not-allowed disabled:opacity-70"
    >
      <span className="grid h-10 w-10 place-items-center rounded-full bg-[color:var(--ride-lime)] text-[#11140b]"><MessageCircle className="h-5 w-5" /></span>
      <span className="flex-1">
        <span className="block text-sm font-semibold text-white">Chat with driver</span>
        <span className="mt-0.5 block text-xs text-white/45">{onClick ? 'Open your booking' : 'Messaging is not available yet'}</span>
      </span>
      <ChevronRight className="h-5 w-5 text-white/55" />
    </button>
  )
}

export function RideSectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold text-white">{children}</h2>{action}</div>
}
