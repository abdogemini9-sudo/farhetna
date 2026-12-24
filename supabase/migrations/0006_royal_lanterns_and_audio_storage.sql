-- Phase 5: Royal Egyptian Lanterns flagship template + Custom Audio upload support in farhetna-media

-- 1. Allow audio uploads (MP3/WAV/M4A/OGG/WebM up to 10 MB) in farhetna-media bucket
UPDATE storage.buckets
SET
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/x-wav',
    'audio/mp4',
    'audio/m4a',
    'audio/aac',
    'audio/ogg',
    'audio/webm'
  ]
WHERE id = 'farhetna-media';

-- 2. Register flagship Royal Egyptian Lanterns & Velvet template
INSERT INTO public.templates (key, name_ar, name_en, description_ar, theme, sort_order, active)
VALUES (
  'royal-lanterns-velvet',
  'الفوانيس الملكية والعنابي (جديد ✨)',
  'Royal Egyptian Lanterns',
  'تصميم مصري ملكي فاخر بفوانيس ذهبية مضيئة، ستائر عنابية وورود، ظرف بختم شمعي بقلبين، بتلات ورد متساقطة، ومشغل صوتي مدمج.',
  '{
    "bg": "#F7E6CE",
    "surface": "#FFF8EC",
    "fg": "#3F0E13",
    "accent": "#5A0E19",
    "gold": "#C89F5C",
    "headingFont": "''Aref Ruqaa'', ''Amiri'', serif",
    "layoutStyle": "royal-lanterns"
  }'::jsonb,
  0,
  true
)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  description_ar = EXCLUDED.description_ar,
  theme = EXCLUDED.theme,
  sort_order = EXCLUDED.sort_order,
  active = true;
