import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Instrument_Serif, Noto_Serif_SC } from 'next/font/google';
import Header from '@/app/ui/Header';
import Footer from '@/app/ui/Footer';
import '@/app/globals.css';
import { getDictionary, hasLocale, type Locale } from '@/app/dictionaries/dictionaries';
import { LANGUAGES } from '@/app/ui/navigation';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

// Display serif for Latin headings.
const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
});

// Display serif for Chinese headings (Japanese and Korean pages use the
// system's own serif, see globals.css). next/font self-hosts every unicode-range
// slice, and browsers only fetch the slices for characters on the page.
// One static weight keeps those slices small (the variable font is ~2x larger);
// Chinese headings use 600 (see the `heading` utility in globals.css).
// Not preloaded: the slices needed depend on the page text.
const notoSerifSC = Noto_Serif_SC({
  variable: '--font-noto-serif-sc',
  weight: '600',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

export const viewport: Viewport = {
  themeColor: '#081426',
};

export async function generateStaticParams() {
  return LANGUAGES.map(language => ({ lang: language.code }));
}

/** BCP 47 tags for <html lang>; Chinese pages are Simplified Chinese. */
const HTML_LANG: Record<Locale, string> = { zh: 'zh-CN', en: 'en', ja: 'ja', ko: 'ko' };

export async function generateMetadata(props: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await props.params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);

  return {
    title: dict.metadata.title,
    description: dict.metadata.description,
  };
}

export default async function RootLayout(props: LayoutProps<'/[lang]'>) {
  const params = await props.params;
  // Paths with a dot skip proxy.ts, so `lang` can be anything (/foo.php/about).
  // Fall back to a real language so the page gets to return its own 404.
  const lang: Locale = hasLocale(params.lang) ? params.lang : 'zh';
  const dict = await getDictionary(lang);
  return (
    <html
      lang={HTML_LANG[lang]}
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} ${notoSerifSC.variable} scroll-smooth`}
      data-scroll-behavior="smooth"
    >
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Header dict={dict} lang={lang} />

        <div className="flex-1">{props.children}</div>

        <Footer dict={dict} lang={lang} />
      </body>
    </html>
  );
}
