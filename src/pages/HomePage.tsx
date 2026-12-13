import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Clock,
  Coffee,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'
import { HalalBadge } from '../components/HalalBadge'
import { InstagramIcon } from '../components/InstagramIcon'

const INSTAGRAM_URL = 'https://www.instagram.com/qisir_amsterdam/'

const HIGHLIGHTS = [
  {
    id: 'salades-dips',
    title: 'Salades & Dips',
    categoryParam: 'Salades & Dips',
    subtitle: 'Signature kisir, kruidensalades & mezze',
    description:
      'Elke ochtend vers gesneden met knapperige groenten, verse munt, granaatappel en romige huisgemaakte dips.',
    image: '/images/salades-dips.jpg',
    imageAlt: 'Verse QISIR bulgursalade, kruidige tabbouleh en romige cacik dip in keramieken schalen',
  },
  {
    id: 'hartig-broodjes',
    title: 'Hartig & Broodjes',
    categoryParam: 'Hartig & Broodjes',
    subtitle: 'Knapperige börek & rijkbelegde broodjes',
    description:
      'Goudbruin gebakken filodeeg-rolletjes, hartige hapjes en ambachtelijke broodjes vol verse groenten en kruiden.',
    image: '/images/hartig-broodjes.jpg',
    imageAlt: 'Knapperige huisgemaakte börek met sesam en broodjes met gegrilde aubergine en feta',
  },
  {
    id: 'zoet-gebak',
    title: 'Zoet & Gebak',
    categoryParam: 'Zoet & Gebak',
    subtitle: 'Huisgemaakt gebak & pistache-lekkernijen',
    description:
      'Van krokante pistache baklava tot smeuïge sinaasappel-amandelcake — perfect voor bij een kop muntthee of koffie.',
    image: '/images/zoet-gebak.jpg',
    imageAlt: 'Huisgemaakte pistache baklava en sinaasappel-amandelcake op keramieken borden',
  },
  {
    id: 'verwenbox',
    title: 'De Verwenbox',
    categoryParam: 'Boxen & Catering',
    subtitle: 'Onze bekende catering- & borrelbox',
    description:
      'Rijkgevuld met een selectie van onze favoriete salades, dips, hartige hapjes en zoetigheden. Ideaal om te delen.',
    image: '/images/verwenbox.jpg',
    imageAlt: 'De bekende QISIR Verwenbox rijkgevuld met kisir, dips, börek, wijnbladeren, vijgen en baklava',
  },
] as const

