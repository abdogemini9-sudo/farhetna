import { Link, createFileRoute } from '@tanstack/react-router';
import { PublicInvitationView, type PublicInvitationPayload } from '@/modules/invitations';
import { FARHETNA_TEMPLATES, getTemplatePreset } from '@/modules/invitations/presets';

export const Route = createFileRoute('/demo/$tpl')({
  component: DemoTemplatePage,
});

function DemoTemplatePage() {
  const { tpl } = Route.useParams();
  const preset = getTemplatePreset(tpl);

  const sampleDate = new Date(Date.now() + 18 * 86400000);
  sampleDate.setHours(19, 0, 0, 0);

  const demoInvitation: PublicInvitationPayload = {
    slug: `demo-${preset.key}`,
    status: 'published',
    published_at: new Date().toISOString(),
    event: {
      category: preset.key === 'blush-rose' ? 'engagement' : 'wedding',
      title: `${preset.sampleEventAr} ${preset.sampleGroom} و${preset.sampleBride}`,
      starts_at: sampleDate.toISOString(),
      venue_name: 'قاعة لارين (La Rien Hall)',
      venue_address: 'الحي العاشر، مدينة نصر، القاهرة',
      map_url: 'https://maps.google.com/?q=La+Rien+Hall+Nasr+City+Cairo',
    },
    template: {
      key: preset.key,
      name_ar: preset.nameAr,
      theme: preset.theme,
    },
    content: {
      subtitle: 'احفظوا التاريخ',
      groomName: preset.sampleGroom,
      brideName: preset.sampleBride,
      groomParents: 'م. محمد إبراهيم\nوحرمه',
      brideParents: 'م. محمد خلف\nوحرمه',
      message:
        'يسعدنا ويشرفنا دعوتكم لحضور حفل زفاف نجليهما\nوسط الأهل والأحباب، وبحضوركم تكتمل فرحتنا',
      closingText: 'حضوركم هو أجمل هدية لنا.. بارك الله لنا ولكم!',
      envelopeEnabled: true,
    },
    guest: {
      full_name: 'أ. محمود عبدالله',
      greeting: 'دعوة خاصة لحضرة',
      guest_group: 'الأصدقاء',
      rsvp_status: 'pending',
    },
  };

  return (
    <div>
      {/* Sticky template switcher bar for live preview */}
      <div
        dir="rtl"
        className="sticky top-0 z-40 flex items-center gap-2 overflow-x-auto border-b border-brand-800/15 bg-ivory-50/95 px-4 py-2.5 backdrop-blur-md"
      >
        <Link
          to="/"
          className="shrink-0 rounded-full bg-brand-800/10 px-3 py-1 text-xs font-extrabold text-brand-900 no-underline"
        >
          ← الرئيسية
        </Link>
        {FARHETNA_TEMPLATES.map((item) => {
          const active = item.key === preset.key;
          return (
            <Link
              key={item.key}
              to="/demo/$tpl"
              params={{ tpl: item.key }}
              className="shrink-0 rounded-full border px-3 py-1 text-xs font-bold no-underline transition-colors"
              style={
                active
                  ? {
                      backgroundColor: item.theme.accent,
                      borderColor: item.theme.accent,
                      color: '#FFF7EB',
                    }
                  : {
                      backgroundColor: '#ffffff',
                      borderColor: 'rgba(81,20,25,0.2)',
                      color: '#3d1518',
                    }
              }
            >
              {item.nameAr}
            </Link>
          );
        })}
      </div>

      <PublicInvitationView invitation={demoInvitation} />
    </div>
  );
}
