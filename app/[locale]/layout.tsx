import { auth } from "@/auth";
import ScrollToTop from "@/components/Helper/ScrollToTop";
import ResponsiveNav from "@/components/Home/NavBar/ResponsiveNav";
import { routing } from "@/i18n/routing";
import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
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

  // Явно передаем locale в getTranslations — это устраняет ошибку резолвинга конфига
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

  // Проверяем валидность локали
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  const session = await auth();
  
  // Явно передаем locale в getMessages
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