export function HomePage() {
  useEffect(() => {
    document.title = 'QISIR Amsterdam — Verse Salades, Broodjes & Catering | 100% Halal'
  }, [])

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24 lg:pt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3">
                <span
                  className="bg-qisir-gradient inline-block h-[2px] w-9 rounded-full"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold tracking-[0.2em] text-[#259B8A] uppercase">
                  Amsterdam · Café &amp; Cateringkeuken
                </span>
              </div>

              <h1 className="mt-5 font-display text-4xl leading-[1.12] font-light tracking-[-0.015em] text-[#1A2622] sm:text-5xl lg:text-[3.35rem]">
                Delicious fresh salads,{' '}
                <span className="font-normal text-[#1A2622]">
                  met liefde bereid.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#51635C] sm:text-lg">
                Welkom bij <strong className="font-semibold text-[#1A2622]">QISIR Amsterdam</strong>.
                In onze kleinschalige keuken bereiden we dagelijks verse salades,
                huisgemaakte hartige hapjes, rijkbelegde broodjes, zoet gebak en onze
                geliefde <em>Verwenbox</em> — alles 100% halal en boordevol verse kruiden.
              </p>

              {/* Announcement Card: New location + Online pre-order coming soon */}
              <div className="mt-7 rounded-2xl border border-[#259B8A]/20 bg-white/90 p-5 shadow-xs">
                <div className="flex items-start gap-3.5">
                  <span className="bg-qisir-gradient-soft mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#259B8A]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="space-y-1.5 text-sm leading-relaxed text-[#51635C]">
                    <p className="font-semibold text-[#1A2622]">
                      Binnenkort welkom in onze nieuwe vestiging in Amsterdam
                    </p>
                    <p>
                      Straks schuif je gezellig bij ons aan om rustig te zitten voor lunch,
                      koffie en gebak. Ook gaat{' '}
                      <span className="font-medium text-[#1A2622]">
                        online vooruit bestellen
                      </span>{' '}
                      binnenkort live — tot die tijd bekijk je hier alvast onze menukaart
                      en volg je de laatste updates via Instagram.
                    </p>
                  </div>
                </div>
              </div>

              {/* Primary & Secondary Actions */}
              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  to="/menu"
                  id="hero-cta-menu"
                  className="btn-qisir-primary inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full px-7 py-3 text-base font-semibold"
                >
                  <span>Bekijk de menukaart</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="hero-cta-instagram"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-[#D8D3C5] bg-white px-6 py-3 text-base font-semibold text-[#1A2622] transition-all hover:border-[#259B8A] hover:text-[#259B8A]"
                >
                  <InstagramIcon className="h-4 w-4 text-[#259B8A]" />
                  <span>Volg @qisir_amsterdam</span>
                </a>
              </div>
            </div>

            {/* Sunlit Hero Photography Column */}
            <div className="relative lg:col-span-6">
              <div
                className="bg-qisir-gradient pointer-events-none absolute -inset-2.5 rounded-[34px] opacity-15 blur-xl"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-[28px] border border-[#E6E2D6] bg-white p-2.5 shadow-xl shadow-[#1A2622]/8">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[20px]">
                  <img
                    src="/images/hero-spread.jpg"
                    alt="Verse QISIR bulgursalade met granaatappel, verse munt, hummus en muhammara dip"
                    className="h-full w-full object-cover"
                    fetchPriority="high"
                  />
                </div>

                {/* Anchored 100% Halal & Dagvers Seal */}
                <div className="mt-3 sm:absolute sm:bottom-6 sm:left-6 sm:mt-0">
                  <HalalBadge variant="overlay" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights / Sfeerblok */}
      <section
        id="aanbod"
        aria-labelledby="aanbod-titel"
        className="border-y border-[#E6E2D6]/80 bg-white py-16 sm:py-22"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#259B8A] uppercase">
                Proef de sfeer
              </p>
              <h2
                id="aanbod-titel"
                className="mt-2 font-display text-3xl font-normal tracking-tight text-[#1A2622] sm:text-4xl"
              >
                Vers uit de QISIR-keuken
              </h2>
              <p className="mt-2.5 max-w-2xl text-base text-[#51635C]">
                Van kleurrijke salades voor een lichte lunch tot een complete Verwenbox
                om samen aan tafel van te genieten.
              </p>
            </div>

            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#259B8A] transition-colors hover:text-[#1C7C6E]"
            >
              <span>Volledige menukaart</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {HIGHLIGHTS.map((item) => (
              <Link
                key={item.id}
                to={`/menu?categorie=${encodeURIComponent(item.categoryParam)}`}
                id={`highlight-card-${item.id}`}
                className="qisir-card qisir-card-hover group flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#F4F2E8]">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  {item.id === 'verwenbox' && (
                    <span className="bg-qisir-gradient absolute top-4 left-4 rounded-full px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
                      Favoriet voor catering
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#259B8A] uppercase">
                      {item.subtitle}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-normal text-[#1A2622]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#51635C]">
                      {item.description}
                    </p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#259B8A] transition-transform group-hover:translate-x-0.5">
                    <span>Bekijk op de menukaart</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* What's Coming Soon Strip */}
      <section aria-labelledby="binnenkort-titel" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] border border-[#E6E2D6] bg-white p-7 shadow-xs sm:p-10 lg:p-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#259B8A] uppercase">
                Over QISIR Amsterdam
              </p>
              <h2
                id="binnenkort-titel"
                className="mt-2 font-display text-3xl font-normal text-[#1A2622] sm:text-4xl"
              >
                Kleinschalig, ambachtelijk &amp; straks nóg dichterbij
              </h2>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl bg-[#FAF9F5] p-6">
                <div className="bg-qisir-gradient flex h-11 w-11 items-center justify-center rounded-xl text-white">
                  <Coffee className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-medium text-[#1A2622]">
                  Rustig zitten in onze nieuwe zaak
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#51635C]">
                  Binnenkort openen we de deuren van onze nieuwe vestiging in Amsterdam,
                  waar je ontspannen kunt genieten van verse salades, broodjes en gebak.
                </p>
              </div>

              <div className="rounded-2xl bg-[#FAF9F5] p-6">
                <div className="bg-qisir-gradient flex h-11 w-11 items-center justify-center rounded-xl text-white">
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-medium text-[#1A2622]">
                  Online vooruit bestellen
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#51635C]">
                  We werken achter de schermen aan een eenvoudige bestelservice zodat je
                  straks direct online kunt vooruitbestellen zonder te wachten.
                </p>
              </div>

              <div className="rounded-2xl bg-[#FAF9F5] p-6">
                <div className="bg-qisir-gradient flex h-11 w-11 items-center justify-center rounded-xl text-white">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-medium text-[#1A2622]">
                  Catering &amp; Verwenboxen
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#51635C]">
                  Organiseer je een lunch op kantoor, babyshower of etentje thuis? Onze
                  100% halal boxen worden vers op maat voor je samengesteld.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Praktische Informatie */}
      <section
        id="praktische-info"
        aria-labelledby="info-titel"
        className="pb-6 sm:pb-12"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#259B8A] uppercase">
              Praktische info
            </p>
            <h2
              id="info-titel"
              className="mt-2 font-display text-3xl font-normal text-[#1A2622] sm:text-4xl"
            >
              Openingstijden, locatie &amp; contact
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {/* Openingstijden */}
            <div className="qisir-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="bg-qisir-gradient-soft flex h-10 w-10 items-center justify-center rounded-xl text-[#259B8A]">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-medium text-[#1A2622]">
                  Openingstijden
                </h3>
              </div>

              <dl className="mt-5 space-y-2.5 text-sm">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#F2EFE6] pb-2">
                  <dt className="text-[#51635C]">Woensdag – Zaterdag</dt>
                  <dd className="tabular-price shrink-0 text-right font-semibold text-[#1A2622]">
                    10:00 – 18:00
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-[#F2EFE6] pb-2">
                  <dt className="text-[#51635C]">Zondag</dt>
                  <dd className="tabular-price shrink-0 text-right font-semibold text-[#1A2622]">
                    11:00 – 17:00
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#51635C]">Maandag &amp; Dinsdag</dt>
                  <dd className="shrink-0 text-right font-medium text-[#51635C]">
                    Op aanvraag
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-xs leading-relaxed text-[#51635C]">
                * Richtlijntijden voor onze nieuwe vestiging. Definitieve openingstijden
                delen we binnenkort via Instagram.
              </p>
            </div>

            {/* Adres in Amsterdam */}
            <div className="qisir-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="bg-qisir-gradient-soft flex h-10 w-10 items-center justify-center rounded-xl text-[#259B8A]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-medium text-[#1A2622]">
                  Locatie in Amsterdam
                </h3>
              </div>

              <address className="mt-5 space-y-1.5 text-sm not-italic text-[#51635C]">
                <p className="font-semibold text-[#1A2622]">QISIR Amsterdam</p>
                <p>Nieuwe vestiging — Amsterdam</p>
                <p>Straatnaam &amp; huisnummer volgen binnenkort</p>
                <p>1000 AA Amsterdam</p>
              </address>

              <p className="mt-4 rounded-xl bg-[#FAF9F5] p-3 text-xs leading-relaxed text-[#51635C]">
                We leggen momenteel de laatste hand aan onze nieuwe plek. Volg{' '}
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#259B8A] underline underline-offset-2"
                >
                  @qisir_amsterdam
                </a>{' '}
                voor de exacte openingsdatum.
              </p>
            </div>

            {/* Contactmogelijkheden */}
            <div className="qisir-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="bg-qisir-gradient-soft flex h-10 w-10 items-center justify-center rounded-xl text-[#259B8A]">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-medium text-[#1A2622]">
                  Contact &amp; Catering
                </h3>
              </div>

              <ul className="mt-5 space-y-3 text-sm text-[#51635C]">
                <li>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 font-medium text-[#1A2622] transition-colors hover:text-[#259B8A]"
                  >
                    <InstagramIcon className="h-4 w-4 text-[#259B8A]" />
                    <span>@qisir_amsterdam (DM voor vragen)</span>
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:hallo@qisiramsterdam.nl"
                    className="flex items-center gap-2.5 transition-colors hover:text-[#259B8A]"
                  >
                    <Mail className="h-4 w-4 text-[#259B8A]" aria-hidden="true" />
                    <span>hallo@qisiramsterdam.nl</span>
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#259B8A]" aria-hidden="true" />
                  <span>020 – 000 0000 (binnenkort bereikbaar)</span>
                </li>
              </ul>

              <div className="mt-5 pt-4 border-t border-[#F2EFE6]">
                <Link
                  to="/menu?categorie=Boxen%20%26%20Catering"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#259B8A] hover:text-[#1C7C6E]"
                >
                  <span>Bekijk onze Verwenboxen &amp; catering</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
