import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, EmptyState } from '@/components/ui';
import { getPublicInvitationBySlug, PublicInvitationView } from '@/modules/invitations';

export const Route = createFileRoute('/i/$slug')({
  loader: async ({ params }) => {
    return getPublicInvitationBySlug(params.slug);
  },
  head: ({ loaderData }) => {
    const inv = loaderData?.data;
    if (!inv) {
      return {
        meta: [{ title: 'الدعوة غير متاحة | فرحتنا' }],
      };
    }

    const title = `${inv.event.title} | فرحتنا`;
    const description =
      inv.content.message ||
      (inv.event.venue_name
        ? `يسعدنا دعوتكم لحضور ${inv.event.title} في ${inv.event.venue_name}`
        : `يسعدنا دعوتكم لحضور ${inv.event.title}`);

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
      ],
    };
  },
  component: PublicInvitationRoute,
});

function PublicInvitationRoute() {
  const { data, configured, error } = Route.useLoaderData();

  if (!configured) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <EmptyState
          title="الخدمة غير متصلة بقاعدة البيانات بعد"
          description="لعرض الدعوات العامة المنشورة، يرجى إعداد متغيرات Supabase في ملف .env وتطبيق ترحيلات المرحلة الأولى."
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

  return <PublicInvitationView invitation={data} />;
}
