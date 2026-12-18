export const ASSETS = {
  logo: '/assets/maza-wok-logo.png',
  logoSquare: '/assets/maza-wok-logo-square.png',
  heroWok: '/src/assets/images/hero_wok_flames_1797606055463.jpg',
  momos: '/src/assets/images/dish_chicken_momos_1797606057837.jpg',
  dynamitePrawns: '/src/assets/images/dish_dynamite_prawns_1797606057671.jpg',
  feast: '/src/assets/images/dish_chinese_thai_feast_1797606058623.jpg',
  soupChowMein: '/src/assets/images/dish_hot_sour_soup_1797606057938.jpg',
  interior: '/src/assets/images/cafe_interior_ambience_1797606060999.jpg',
} as const;

export const BUNDLED_PHOTO_OPTIONS = [
  { label: 'No photo (text listing)', value: '' },
  { label: 'Chef tossing flaming wok', value: ASSETS.heroWok },
  { label: 'Chicken momos / dumplings', value: ASSETS.momos },
  { label: 'Dynamite prawns', value: ASSETS.dynamitePrawns },
  { label: 'Chinese & Thai table spread', value: ASSETS.feast },
  { label: 'Hot & sour soup with chow mein', value: ASSETS.soupChowMein },
  { label: 'Café dining room interior', value: ASSETS.interior },
] as const;
