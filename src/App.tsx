import { useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { ArrowUpRight, Check, MoveHorizontal, Pause, Play, Volume2, VolumeX } from 'lucide-react';

// --- Pulled directly from shadcn/ui (new-york-v4) ---
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';

// --- Pulled directly from @rare-ui ---
import ScrollProgress from '@/components/ui/scroll-progress';
import GravityLetters from '@/components/ui/gravity-letters';
import ScratchCard from '@/components/ui/scratch-card';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { Faq } from '@/components/ui/faq';

// --- Pulled directly from @beui ---
import { TiltCard } from '@/components/ui/tilt-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SoundProvider } from '@/lib/sound';

// --- Pulled directly from @beautifului ---
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Switch } from '@/components/ui/Switch';
import { ValuePill } from '@/components/ui/ValuePill';

// --- Pulled directly from @affectui ---
import { Badge } from '@/components/ui/badge';

import { FAQ_ITEMS, GALLERY, SCROLL_SECTIONS, VENUE_ZONES, type ZoneId } from '@/data/venue';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const SQUAD_DATA = {
  'Red Outlaws': {
    spawn: 'Lower Saloon & Bank Doors',
    detail: 'Close-quarter barrel flanks with rapid tag bursts and quick shield resets.',
    badgeTone: 'danger' as const,
    accent: '#d45549',
  },
  'Green Rangers': {
    spawn: 'Upper Timber Catwalk',
    detail: 'High-ground sightlines across the foggy Main Street with elevation bonus points.',
    badgeTone: 'success' as const,
    accent: '#5eb57c',
  },
};

