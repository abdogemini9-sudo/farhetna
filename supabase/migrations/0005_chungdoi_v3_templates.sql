-- =============================================================================
-- FARHETNA — 0005: ChungDoi-Inspired Luxury Templates (incl. Minimalism V3 - Dark Red)
-- =============================================================================

insert into public.templates (key, name_ar, name_en, description_ar, theme, active, sort_order)
values
  (
    'minimalism-v3-dark-red',
    'المخمل العنابي V3 (Minimalism V3)',
    'Minimalism V3 - Dark Red',
    'كارت فاخر على مخمل عنابي داكن: صفحات بارشمنت كريمية مقوّسة، ظرف نبيتي بختم شمع ذهبي بقلبين، وورود عنابية وعاجية.',
    '{"bg":"#460D13","surface":"#FFF7EB","fg":"#3d1518","accent":"#511419","gold":"#C89F5C","headingFont":"Amiri, serif","layoutStyle":"arched-velvet"}'::jsonb,
    true,
    0
  ),
  (
    'minimalism-dark-blue',
    'الكحلي الملكي (Minimalism Blue)',
    'Minimalism - Dark Blue',
    'ورق عاجي ناعم مع ظرف كحلي ملكي وختم شمع ذهبي ولمسات زهور زرقاء هادئة.',
    '{"bg":"#F7F9FC","surface":"#FFFFFF","fg":"#17253B","accent":"#13294B","gold":"#C89F5C","headingFont":"Amiri, serif","layoutStyle":"solid-cards"}'::jsonb,
    true,
    2
  ),
  (
    'jasmine-white',
    'الياسمين الأبيض (Jasmine White)',
    'Jasmine - White',
    'إطار أبيض مقوّس ناعم مع أوراق زيتون هادئة وزهور ياسمين كريمية لإطلالة راقية وبسيطة.',
    '{"bg":"#FAF9F5","surface":"#FFFFFF","fg":"#2F3A2B","accent":"#4D5E46","gold":"#B69B66","headingFont":"Amiri, serif","layoutStyle":"arched-minimal"}'::jsonb,
    true,
    3
  ),
  (
    'pearl-white',
    'اللؤلؤ الشامبين (Pearl White)',
    'Pearl - White',
    'ورق عاجي مرمري مع ألواح بيضاء مقوّسة وتفاصيل لؤلؤية وخطوط ذهب شامبين.',
    '{"bg":"#FAF6F0","surface":"#FFFFFF","fg":"#3C3124","accent":"#9B7A3E","gold":"#D4B77C","headingFont":"Amiri, serif","layoutStyle":"arched-minimal"}'::jsonb,
    true,
    4
  ),
  (
    'baroque-gold',
    'الباروك الذهبي (Baroque Gold)',
    'Baroque - Gold',
    'فخامة كلاسيكية أوروبية بإطار ذهبي مزخرف مزدوج وورق بارشمنت دافئ لحفلات الفنادق الكبرى.',
    '{"bg":"#FDF8EE","surface":"#FFFDF9","fg":"#3B2D16","accent":"#8A6826","gold":"#C89F5C","headingFont":"Amiri, serif","layoutStyle":"ornate-frame"}'::jsonb,
    true,
    5
  )
on conflict (key) do update
set name_ar = excluded.name_ar,
    name_en = excluded.name_en,
    description_ar = excluded.description_ar,
    theme = excluded.theme,
    sort_order = excluded.sort_order,
    active = true;
