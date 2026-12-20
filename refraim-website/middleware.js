// Lösenordsskydd för hela webbplatsen (HTTP Basic Auth).
// Körs av Vercel före varje begäran. Lösenordet ligger i miljövariabeln
// SITE_PASSWORD i Vercel-projektet, aldrig i koden. Användarnamnet är valfritt
// (SITE_USER); saknas det godtas vilket användarnamn som helst.
// Saknas SITE_PASSWORD stängs sajten helt, så att den aldrig blir öppen av misstag.
// Ta bort den här filen (och package.json) för att göra sajten publik igen.

import { next } from '@vercel/functions';

export const config = {
  matcher: '/:path*',
};

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function unauthorized() {
  return new Response('Lösenord krävs.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Refraim", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

export default function middleware(request) {
  const password = process.env.SITE_PASSWORD;
  const user = process.env.SITE_USER;

  if (!password) {
    return new Response('Webbplatsen är inte publik.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  const header = request.headers.get('authorization') || '';
  if (!header.startsWith('Basic ')) return unauthorized();

  let decoded = '';
  try {
    decoded = atob(header.slice(6));
  } catch {
    return unauthorized();
  }
  const sep = decoded.indexOf(':');
  if (sep < 0) return unauthorized();
  const givenUser = decoded.slice(0, sep);
  const givenPass = decoded.slice(sep + 1);

  if (user && !safeEqual(givenUser, user)) return unauthorized();
  if (!safeEqual(givenPass, password)) return unauthorized();

  return next({
    headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  });
}
