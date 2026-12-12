-- every soap from the stock lists, so the products table starts out matching
-- the site. run it after schema.sql. bars already in the table are left alone
-- (matched by slug), so running it again only adds the new ones.
--
-- the photos point at /public/products for now. once they're uploaded to the
-- product-images bucket, set image_url to the file name instead.

insert into public.products
  (number, slug, name, description, ingredients, price, image_url, gallery, tone, status, quantity, weight, sort_order)
values
  ('34', 'rose-34', 'Rose', 'Pink and deep blue swirls through a white bar, with a rose scent.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Red-blue mica', 'Universal blue mica', 'Rose scent'], 7.99, '/products/rose-34-1.jpg', array['/products/rose-34-2.jpg'], 'rose', 'for-sale', 8, null, 10),
  ('37', 'ocean-breeze-37', 'Ocean Breeze', 'Charcoal and sea-green swirls around a pink heart, with a fresh Ocean Breeze scent.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Ocean Breeze scent', 'Black mica', 'Fruit green mica', 'Activated charcoal'], 7.99, '/products/ocean-breeze-37-1.jpg', array['/products/ocean-breeze-37-2.jpg'], 'sea', 'for-sale', 8, null, 20),
  ('50', 'sweet-tobacco-50', 'Sweet Tobacco', 'Red and green swirls around a blue heart, with a warm Sweet Tobacco scent.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Sweet Tobacco scent', 'Titanium dioxide', 'Fruit green mica', 'Red mica'], 7.99, '/products/sweet-tobacco-50-1.jpg', array['/products/sweet-tobacco-50-2.jpg'], 'clay', 'for-sale', 11, null, 30),
  ('38', 'lavender-38', 'Lavender', 'Red, yellow and green swirls around a blue heart, scented with lavender.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Red mica', 'Green mica', 'Yellow mica', 'Blue mica', 'Lavender scent'], 7.99, '/products/lavender-38-1.jpg', array['/products/lavender-38-2.jpg'], 'lavender', 'for-sale', 10, null, 40),
  ('2', 'neem-2', 'Neem', 'Neem seed oil in a plain bar, with no scent and no color.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Neem seed oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Sodium lactate'], 7.99, '/products/neem-2-1.jpg', array['/products/neem-2-2.jpg'], 'oat', 'for-sale', 9, null, 50),
  ('49', 'morning-rain-49', 'Morning Rain', 'Ribbons of red and yellow through a white bar, with a clean Morning Rain scent.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Morning Rain scent', 'Red mica', 'Lemon yellow mica', 'Titanium dioxide'], 7.99, '/products/morning-rain-49-1.jpg', array['/products/morning-rain-49-2.jpg'], 'apricot', 'for-sale', 10, null, 60),
  ('11', 'rose-11', 'Rose', 'Slate blue with ribbons of pink and purple, scented with rose.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Rose scent', 'Universal blue mica', 'Purple rose mica', 'Red-blue mica'], 7.99, '/products/rose-11-1.jpg', array['/products/rose-11-2.jpg'], 'orris', 'for-sale', 10, null, 70),
  ('32', 'lilac-32', 'Lilac', 'Soft purple swirled with deep red and yellow, scented with lilac.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Purple rose mica', 'Lemon yellow mica', 'Jujube red mica', 'Lilac scent'], 7.99, '/products/lilac-32-1.jpg', array['/products/lilac-32-2.jpg'], 'lavender', 'curing', 9, null, 80),
  ('28', 'apricot-melon-28', 'Apricot Melon', 'Bold blocks of yellow, coral and deep blue, scented with apricot and melon.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Apricot Melon scent', 'Yellow mica', 'Pink mica', 'Blue mica'], 7.99, '/products/apricot-melon-28-1.jpg', array['/products/apricot-melon-28-2.jpg'], 'apricot', 'curing', 6, null, 90),
  ('24', 'lilac-24', 'Lilac', 'A soft, speckled purple bar scented with lilac.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Beeswax', 'Lye (sodium hydroxide)', 'Water', 'Purple mica', 'Lilac scent'], 7.99, '/products/lilac-24-1.jpg', array['/products/lilac-24-2.jpg'], 'lavender', 'out-of-stock', 0, null, 100),
  ('48', 'unscented-48', 'Unscented', 'White with ribbons of purple and lemon yellow, and no added scent.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Purple rose mica', 'Lemon yellow mica', 'Titanium dioxide'], 7.99, '/products/unscented-48-1.jpg', array['/products/unscented-48-2.jpg'], 'oat', 'for-sale', 8, 118, 110),
  ('29', 'unscented-29', 'Unscented', 'White with swirls of pink and teal, and no added scent.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Red mica', 'Blue mica', 'Fruit green mica'], 7.99, '/products/unscented-29-1.jpg', array['/products/unscented-29-2.jpg'], 'sea', 'for-sale', 11, 94, 120),
  ('22K', 'unscented-22k', 'Unscented', 'Three soft blocks of yellow, mint and lilac, with no added scent.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Purple mica', 'Yellow mica', 'Green mica'], 7.99, '/products/unscented-22k-1.jpg', array['/products/unscented-22k-2.jpg'], 'sage', 'for-sale', 5, 131, 130),
  ('25', 'unscented-25', 'Unscented', 'A plain white bar with a deep blue heart, and no added scent.', array['Olive oil', 'Coconut oil', 'Shea butter', 'Castor oil', 'Vitamin E', 'Beeswax', 'Lye (sodium hydroxide)', 'Water', 'Blue mica'], 7.99, '/products/unscented-25-1.jpg', array['/products/unscented-25-2.jpg'], 'chamomile', 'for-sale', 5, 96, 140),
  ('22K', 'unscented-22k-curing', 'Unscented', 'Three soft blocks of yellow, mint and lilac, with no added scent.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Purple mica', 'Yellow mica', 'Green mica'], 7.99, '/products/unscented-22k-curing-1.jpg', array['/products/unscented-22k-curing-2.jpg'], 'sage', 'curing', 10, 102, 150),
  ('22P', 'unscented-22p', 'Unscented', 'Soft pink with a mint green heart, and no added scent.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Beeswax', 'Lye (sodium hydroxide)', 'Water', 'Pink mica', 'Green mica'], 7.99, '/products/unscented-22p-1.jpg', array['/products/unscented-22p-2.jpg'], 'rose', 'curing', 9, 106, 160),
  ('30', 'unscented-30', 'Unscented', 'A round bar in pastel rings of lilac, yellow and mint, with no added scent.', array['Olive oil', 'Shea butter', 'Castor oil', 'Coconut oil', 'Vitamin E', 'Lye (sodium hydroxide)', 'Water', 'Fruit green mica', 'Purple mica', 'Lemon yellow mica'], 7.99, '/products/unscented-30-1.jpg', array['/products/unscented-30-2.jpg'], 'lavender', 'out-of-stock', 0, 88, 170)
on conflict (slug) do nothing;

-- the two roses used to name the fragrance brand. changes nothing the second time
update public.products
   set description = replace(replace(description,
         'with a Rose and Hiqili scent', 'with a rose scent'),
         'scented with Hiqili rose', 'scented with rose'),
       ingredients = array_replace(array_replace(ingredients,
         'Rose and Hiqili scent', 'Rose scent'),
         'Hiqili Rose scent', 'Rose scent')
 where slug in ('rose-34', 'rose-11');

-- every bar is $7.99. changes nothing the second time
update public.products set price = 7.99 where price <> 7.99;

-- american spelling
update public.products
   set description = replace(description, 'no colour', 'no color')
 where slug = 'neem-2';
