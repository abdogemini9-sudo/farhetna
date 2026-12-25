import { useEffect } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, EmptyState } from '@/components/ui';
import { logPublicView } from '@/modules/analytics';
import { getPublicInvitationBySlug, PublicInvitationView } from '@/modules/invitations';

export const Route = createFileRoute('/i/$slug')({
  validateSearch: (search: Record<string, unknown>): { g?: string } =>
    typeof search.g === 'string' && search.g.length > 0 ? { g: search.g } : {},
  loaderDeps: ({ search }) => ({ g: search.g }),
  loader: async ({ params, deps }) => {
    return getPublicInvitationBySlug(params.slug, deps.g);
  },
  head: ({ loaderData }) => {
    const inv = loaderData?.data;
    if (!inv) {
      return {
        meta: [{ title: 'الدعوة غير متاحة | فرحتنا' }],
      };
    }

    const coupleLabel =
      inv.content.groomName && inv.content.brideName
        ? `${inv.content.groomName} & ${inv.content.brideName}`
        : inv.event.title;
    const title = inv.guest
      ? `🎊 ${inv.guest.full_name} — دعوة ${coupleLabel} | فرحتنا`
      : `🎊 ${coupleLabel} — اضغط لفتح الدعوة وسماع الفرحة 🔊 | فرحتنا`;
    const description =
      inv.content.message ||
      (inv.event.venue_name
        ? `يسعدنا دعوتكم لحضور ${inv.event.title} في ${inv.event.venue_name} — اضغط على الكارت لفتح الدعوة.`
        : `يسعدنا دعوتكم لحضور ${inv.event.title} — اضغط على الكارت لفتح الدعوة.`);
    const ogImage =
      inv.content.photoUrl ||
      'https://farhetna.dataanalysistopfoods.workers.dev/royal-card/showcase-hero-card.webp';

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'فرحتنا | FARHETNA' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:image', content: ogImage },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: ogImage },
      ],
    };
  },
  component: PublicInvitationRoute,
});

function PublicInvitationRoute() {
  const { slug } = Route.useParams();
  const { g } = Route.useSearch();
  const { data, configured, error } = Route.useLoaderData();

  useEffect(() => {
    if (configured && data) {
      void logPublicView(slug);
    }
  }, [configured, data, slug]);

  if (!configured) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <EmptyState
          title="الخدمة غير متصلة بقاعدة البيانات بعد"
          description="لعرض الدعوات العامة المنشورة، يرجى إعداد متغيرات Supabase في ملف .env وتطبيق الترحيلات."
          action={
            <Link to="/">
              <Button>العودة إلى الرئيسية</Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <EmptyState
          title="الدعوة غير متاحة"
          description="تأكد من صحة رابط الدعوة أو أن صاحب المناسبة قام بنشرها."
          action={
            <Link to="/">
              <Button>العودة إلى الرئيسية</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return <PublicInvitationView invitation={data} guestCode={g} />;
}