export function App() {
  const reduce = useReducedMotion();
  const [muted, setMuted] = useState(false);

  // Hero scroll parallax
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(heroProgress, [0, 1], ['0%', '18%']);
  const heroImgScale = useTransform(heroProgress, [0, 1], [1.02, 1.12]);

  // Kinetic scroll-velocity ribbon
  const { scrollY } = useScroll();
  const scrollVel = useVelocity(scrollY);
  const smoothVel = useSpring(scrollVel, { stiffness: 280, damping: 38 });
  const ribbonSkew = useTransform(smoothVel, [-1800, 1800], [-3, 3]);
  const [tickerPaused, setTickerPaused] = useState(false);

  // Interactive Laser Tag comparison slider
  const [comparePos, setComparePos] = useState(52);
  const [dragging, setDragging] = useState(false);
  const [squad, setSquad] = useState<'Red Outlaws' | 'Green Rangers'>('Red Outlaws');
  const compareRef = useRef<HTMLDivElement>(null);

  // Live Itinerary Configurator
  const [guests, setGuests] = useState(12);
  const [selectedZones, setSelectedZones] = useState<ZoneId[]>(['vr', 'laser', 'bowling']);
  const [includeFood, setIncludeFood] = useState(true);

  // Booking modal (shadcn/ui Dialog + transitions.dev error shake)
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingLabel, setBookingLabel] = useState('Reserve a Session');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Lightbox Dialog
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // transitions.dev text-states-swap demo on perk copy button
  const [copiedCode, setCopiedCode] = useState(false);

  const toggleZone = (id: ZoneId) => {
    setSelectedZones((prev) => {
      if (prev.includes(id)) return prev.length === 1 ? prev : prev.filter((z) => z !== id);
      return [...prev, id];
    });
  };

  const pricing = useMemo(() => {
    const active = VENUE_ZONES.filter((z) => selectedZones.includes(z.id));
    const base = active.reduce((s, z) => s + z.price, 0);
    const food = includeFood ? 55 : 0;
    const discount = active.length >= 3 ? 0.85 : active.length === 2 ? 0.92 : 1;
    const perGuest = Math.round((base + food) * discount);
    const total = perGuest * guests;
    const mins = active.reduce((s, z) => s + z.durationMin, includeFood ? 25 : 0);
    return { active, perGuest, total, mins, pctOff: Math.round((1 - discount) * 100) };
  }, [guests, selectedZones, includeFood]);

  const updateCompare = (clientX: number) => {
    const el = compareRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setComparePos(Math.max(4, Math.min(96, ((clientX - r.left) / r.width) * 100)));
  };

  const openBooking = (label: string) => {
    setBookingLabel(label);
    setSubmitted(false);
    setFormError('');
    setBookingOpen(true);
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || guestPhone.trim().length < 7) {
      setFormError('Enter your name and a valid phone number.');
      setIsShaking(false);
      requestAnimationFrame(() => setIsShaking(true));
      return;
    }
    setFormError('');
    setSubmitted(true);
  };

  const activeSquad = SQUAD_DATA[squad];

  return (
    <SoundProvider enabled={!muted}>
    <div className="min-h-screen bg-background text-foreground">
      {/* Minimal Studio Header inspired by uizze.com / inspora.design */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#hero" className="flex items-center gap-2.5" translate="no">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary font-display text-sm font-bold text-primary-foreground">
              G
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-foreground">
              GO<span className="text-green">.</span>Land
            </span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#explore" className="transition-colors hover:text-foreground">Arenas</a>
            <a href="#laser-compare" className="transition-colors hover:text-foreground">Laser Tag</a>
            <a href="#arcade-perk" className="transition-colors hover:text-foreground">Perk</a>
            <a href="#builder" className="transition-colors hover:text-foreground">Build a Day</a>
            <a href="#faq" className="transition-colors hover:text-foreground">FAQ</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted(!muted)}
              aria-label={muted ? 'Enable UI sound effects' : 'Mute UI sound effects'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
            >
              {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
            </button>
            <Button
              onClick={() => openBooking('Reserve Your Squad')}
              className="rounded-full bg-primary px-5 font-semibold text-primary-foreground hover:bg-green"
            >
              Reserve
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* 1. HERO — Full-bleed architectural photograph + scroll parallax + sharp uizze editorial type */}
        <section
          id="hero"
          ref={heroRef}
          className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pt-20"
        >
          <motion.div
            style={reduce ? undefined : { y: heroImgY, scale: heroImgScale }}
            className="pointer-events-none absolute inset-0"
          >
            <img
              src="./images/vr-arena.jpg"
              alt="Friends playing free-roam VR inside the GO.Land timber lodge while spectators cheer from a leather sofa."
              width={2000}
              height={1116}
              fetchPriority="high"
              className="h-full w-full object-cover object-[56%_40%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/65 to-background/35" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />
          </motion.div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
            <div className="max-w-3xl">
              <div className="overflow-hidden">
                <motion.h1
                  initial={reduce ? undefined : { y: '100%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.72, ease: EASE_OUT }}
                  className="font-display text-[clamp(3rem,8vw,5.75rem)] font-bold leading-[0.95] tracking-[-0.035em] text-foreground"
                >
                  Four arenas.
                  <br />
                  One loud night<span className="text-green">.</span>
                </motion.h1>
              </div>

              <motion.p
                initial={reduce ? undefined : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
                className="mt-6 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg"
              >
                Free-roam VR, a two-story Wild West laser tag fort, hardwood bowling with cold Goldstar, and a mezzanine party loft built inside a single Golan timber lodge.
              </motion.p>

              <motion.div
                initial={reduce ? undefined : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: EASE_OUT }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <Button
                  size="lg"
                  onClick={() => openBooking('Full Lodge Combo')}
                  className="rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground hover:bg-green"
                >
                  Book a Session
                  <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="rounded-full border-border-strong bg-background/60 px-6 text-base text-foreground backdrop-blur-sm hover:bg-card"
                >
                  <a href="#explore">Explore Arenas</a>
                </Button>
              </motion.div>

              <p className="mt-8 flex flex-wrap items-center gap-y-2 text-sm text-muted-foreground">
                Open daily for squads of
                <ValuePill tone="green">2–40 guests</ValuePill>
                across
                <ValuePill tone="orange">2 connected floors</ValuePill>
                starting at
                <ValuePill tone="neutral">₪55 / guest</ValuePill>
              </p>
            </div>
          </div>
        </section>

        {/* Scroll-velocity kinetic ticker */}
        <div className="relative overflow-hidden border-y border-border bg-card py-3.5 select-none">
          <motion.div style={reduce ? undefined : { skewX: ribbonSkew }}>
            <div
              className="kinetic-track items-center gap-10 pr-10"
              data-running={(!tickerPaused && !reduce).toString()}
            >
              {[
                'Free-Roam VR Arena',
                'Wild West Laser Tag',
                'Hardwood Bowling Lanes',
                'Mezzanine Birthday Loft',
                'Goldstar & Smash Burgers',
                'Free-Roam VR Arena',
                'Wild West Laser Tag',
                'Hardwood Bowling Lanes',
                'Mezzanine Birthday Loft',
                'Goldstar & Smash Burgers',
              ].map((txt, i) => (
                <div key={`${txt}-${i}`} className="flex shrink-0 items-center gap-10">
                  <span className="font-display text-base font-semibold tracking-tight text-foreground sm:text-lg">
                    {txt}
                  </span>
                  <span className="h-2 w-2 rotate-45 bg-green" aria-hidden="true" />
                </div>
              ))}
            </div>
          </motion.div>

          <button
            type="button"
            onClick={() => setTickerPaused((v) => !v)}
            aria-label={tickerPaused ? 'Play ticker' : 'Pause ticker'}
            className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-muted-foreground hover:text-foreground"
          >
            {tickerPaused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
        </div>

        {/* 2. EXPLORE ARENAS — Powered by @beui/tabs + @beui/tilt-card + @affectui/badge */}
        <section id="explore" className="scroll-anchor mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1.03] tracking-[-0.03em] text-foreground">
              Switch zones. Tilt the room.
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Animated tabs with optional tactile audio cues reveal each arena inside the lodge.
            </p>
          </div>

          <div className="mt-10">
            <Tabs defaultValue="vr" variant="pill">
              <TabsList className="mb-8 flex-wrap bg-card border border-border p-1">
                {VENUE_ZONES.map((z) => (
                  <TabsTrigger key={z.id} value={z.id}>
                    {z.shortName}
                  </TabsTrigger>
                ))}
              </TabsList>

              {VENUE_ZONES.map((zone) => (
                <TabsContent key={zone.id} value={zone.id}>
                  <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-7">
                      <TiltCard max={8} glare className="overflow-hidden rounded-2xl border border-border bg-card">
                        <img
                          src={zone.image}
                          alt={zone.alt}
                          loading="lazy"
                          width={2000}
                          height={1116}
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </TiltCard>
                    </div>

                    <div className="space-y-5 lg:col-span-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={zone.tone}>{zone.level}</Badge>
                        <Badge tone="neutral">{zone.duration}</Badge>
                        <Badge tone="neutral">{zone.capacity}</Badge>
                      </div>

                      <h3 className="font-display text-3xl font-bold tracking-tight text-foreground">
                        {zone.name}
                      </h3>
                      <p className="text-base leading-relaxed text-ink-2">{zone.summary}</p>

                      <ul className="space-y-2.5 text-sm text-muted-foreground">
                        {zone.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-green" aria-hidden="true" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex items-center justify-between border-t border-border pt-5">
                        <span className="tabular-nums font-display text-2xl font-bold text-foreground">
                          ₪{zone.price}
                          <span className="ml-1 font-sans text-sm font-normal text-muted-foreground">
                            / guest
                          </span>
                        </span>
                        <Button
                          onClick={() => openBooking(zone.name)}
                          className="rounded-full bg-primary px-6 text-primary-foreground hover:bg-green"
                        >
                          Book {zone.shortName}
                        </Button>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </section>

        {/* 3. LASER TAG COMPARISON — Pointer drag slider + @beautifului/SegmentedControl */}
        <section id="laser-compare" className="scroll-anchor border-y border-border bg-card/45 py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <h2 className="font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1.03] tracking-[-0.03em] text-foreground">
                  Main Street below. Fort catwalk above.
                </h2>
                <p className="mt-3 text-base text-muted-foreground">
                  Drag across the frame to compare both levels of the Wild West laser tag arena.
                </p>
              </div>

              <SegmentedControl
                options={['Red Outlaws', 'Green Rangers'] as const}
                value={squad}
                onChange={(v) => setSquad(v as 'Red Outlaws' | 'Green Rangers')}
                className="w-fit min-w-[260px]"
              />
            </div>

            <div
              ref={compareRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging(true);
                updateCompare(e.clientX);
              }}
              onPointerMove={(e) => dragging && updateCompare(e.clientX)}
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
              className={`relative mt-10 aspect-[16/9] w-full touch-pan-y select-none overflow-hidden rounded-2xl border border-border bg-background ${
                dragging ? 'cursor-grabbing' : 'cursor-ew-resize'
              }`}
            >
              <img
                src="./images/laser-fort.jpg"
                alt="Second-story wooden catwalk overlooking the stone laser tag fort."
                loading="lazy"
                draggable={false}
                width={2000}
                height={1116}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                style={{ clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}
                className="pointer-events-none absolute inset-0"
              >
                <img
                  src="./images/laser-saloon.jpg"
                  alt=""
                  loading="lazy"
                  draggable={false}
                  width={2000}
                  height={1116}
                  className="h-full w-full object-cover"
                />
              </div>

              <div
                style={{ left: `${comparePos}%` }}
                className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground"
              />
              <div
                role="slider"
                tabIndex={0}
                aria-label="Compare saloon floor and upper catwalk"
                aria-valuemin={4}
                aria-valuemax={96}
                aria-valuenow={Math.round(comparePos)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') setComparePos((p) => Math.max(4, p - 5));
                  if (e.key === 'ArrowRight') setComparePos((p) => Math.min(96, p + 5));
                }}
                style={{ left: `${comparePos}%` }}
                className="absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/80 bg-background/95 text-foreground shadow-xl"
              >
                <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone={activeSquad.badgeTone}>{squad}</Badge>
                <span className="text-sm font-medium text-foreground">{activeSquad.spawn}</span>
              </div>
              <p className="text-sm text-muted-foreground">{activeSquad.detail}</p>
            </div>
          </div>
        </section>

        {/* 4. INTERACTIVE PLAYGROUND & PERK — @rare-ui/gravity-letters + @rare-ui/scratch-card */}
        <section id="arcade-perk" className="scroll-anchor mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card lg:col-span-7">
              <div className="flex items-center justify-between border-b border-border px-6 py-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    Tap to drop letters
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Interactive gravity canvas from Rare UI — click or hold inside the stage.
                  </p>
                </div>
                <Badge tone="info">Interactive</Badge>
              </div>
              <div className="relative h-72 w-full bg-background/60 sm:h-80">
                <GravityLetters type="letters" size={44} color="#5eb57c" maxGlyphs={48} className="h-full w-full" />
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-foreground">
                  Scratch for a lane-side perk
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Use your cursor or finger on the foil card to reveal a sample group voucher.
                </p>
              </div>

              <div className="mt-6 flex justify-center">
                <ScratchCard
                  brand="GO.Land"
                  label="Scratch to reveal"
                  revealedLabel="Free Fries Tray"
                  copyValue="GOLAND-FRIES"
                  color="#4d8f60"
                  className="w-full max-w-xs"
                  onReveal={() => setCopiedCode(true)}
                />
              </div>

              <p className="mt-4 text-center text-xs text-muted-foreground">
                <span className={`t-text-swap ${copiedCode ? 'text-green' : ''}`}>
                  {copiedCode ? 'Voucher revealed — mention at the bar' : 'Demo reward card · zero charge'}
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* 5. LIVE ITINERARY BUILDER — shadcn/ui Slider + @beautifului/Switch + @rare-ui/AnimatedCounter */}
        <section id="builder" className="scroll-anchor border-y border-border bg-card/45 py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="space-y-8 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-7">
                <div>
                  <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.03em] text-foreground">
                    Build your session
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Combine 2+ zones for automatic multi-arena savings.
                  </p>
                </div>

                {/* shadcn/ui Radix Slider */}
                <div>
                  <div className="mb-3 flex items-baseline justify-between">
                    <span className="text-sm font-medium text-ink-2">Squad Size</span>
                    <span className="tabular-nums font-display text-2xl font-bold text-foreground">
                      {guests} guests
                    </span>
                  </div>
                  <Slider
                    min={2}
                    max={40}
                    step={1}
                    value={[guests]}
                    onValueChange={(v) => setGuests(v[0] ?? 12)}
                    aria-label="Squad size"
                  />
                </div>

                {/* Multi-zone selection */}
                <div className="grid gap-3 sm:grid-cols-2">
                  {VENUE_ZONES.map((z) => {
                    const active = selectedZones.includes(z.id);
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => toggleZone(z.id)}
                        aria-pressed={active}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                          active
                            ? 'border-green bg-green-tint text-foreground'
                            : 'border-border bg-background/60 text-muted-foreground hover:border-border-strong hover:text-foreground'
                        }`}
                      >
                        <div>
                          <p className="font-display font-semibold text-foreground">{z.shortName}</p>
                          <p className="tabular-nums mt-0.5 text-xs">
                            {z.duration} · ₪{z.price}
                          </p>
                        </div>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            active ? 'border-green bg-green text-background' : 'border-border-strong'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* @beautifului/Switch */}
                <div className="flex items-center justify-between gap-4 border-t border-border pt-6">
                  <div>
                    <p className="font-medium text-foreground">Burgers, Pizza &amp; Cold Goldstar</p>
                    <p className="tabular-nums text-sm text-muted-foreground">
                      +₪55 / guest served between rounds
                    </p>
                  </div>
                  <Switch
                    checked={includeFood}
                    onChange={setIncludeFood}
                    label="Include food and drinks"
                  />
                </div>
              </div>

              {/* @rare-ui/AnimatedCounter Summary Card */}
              <div className="rounded-2xl border border-border bg-background p-6 sm:p-8 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Estimated Total</span>
                  {pricing.pctOff > 0 && <Badge tone="success">{pricing.pctOff}% bundle off</Badge>}
                </div>

                <div className="mt-3 font-display text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
                  <AnimatedCounter value={pricing.total} prefix="₪" className="tabular-nums" />
                </div>

                <p className="tabular-nums mt-2 text-sm text-muted-foreground">
                  ₪{pricing.perGuest} / guest · ~{Math.floor(pricing.mins / 60)}h{' '}
                  {pricing.mins % 60 > 0 ? `${pricing.mins % 60}m` : ''}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm">
                  <AnimatePresence initial={false}>
                    {pricing.active.map((z) => (
                      <motion.li
                        key={z.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        className="flex items-center justify-between rounded-lg border border-border bg-card px-3.5 py-2.5"
                      >
                        <span className="text-foreground">{z.name}</span>
                        <span className="tabular-nums text-muted-foreground">{z.duration}</span>
                      </motion.li>
                    ))}
                    {includeFood && (
                      <motion.li
                        key="food"
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="flex items-center justify-between rounded-lg border border-green/35 bg-green-tint px-3.5 py-2.5"
                      >
                        <span className="text-green">Food &amp; Cold Drinks</span>
                        <span className="tabular-nums text-ink-2">25 min</span>
                      </motion.li>
                    )}
                  </AnimatePresence>
                </ul>

                <Button
                  size="lg"
                  onClick={() => openBooking(`Hold Itinerary (${guests} guests · ₪${pricing.total})`)}
                  className="mt-7 w-full rounded-full bg-primary font-semibold text-primary-foreground hover:bg-green"
                >
                  Hold This Itinerary
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* 6. GALLERY — Asymmetric TiltCard Grid with shadcn Dialog Lightbox */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.03em] text-foreground">
            Inside the lodge
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
            {GALLERY.map((photo, idx) => {
              const span =
                idx === 0
                  ? 'lg:col-span-7'
                  : idx === 1
                    ? 'lg:col-span-5'
                    : idx === 5
                      ? 'sm:col-span-2 lg:col-span-12'
                      : 'lg:col-span-4';
              return (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className={`group relative cursor-pointer overflow-hidden rounded-2xl border border-border bg-card text-left ${span}`}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    width={2000}
                    height={1116}
                    className={`w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] ${
                      idx === 5 ? 'aspect-[21/8]' : 'aspect-[16/10]'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    <span className="font-display text-base font-semibold text-foreground">{photo.title}</span>
                    <Badge tone="neutral">{photo.tag}</Badge>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 7. FAQ — Pulled directly from @rare-ui/faq */}
        <section id="faq" className="scroll-anchor border-t border-border bg-card/35 py-20 lg:py-28">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-10 font-display text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.03em] text-foreground">
              Good to know
            </h2>
            <Faq items={FAQ_ITEMS} defaultValue="ages" />
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background py-12 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>GO.Land Entertainment Lodge · Golan Heights</p>
          <p>UI blocks: shadcn/ui, Rare UI, Beautiful UI, beUI, affectUI &amp; Transitions.dev</p>
        </div>
      </footer>

      {/* @rare-ui/scroll-progress floating section navigator */}
      <ScrollProgress sections={SCROLL_SECTIONS} />

      {/* Booking Modal — shadcn/ui Dialog + transitions.dev error-state-shake */}
      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent className="border-border bg-card text-foreground sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{bookingLabel}</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Demo reservation form — submit to see the validation and confirmation transitions.
            </DialogDescription>
          </DialogHeader>

          {submitted ? (
            <div className="space-y-4 py-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-green-tint text-green">
                <Check className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-sm text-ink-2">
                Thanks, {guestName.trim()}. We held a preview request for {guests} guests.
              </p>
              <Button
                onClick={() => setBookingOpen(false)}
                className="w-full rounded-full bg-primary text-primary-foreground hover:bg-green"
              >
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmitBooking} className="mt-2 space-y-4" noValidate>
              <div className={`t-input-wrap ${formError ? 'is-error' : ''}`}>
                <label htmlFor="bk-name" className="block text-sm font-medium text-ink-2">
                  Your Name
                </label>
                <input
                  id="bk-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Noa Levi…"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className={`t-input mt-1.5 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground ${
                    isShaking && formError ? 'is-shaking' : ''
                  }`}
                />
              </div>

              <div className={`t-input-wrap ${formError ? 'is-error' : ''}`}>
                <label htmlFor="bk-phone" className="block text-sm font-medium text-ink-2">
                  Phone Number
                </label>
                <input
                  id="bk-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="052-555-0194…"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className={`t-input mt-1.5 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground ${
                    isShaking && formError ? 'is-shaking' : ''
                  }`}
                />
                {formError && <p className="t-error-msg mt-2 text-xs text-red">{formError}</p>}
              </div>

              <Button
                type="submit"
                className="w-full rounded-full bg-primary py-5 font-semibold text-primary-foreground hover:bg-green"
              >
                Send Request
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Gallery Lightbox — shadcn/ui Dialog */}
      <Dialog open={lightboxIdx !== null} onOpenChange={(o) => !o && setLightboxIdx(null)}>
        <DialogContent className="max-w-4xl border-border bg-card p-3 text-foreground">
          {lightboxIdx !== null && (
            <>
              <img
                src={GALLERY[lightboxIdx].src}
                alt={GALLERY[lightboxIdx].alt}
                className="max-h-[75vh] w-full rounded-xl object-contain bg-background"
              />
              <DialogHeader className="px-2 pt-2">
                <DialogTitle className="font-display text-lg">
                  {GALLERY[lightboxIdx].title}
                </DialogTitle>
                <DialogDescription>{GALLERY[lightboxIdx].tag}</DialogDescription>
              </DialogHeader>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
    </SoundProvider>
  );
}

export default App;
