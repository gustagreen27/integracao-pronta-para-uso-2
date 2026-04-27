-- =====================================================
-- Seed dados iniciais
-- =====================================================

-- Categorias top-level
insert into public.menu_items (id, parent_id, name, icon, href, sort_order, is_leaf, is_active) values
  ('countries', null, 'Countries', 'https://backend.com.de/media/category1/icons/earth.webp', null, 1, false, true),
  ('documents', null, 'Documents', 'https://backend.com.de/media/category1/icons/documents.webp', null, 2, false, true),
  ('for-facebook', null, 'For Facebook', 'https://backend.com.de/media/category1/icons/facebook.webp', null, 3, false, true),
  ('tools', null, 'Tools', 'https://backend.com.de/media/category1/icons/tools.webp', null, 4, false, true),
  ('discounts', null, 'Discounts', 'https://backend.com.de/media/category1/icons/discount.webp', null, 5, false, true)
on conflict (id) do update set
  name = excluded.name,
  icon = excluded.icon,
  sort_order = excluded.sort_order;

-- Sub-categorias de Documents
insert into public.menu_items (id, parent_id, name, icon, href, sort_order, is_leaf, is_active) values
  ('doc-passports', 'documents', 'Passports', 'https://backend.com.de/media/category1/icons/passport.webp', null, 1, false, true),
  ('doc-id-cards', 'documents', 'ID Cards', 'https://backend.com.de/media/category1/icons/id_card.webp', null, 2, false, true),
  ('doc-dl', 'documents', 'Drivers Licenses', 'https://backend.com.de/media/category1/icons/driver_license.webp', null, 3, false, true),
  ('doc-residence', 'documents', 'Residence Permits', 'https://backend.com.de/media/category1/icons/residence.webp', null, 4, false, true),
  ('doc-other', 'documents', 'Other documents', 'https://backend.com.de/media/category1/icons/other_doc.webp', null, 5, false, true)
on conflict (id) do update set
  name = excluded.name,
  icon = excluded.icon,
  sort_order = excluded.sort_order;

-- FAQ items
insert into public.faq_items (label, href, sort_order, is_active) values
  ('How to create document on Verif Tools?', '/news/how-to-use-veriftools', 1, true),
  ('Typical problems with generating images', '/news/error-helper', 2, true),
  ('How to top up balance on Verif Tools?', '/news/balance', 3, true),
  ('How to create signature?', '/news/signature', 4, true),
  ('How to remove Photoshop traces from photos?', '/news/how-to-clean-exif', 5, true),
  ('Referral program guide', '/news/referral-system-guide', 6, true),
  ('How to print document and make selfie?', '/news/how-to-make-selfie/', 7, true),
  ('Verif Tools API', 'https://api.veriftools.com/api/schema/swagger-ui/', 8, true),
  ('Other question? Write to support!', 'https://t.me/veriftools_martin', 9, true)
on conflict do nothing;

-- Configurações iniciais
insert into public.site_settings (key, value) values
  ('site_name', 'Verif Tools'),
  ('site_tagline', 'Verif Tools is a service for creating high-quality photos of ID documents.'),
  ('support_telegram', 'https://t.me/veriftools_martin'),
  ('updates_telegram', 'https://t.me/veriftools_updates'),
  ('price_per_document', '0.99'),
  ('contact_email', 'support@veriftools.com')
on conflict (key) do update set value = excluded.value;

-- Notícias iniciais
insert into public.news (slug, title, description, published, sort_order) values
  ('passport_backgrounds', 'Backgrounds for passports',
   'Here you can see all the available backgrounds for creating passports.', true, 1),
  ('how-to-use-veriftools', 'How to create document on Verif Tools?',
   'A quick guide that will tell you how to use our service.', true, 2),
  ('balance', 'How to top up balance on Verif Tools',
   'Step-by-step guide to topping up your balance on our website.', true, 3),
  ('signature', 'How to make signature?',
   'Step-by-step tutorial on how to draw and use a signature in our service.', true, 4),
  ('how-to-make-selfie', 'How to print and make selfie?',
   'A small tutorial on how to print document and create a selfie with a document.', true, 5)
on conflict (slug) do nothing;
