import {
  API_AUTH_PREFIX,
  DEFAULT_LOGIN_REDIRECT,
  FILL_PROFILE_REDIRECT,
  LOGIN_PAGE_REDIRECT,
  authRoutes,
  publicRoutes,
} from "@/routes";
import NextAuth, { Session } from "next-auth";
import createMiddleWare from "next-intl/middleware";
import authConfig from "./auth.config";
import { routing } from "./i18n/routing";
import { isBodyStatsFilled } from "./lib/calories-calculator-util";

const { auth } = NextAuth(authConfig);

const intlMiddleware = createMiddleWare(routing);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const userInfo = req.auth;

  const isApiAuthRoute = nextUrl.pathname.startsWith(API_AUTH_PREFIX);
  if (isApiAuthRoute) {
    return undefined;
  }

  // Сначала пропускаем запрос через intlMiddleware для обработки языков
  const response = intlMiddleware(req);

  // Извлекаем текущий язык из URL (например, /en/... или /uk/...)
  const pathnameLocale = nextUrl.pathname.split("/")[1];
  const locale = routing.locales.includes(pathnameLocale as "en" | "uk")
    ? pathnameLocale
    : routing.defaultLocale;

  // Очищаем путь от локали для проверки маршрутов в routes.ts
  const pathnameWithoutLocale = nextUrl.pathname.replace(new RegExp(`^/(${routing.locales.join("|")})`), "") || "/";

  const isPublicRoute = publicRoutes.some((route) => route.test(pathnameWithoutLocale));
  const isAuthRoute = authRoutes.some((route) => route.test(pathnameWithoutLocale));

  const getLocalizedUrl = (path: string) => {
    return new URL(`/${locale}${path.startsWith('/') ? path : `/${path}`}`, nextUrl);
  };

  if (isAuthRoute) {
    if (isLoggedIn) {
      return Response.redirect(getLocalizedUrl(DEFAULT_LOGIN_REDIRECT));
    }
    return response;
  }

  if (!isLoggedIn && !isPublicRoute) {
    return Response.redirect(getLocalizedUrl(LOGIN_PAGE_REDIRECT));
  }

  if (
    isLoggedIn &&
    !isPublicRoute &&
    !isProfileComplete(userInfo) &&
    !pathnameWithoutLocale.endsWith(FILL_PROFILE_REDIRECT)
  ) {
    return Response.redirect(getLocalizedUrl(FILL_PROFILE_REDIRECT));
  } else if (
    pathnameWithoutLocale.endsWith(FILL_PROFILE_REDIRECT) &&
    isProfileComplete(userInfo)
  ) {
    return Response.redirect(getLocalizedUrl(DEFAULT_LOGIN_REDIRECT));
  }

  return response;
});

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)', '/', '/(uk|en)/:path*'],
};

const isProfileComplete = (session: Session | null) => {
  return !!session?.user && isBodyStatsFilled(session.user);
};