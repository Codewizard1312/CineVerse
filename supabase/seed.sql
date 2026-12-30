-- CineVerse Seed Data (Genres & Open-License Demo Catalogue)
INSERT INTO public.genres (slug, name, description, is_kids_safe, sort_order) VALUES
  ('action-adventure', 'Action & Adventure', 'High-stakes journeys and bold heroes.', FALSE, 1),
  ('sci-fi', 'Science Fiction', 'Speculative futures and deep space.', FALSE, 2),
  ('thriller-mystery', 'Thriller & Mystery', 'Neo-noir investigations and suspense.', FALSE, 3),
  ('drama', 'Drama', 'Intimate human stories and quiet tension.', FALSE, 4),
  ('documentary', 'Documentaries', 'Science, wildlife, and real-world stories.', TRUE, 5),
  ('comedy', 'Comedies', 'Sharp wit and feel-good stories.', TRUE, 6),
  ('anime', 'Anime', 'Stylized animated cinema.', FALSE, 7),
  ('kids-family', 'Kids & Family', 'Age-appropriate adventures.', TRUE, 8),
  ('bollywood', 'Bollywood', 'Indian cinema and regional epics.', FALSE, 9),
  ('k-drama', 'Korean Drama', 'Seoul dramas and mysteries.', FALSE, 10),
  ('fantasy', 'Fantasy', 'Mythic realms and creatures.', TRUE, 11),
  ('history', 'History', 'Stories inspired by bygone eras.', TRUE, 12)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.titles (slug, title, tagline, synopsis, content_type, release_year, runtime_minutes, age_rating, rating_score, popularity_score, original_language, production_country, region_category, director, backdrop_url, poster_url, availability_type, license_attribution, is_featured, is_trending, top_10_rank, data_source)
VALUES
  ('tears-of-steel', 'Tears of Steel', 'When memories fade, only the machine remembers.', 'Scientists gather in Amsterdam to confront rogue biomechanical machines.', 'movie', 2012, 12, 'PG-13', 7.4, 98.5, 'en', 'Netherlands', 'Open Cinema', 'Ian Hubert', '/images/catalogue/tears-of-steel.jpg', '/images/catalogue/tears-of-steel-poster.jpg', 'open_license', 'Blender Foundation (CC BY 3.0)', TRUE, TRUE, 1, 'blender_open'),
  ('sintel', 'Sintel', 'How far would you cross the fire to find the one you lost?', 'A determined wanderer journeys across frozen peaks searching for her dragon.', 'movie', 2010, 15, 'PG-13', 7.5, 95.8, 'en', 'Netherlands', 'Open Cinema', 'Colin Levy', '/images/catalogue/sintel.jpg', '/images/catalogue/sintel.jpg', 'open_license', 'Blender Foundation (CC BY 3.0)', TRUE, TRUE, 3, 'blender_open'),
  ('big-buck-bunny', 'Big Buck Bunny', 'Patience has its limits in the sunniest meadow.', 'A gentle giant rabbit faces three mischievous rodents.', 'movie', 2008, 10, 'G', 7.0, 93.4, 'en', 'Netherlands', 'Open Cinema', 'Sacha Goedegebure', '/images/catalogue/big-buck-bunny.jpg', '/images/catalogue/big-buck-bunny-poster.jpg', 'open_license', 'Blender Foundation (CC BY 3.0)', TRUE, TRUE, 4, 'blender_open')
ON CONFLICT (slug) DO NOTHING;
