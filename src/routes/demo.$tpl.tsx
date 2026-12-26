import { useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo';
import { PublicInvitationView, type PublicInvitationPayload } from '@/modules/invitations';
import { FARHETNA_TEMPLATES, getTemplatePreset } from '@/modules/invitations/presets';

export const Route = createFileRoute('/demo/$tpl')({
  head: ({ params }) => {
    const preset = getTemplatePreset(params.tpl);
    const title = `نموذج ${preset.nameAr} — دعوة زفاف رقمية فاخرة | فرحتنا`;
    return {
      meta: [
        { title },
        { name: 'description', content: `${preset.descriptionAr} — معاينة حية من منصة فرحتنا.` },
        { property: 'og:title', content: title },
        { property: 'og:description', content: preset.descriptionAr },
        { property: 'og:url', content: `${SITE_URL}/demo/${preset.key}` },
        { property: 'og:image', content: DEFAULT_OG_IMAGE },
      ],
      links: [{ rel: 'canonical', href: `${SITE_URL}/demo/${preset.key}` }],
    };
  },
  component: DemoTemplatePage,
});

function DemoTemplatePage() {
  const { tpl } = Route.useParams();
  const preset = getTemplatePreset(tpl);

  const [invLang, setInvLang] = useState<'ar' | 'en'>('ar');
  const [namesLang, setNamesLang] = useState<'ar' | 'en'>('ar');

  const sampleDate = new Date(Date.now() + 18 * 86400000);
  sampleDate.setHours(19, 0, 0, 0);

  const en = invLang === 'en';
  const demoInvitation: PublicInvitationPayload = {
    slug: `demo-${preset.key}`,
    status: 'published',
    published_at: new Date().toISOString(),
    event: {
      category: preset.key === 'blush-rose' ? 'engagement' : 'wedding',
      title: en
        ? `${preset.sampleEventEn} — ${preset.sampleGroomEn} & ${preset.sampleBrideEn}`
        : `${preset.sampleEventAr} ${preset.sampleGroomAr} و${preset.sampleBrideAr}`,
      starts_at: sampleDate.toISOString(),
      venue_name: en ? 'La Rien Hall' : 'قاعة لارين (La Rien Hall)',
      venue_address: en ? 'Al Hay Al Asher, Nasr City, Cairo' : 'الحي العاشر، مدينة نصر، القاهرة',
      map_url: 'https://maps.google.com/?q=La+Rien+Hall+Nasr+City+Cairo',
    },
    template: {
      key: preset.key,
      name_ar: preset.nameAr,
      theme: preset.theme,
    },
    content: {
      lang: invLang,
      namesLang,
      subtitle: en ? 'SAVE THE DATE' : 'احفظوا التاريخ',
      groomName: preset.sampleGroomAr,
      brideName: preset.sampleBrideAr,
      groomNameEn: preset.sampleGroomEn,
      brideNameEn: preset.sampleBrideEn,
      groomParents: en ? 'Eng. Mohamed Ibrahim\n& Family' : 'م. محمد إبراهيم\nوحرمه',
      brideParents: en ? 'Eng. Mohamed Khalaf\n& Family' : 'م. محمد خلف\nوحرمه',
      message: en
        ? 'Together with their families, joyfully invite you to celebrate their wedding day.'
        : 'يسعدنا ويشرفنا دعوتكم لحضور حفل زفاف نجليهما\nوسط الأهل والأحباب، وبحضوركم تكتمل فرحتنا',
      dressCode: en ? 'Formal Wedding Attire' : 'برجاء الالتزام بأناقة الحضور',
      soundEffect: 'zaghroota',
      closingText: en ? 'Your presence is the secret of our joy ♥' : 'وجودكم .. سر سعادتنا ♥',
      envelopeEnabled: true,
    },
    guest: {
      full_name: en ? 'Mr. Mahmoud Abdullah' : 'أ. محمود عبدالله',
      greeting: en ? 'Specially Invited' : 'دعوة خاصة لحضرة',
      guest_group: en ? 'Friends' : 'الأصدقاء',
      rsvp_status: 'pending',
    },
  };

  return (
    <div>
      {/* Sticky template + language switcher bar */}
      <div
        dir="rtl"
        className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-2 border-b border-brand-800/15 bg-ivory-50/95 px-3 py-2.5 backdrop-blur-md"
      >
        <div className="flex items-center gap-1.5 overflow-x-auto">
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

        {/* Live AR / EN toggles for Invitation & Couple Names */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setInvLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
            className="rounded-full border border-brand-800/25 bg-white px-3 py-1 text-[11px] font-extrabold text-brand-900"
          >
            لغة الدعوة: {invLang === 'ar' ? 'عربي' : 'English'}
          </button>
          <button
            type="button"
            onClick={() => setNamesLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
            className="rounded-full border border-brand-800/25 bg-brand-800 px-3 py-1 text-[11px] font-extrabold text-ivory-50"
          >
            الأسماء: {namesLang === 'ar' ? 'عربي' : 'English'}
          </button>
        </div>
      </div>

      <PublicInvitationView
        key={`${preset.key}-${invLang}-${namesLang}`}
        invitation={demoInvitation}
        demoMode
      />
    </div>
  );
}
