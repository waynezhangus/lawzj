import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { match } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

const locales = ['zh', 'en', 'ja', 'ko'];
const defaultLocale = 'zh';

/** False for "*" and for malformed tags, which make `match` throw. */
function isLanguageTag(tag: string) {
  try {
    return Boolean(new Intl.Locale(tag));
  } catch {
    return false;
  }
}

function getLocale(request: NextRequest) {
  const acceptLanguage = request.headers.get('accept-language');
  const headers = { 'accept-language': acceptLanguage || '' };

  const languages = new Negotiator({ headers }).languages().filter(isLanguageTag);
  return match(languages, locales, defaultLocale);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const pathnameHasLocale = locales.some(
    locale => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) return;

  const locale = getLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|robots.txt|.*\\..*).*)'],
};
