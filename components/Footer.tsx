import Link from "next/link";
import { ExternalLink, GraduationCap } from "lucide-react";

interface AffiliatedSite {
  name: string;
  href: string;
}

interface NavigationLink {
  label: string;
  href: string;
}

const AFFILIATED_SITES: AffiliatedSite[] = [
  {
    name: "SIPOLAH",
    href: "https://sipolah.sekolahalam.co",
  },
  {
    name: "SITANI",
    href: "https://sitani.sekolahalam.co/",
  },
];

const NAVIGATION_LINKS: NavigationLink[] = [
  {
    label: "Beranda",
    href: "/home",
  },
  {
    label: "Kelas",
    href: "/classes",
  },
  {
    label: "Workshop",
    href: "/workshops",
  },
  {
    label: "Tentang Kami",
    href: "/about",
  },
];

export function Footer() {
  return (
    <footer className="relative w-full shrink-0 overflow-hidden border-t border-border/70 bg-muted/25 text-foreground">
      {/* Lapisan Konten Editorial Asimetris (Proporsional & Ringkas) */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 pt-8 pb-10 sm:px-6 sm:pt-10 sm:pb-12 lg:px-8">
        <div className="grid grid-cols-1 gap-y-6 md:grid-cols-12 md:gap-x-8 md:gap-y-8">
          {/* Area Kiri Atas: Branding Sekolah Alam & Copyright */}
          <div className="space-y-2.5 text-left md:col-span-7 md:col-start-1 md:row-start-1">
            <Link
              href="/home"
              className="inline-flex items-center gap-2 rounded-l-md rounded-r-full bg-primary px-4 py-1.5 text-primary-foreground shadow-xs transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="text-xs font-bold tracking-wider uppercase sm:text-sm">
                Sekolah Alam
              </span>
            </Link>

            <p className="text-xs text-muted-foreground">
              &copy; 2026 Sekolah Alam. Seluruh hak cipta dilindungi.
            </p>
          </div>

          {/* Area Kanan Atas: Website Afiliasi (Sejajar Horizontal) */}
          <nav
            aria-label="Website terafiliasi Sekolah Alam"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 md:col-span-5 md:col-start-8 md:row-start-1 md:justify-end md:self-start md:pt-1"
          >
            {AFFILIATED_SITES.map((site) => (
              <a
                key={site.name}
                href={site.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${site.name} (buka di tab baru)`}
                className="group relative inline-flex items-center gap-1.5 rounded-sm py-0.5 text-sm font-semibold tracking-wide text-foreground transition-colors duration-200 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{site.name}</span>
                <ExternalLink
                  className="h-3.5 w-3.5 text-muted-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-primary transition-transform duration-200 group-hover:scale-x-100"
                />
              </a>
            ))}
          </nav>

          {/* Area Kiri Bawah (Tepat di Bawah Identitas Sekolah Alam): Navigasi Jelajahi */}
          <div className="md:col-span-6 md:col-start-1 md:row-start-2">
            <div
              aria-hidden="true"
              className="mb-3 h-[2px] w-12 rounded-full bg-foreground/80 dark:bg-primary"
            />
            <nav aria-label="Jelajahi LMS Sekolah Alam" className="space-y-2">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Jelajahi
              </h2>
              <ul className="flex flex-col items-start gap-1.5">
                {NAVIGATION_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-block rounded-sm text-xs font-semibold tracking-wide text-foreground/90 transition-all duration-200 hover:translate-x-1 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>

      {/* Aksen Editorial Minimalis (Matahari & Tunas Daun) pada Area Kosong Kanan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden md:block"
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className="absolute right-[12%] top-[36%] h-9 w-9 text-primary/35"
        >
          <circle cx="32" cy="32" r="10" stroke="currentColor" strokeWidth="2" />
          <path
            d="M32 8V15M32 49V56M8 32H15M49 32H56M15.5 15.5L20.5 20.5M43.5 43.5L48.5 48.5M48.5 15.5L43.5 20.5M20.5 43.5L15.5 48.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        <svg
          viewBox="0 0 64 96"
          fill="none"
          className="absolute bottom-[12%] left-[46%] h-14 w-10 text-primary/55"
        >
          <path
            d="M32 90V20"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M32 24C24 16 26 7 32 5C38 7 40 16 32 24Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M32 45C19 43 11 33 13 25C22 26 30 34 32 45Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M32 52C45 50 53 40 51 32C42 33 34 41 32 52Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M32 69C19 67 11 58 13 50C22 51 30 59 32 69Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M32 75C45 73 53 64 51 56C42 57 34 65 32 75Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      </div>

      {/* Garis Miring Editorial Ringkas di Bagian Bawah */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 leading-none"
      >
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="block h-7 w-full text-primary/20 dark:text-primary/25 sm:h-12"
        >
          <polygon points="0,80 1440,12 1440,80" fill="currentColor" />
          <line
            x1="0"
            y1="80"
            x2="1440"
            y2="12"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
        </svg>
      </div>
    </footer>
  );
}

export default Footer;
