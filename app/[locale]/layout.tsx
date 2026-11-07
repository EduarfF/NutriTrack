import { auth } from "@/auth";
import ScrollToTop from "@/components/Helper/ScrollToTop";
import ResponsiveNav from "@/components/Home/NavBar/ResponsiveNav";
import { routing } from "@/i18n/routing";
import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  
  if (!routing.locales.includes(locale as any)) {
    return {};
  }

  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Common" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Критично для сборки на Vercel (связывает контекст локали для дочерних компонентов)
  setRequestLocale(locale);

  const session = await auth();
  const messages = await getMessages({ locale });

  return (
    <SessionProvider session={session}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <ResponsiveNav />
        {children}
        <Toaster />
        <ScrollToTop />
      </NextIntlClientProvider>
    </SessionProvider>
  );
}