/**
 * Licznik pobrań prezentacji -> arkusz Google.
 *
 * Strona przy kliknięciu "Pobierz prezentację" wysyła tu krótką informację
 * (który plik, z której strony). Funkcja dokłada kraj, region i miasto, które
 * Vercel sam ustala z adresu IP w chwili zapytania (nagłówki x-vercel-ip-*),
 * i przekazuje jeden wiersz do arkusza Google (skrypt: scripts/deck-sheet.gs).
 *
 * ADRES IP NIGDZIE NIE JEST ZAPISYWANY ANI PRZEKAZYWANY - do arkusza trafiają
 * tylko: data, kraj, region, miasto, język pliku i strona. Bez cookies.
 *
 * Konfiguracja (Vercel -> Settings -> Environment Variables):
 *   DECK_SHEET_URL    - adres aplikacji internetowej z Apps Script (…/exec)
 *   DECK_SHEET_SECRET - dowolne hasło, to samo co SECRET w skrypcie arkusza
 * Dopóki ich nie ma, funkcja nic nie robi (pobieranie działa normalnie).
 */

// Tylko te pliki liczymy - reszta to śmieci albo próby nadużycia.
const FILES = {
  '/files/STOLMAR-prezentacja.pdf': 'PL',
  '/files/STOLMAR-capabilities.pdf': 'EN',
};

const ALLOWED_HOSTS = ['stolmar.co', 'www.stolmar.co', 'localhost'];

function allowedOrigin(request) {
  const origin = request.headers.get('origin') || request.headers.get('referer') || '';
  try {
    const host = new URL(origin).hostname;
    return ALLOWED_HOSTS.includes(host) || host.endsWith('.vercel.app');
  } catch {
    return false;
  }
}

function decode(value) {
  if (!value) return '';
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function countryName(code) {
  if (!code) return '';
  try {
    return new Intl.DisplayNames(['pl'], { type: 'region' }).of(code) || code;
  } catch {
    return code;
  }
}

export async function POST(request) {
  const url = process.env.DECK_SHEET_URL;
  const secret = process.env.DECK_SHEET_SECRET;
  if (!url || !secret) return new Response(null, { status: 204 });
  if (!allowedOrigin(request)) return new Response(null, { status: 403 });

  let body;
  try {
    body = JSON.parse((await request.text()).slice(0, 2000));
  } catch {
    return new Response(null, { status: 400 });
  }

  const lang = FILES[body?.file];
  if (!lang) return new Response(null, { status: 400 });

  const code = request.headers.get('x-vercel-ip-country') || '';
  const row = {
    secret,
    date: new Date().toISOString(),
    countryCode: code,
    country: countryName(code),
    region: decode(request.headers.get('x-vercel-ip-country-region')),
    city: decode(request.headers.get('x-vercel-ip-city')),
    lang,
    page: typeof body.page === 'string' ? body.page.slice(0, 100) : '',
  };

  try {
    // Apps Script po zapisie odpowiada przekierowaniem 302 - to znaczy "zapisane".
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(row),
      redirect: 'manual',
    });
  } catch {
    // Arkusz chwilowo niedostępny - pobranie i tak już się odbyło, nie zgłaszamy błędu.
  }
  return new Response(null, { status: 204 });
}
