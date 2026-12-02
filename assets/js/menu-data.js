/* Меню Happy Bee Kebab — перенесено со страницы заведения в Glovo
   (glovoapp.com/md/chisinau/stores/happy-bee-kebab-ksn) 2 декабря 2026.
   Цены — обычные, без временной скидки −20%, которая в тот день шла на часть позиций.
   g — вес в граммах, ml — объём в миллилитрах, cut — какой разрез показывать на первом экране. */
window.HB_DATA = {
  updated: '2026-12-02',
  phone: '+37360703970',
  phoneText: '060 703 970',
  glovo: {
    ru: 'https://glovoapp.com/ru/md/chisinau/stores/happy-bee-kebab-ksn',
    ro: 'https://glovoapp.com/ro/md/chisinau/stores/happy-bee-kebab-ksn'
  },
  geo: { lat: 46.98834, lon: 28.84774 },

  ingredients: {
    lavash:   { ru: 'Лаваш',                     ro: 'Lavaș',            color: '#E2BC7C' },
    chicken:  { ru: 'Курица',                    ro: 'Carne de pui',     color: '#C98446' },
    crispy:   { ru: 'Куриная грудка в панировке', ro: 'Piept de pui crispy', color: '#C9831F' },
    cabbage:  { ru: 'Капуста',                   ro: 'Varză',            color: '#BFD98A' },
    carrot:   { ru: 'Морковь',                   ro: 'Morcov',           color: '#E8731A' },
    potato:   { ru: 'Картофель фри',             ro: 'Cartofi pai',      color: '#F2CC6E' },
    tomato:   { ru: 'Помидоры',                  ro: 'Roșii',            color: '#D23A26' },
    cucumber: { ru: 'Огурцы',                    ro: 'Castraveți',       color: '#4E7A26' },
    corn:     { ru: 'Кукуруза',                  ro: 'Porumb',           color: '#F3BD25' },
    pepper:   { ru: 'Сладкий перец',             ro: 'Ardei dulce',      color: '#C8301E' },
    mushroom: { ru: 'Грибы',                     ro: 'Ciuperci',         color: '#B89A72' },
    cheese:   { ru: 'Сыр',                       ro: 'Cașcaval',         color: '#F1C232' },
    sauce:    { ru: 'Соус',                      ro: 'Sos',              color: '#EFE6D2' }
  },

  /* Кебабы, которые можно «разрезать» в первом экране. Состав — из описаний в Glovo. */
  cuts: {
    classic: {
      name: { ru: 'Кебаб большой', ro: 'Kebab mare' },
      g: 400, price: 80, scale: 1,
      ing: ['lavash', 'chicken', 'cabbage', 'carrot', 'potato', 'tomato', 'cucumber', 'sauce']
    },
    mexican: {
      name: { ru: 'Кебаб Mexican', ro: 'Kebab Mexican' },
      g: 400, price: 85, scale: 1,
      ing: ['lavash', 'chicken', 'corn', 'pepper', 'mushroom', 'carrot', 'potato', 'tomato', 'cucumber', 'sauce']
    },
    francesco: {
      name: { ru: 'Francesco', ro: 'Francesco' },
      g: 450, price: 100, scale: 1.03,
      ing: ['lavash', 'chicken', 'cheese', 'corn', 'pepper', 'mushroom', 'carrot', 'potato', 'tomato', 'cucumber', 'sauce']
    },
    crispy: {
      name: { ru: 'Crispy в лаваше', ro: 'Crispy în lavaș' },
      g: 400, price: 85, scale: 1,
      ing: ['lavash', 'crispy', 'potato', 'carrot', 'cabbage', 'tomato', 'cucumber', 'sauce']
    },
    bigbee: {
      name: { ru: 'Big Bee', ro: 'Big Bee' },
      g: 1000, price: 165, scale: 1.12,
      ing: ['lavash', 'chicken', 'cabbage', 'carrot', 'potato', 'tomato', 'cucumber', 'sauce']
    }
  },

  categories: [
    {
      id: 'kebab',
      name: { ru: 'Кебаб и блюда из курицы', ro: 'Kebab și bucate din pui' },
      items: [
        { name: { ru: 'Big Bee с курицей', ro: 'Big Bee cu pui' },
          desc: { ru: 'Лаваш, курица, капуста, морковь, картофель, помидоры, огурцы, соус. Целый килограмм.',
                  ro: 'Lavaș, carne de pui, varză, morcov, cartofi, roșii, castraveți, sos. Un kilogram întreg.' },
          g: 1000, price: 165, cut: 'bigbee' },
        { name: { ru: 'Кебаб большой с курицей', ro: 'Kebab mare cu carne de pui' },
          desc: { ru: 'Лаваш, курица, капуста, морковь, картофель, помидоры, огурцы, соус.',
                  ro: 'Lavaș, carne de pui, varză, morcov, cartofi, roșii, castraveți, sos.' },
          g: 400, price: 80, cut: 'classic' },
        { name: { ru: 'Кебаб маленький с курицей', ro: 'Kebab mic cu carne de pui' },
          desc: { ru: 'Лаваш, курица, капуста, морковь, картофель, помидоры, огурцы, соус.',
                  ro: 'Lavaș, carne de pui, varză, morcov, cartofi, roșii, castraveți, sos.' },
          g: 350, price: 65, cut: 'classic' },
        { name: { ru: 'Кебаб Deluxe большой', ro: 'Kebab deluxe mare cu carne de pui' },
          desc: { ru: 'Арабский лаваш, курица, капуста, морковь, картофель, помидоры, огурцы, соус.',
                  ro: 'Lavaș arab, carne de pui, varză, morcov, cartofi, roșii, castraveți, sos.' },
          g: 400, price: 85, cut: 'classic' },
        { name: { ru: 'Кебаб Deluxe маленький', ro: 'Kebab deluxe mic cu carne de pui' },
          desc: { ru: 'Арабский лаваш, курица, капуста, морковь, картофель, помидоры, огурцы, соус.',
                  ro: 'Lavaș arab de lux, carne de pui, varză, morcov, cartofi, roșii, castraveți, sos.' },
          g: 350, price: 85, cut: 'classic' },
        { name: { ru: 'Кебаб Mexican с курицей', ro: 'Kebab Mexican cu carne de pui' },
          desc: { ru: 'Лаваш, курица, кукуруза, сладкий перец, грибы, морковь, картофель, помидоры, огурцы, соус.',
                  ro: 'Lavaș, carne de pui, porumb, ardei dulce, ciuperci, morcov, cartofi, roșii, castraveți, sos.' },
          g: 400, price: 85, cut: 'mexican' },
        { name: { ru: 'Лаваш Francesco с курицей', ro: 'Francesco lavaș cu carne de pui' },
          desc: { ru: 'Лаваш, курица, кукуруза, сладкий перец, грибы, сыр, морковь, картофель, помидоры, огурцы, соус.',
                  ro: 'Lavaș, carne de pui, porumb, ardei dulce, ciuperci, cașcaval, morcov, cartofi, roșii, castraveți, sos.' },
          g: 450, price: 100, cut: 'francesco' },
        { name: { ru: 'Crispy в лаваше', ro: 'Crispy în lavaș' },
          desc: { ru: 'Лаваш, куриная грудка в хрустящей панировке, картофель, морковь, капуста, помидоры, огурцы, соус.',
                  ro: 'Lavaș, piept de pui, cartofi, morcov, varză, roșii, castraveți, sos.' },
          g: 400, price: 85, cut: 'crispy' },
        { name: { ru: 'Багет с курицей', ro: 'Baguette cu carne de pui' },
          desc: { ru: 'Курица, капуста, морковь, картофель, помидоры, огурцы, соус.',
                  ro: 'Carne de pui, varză, morcov, cartofi, roșii, castraveți, sos.' },
          g: 350, price: 95 },
        { name: { ru: 'Шаурма на тарелке с курицей', ro: 'Shaorma la farfurie cu carne de pui' },
          desc: { ru: 'Курица, капуста, морковь, помидоры, огурцы, картофель, соус.',
                  ro: 'Carne de pui, varză, morcov, roșii, castraveți, cartofi, sos.' },
          g: 600, price: 135 },
        { name: { ru: 'Кебаб на тарелке с курицей', ro: 'Kebab la farfurie cu carne de pui' },
          desc: { ru: 'Курица, картофель, овощи, соус.',
                  ro: 'Carne de pui, cartofi, legume, sos.' },
          g: 500, price: 115 }
      ]
    },
    {
      id: 'combo',
      name: { ru: 'Комбо', ro: 'Meniuri' },
      items: [
        { name: { ru: 'Комбо с большим кебабом', ro: 'Meniu Kebab mare de pui' },
          desc: { ru: 'Большой кебаб, картофель фри 150 г и напиток 330 мл на выбор.',
                  ro: 'Kebab mare, cartofi pai 150 g și o băutură la alegere 330 ml.' },
          price: 125 },
        { name: { ru: 'Комбо Deluxe', ro: 'Meniu Deluxe Kebab de pui' },
          desc: { ru: 'Большой кебаб Deluxe, картофель фри 150 г и напиток 330 мл на выбор.',
                  ro: 'Kebab deluxe mare, cartofi pai 150 g și o băutură la alegere 330 ml.' },
          price: 155 },
        { name: { ru: 'Комбо с бургером', ro: 'Meniu Burger de pui' },
          desc: { ru: 'Бургер с курицей, картофель фри 150 г и напиток 500 мл на выбор.',
                  ro: 'Burger de pui, cartofi pai 150 g și o băutură la alegere 500 ml.' },
          price: 125 },
        { name: { ru: 'Семейное комбо с кебабом', ro: 'Meniu Family Kebab' },
          desc: { ru: '4 больших кебаба с курицей, 2 порции картофеля фри и 4 напитка по 330 мл.',
                  ro: '4 kebaburi mari de pui, 2 porții de cartofi pai și 4 băuturi la alegere 330 ml.' },
          price: 520 },
        { name: { ru: 'Семейное комбо с бургерами', ro: 'Meniu Family Burger' },
          desc: { ru: '4 бургера с курицей, 2 порции картофеля фри и 4 напитка по 330 мл.',
                  ro: '4 burgeri de pui, 2 porții de cartofi pai și 4 băuturi la alegere 330 ml.' },
          price: 510 }
      ]
    },
    {
      id: 'burger',
      name: { ru: 'Бургеры', ro: 'Burgeri' },
      items: [
        { name: { ru: 'Бургер с курицей', ro: 'Burger cu carne de pui' },
          desc: { ru: 'Булочка, курица, сыр, салат, огурцы, помидоры, соус.',
                  ro: 'Chiflă, carne de pui, cașcaval, salată, castraveți, roșii, sos.' },
          g: 250, price: 70 },
        { name: { ru: 'Crispy Burger', ro: 'Crispy Burger' },
          desc: { ru: 'Курица в хрустящей панировке, сыр, салат, огурцы, помидоры, соус.',
                  ro: 'Crispy de pui, cașcaval, salată, castraveți, roșii, sos.' },
          g: 250, price: 80 },
        { name: { ru: 'Fish Burger', ro: 'Fish Burger' },
          desc: { ru: 'Булочка, рыба в хрустящей панировке, сыр, салат, огурцы, помидоры, соус.',
                  ro: 'Chiflă, crispy de pește, cașcaval, salată, castraveți, roșii, sos.' },
          g: 250, price: 85 }
      ]
    },
    {
      id: 'house',
      name: { ru: 'Блюда дома', ro: 'Preparatele casei' },
      items: [
        { name: { ru: 'Крылышки с картофелем и соусом', ro: 'Aripioare cu cartofi și sos' },
          desc: { ru: 'Крылышки 250 г, картофель фри 110 г, соус 50 г.',
                  ro: 'Aripioare 250 g, cartofi pai 110 g, sos 50 g.' },
          price: 100 },
        { name: { ru: 'Crispy из курицы', ro: 'Crispy de pui' },
          desc: { ru: 'Куриное филе в хрустящей панировке, картофель фри.',
                  ro: 'File de pui, cartofi pai.' },
          g: 250, price: 100 },
        { name: { ru: 'Гёзлеме', ro: 'Gözleme' },
          desc: { ru: 'Лаваш, сыр, оливковое масло, помидоры, петрушка.',
                  ro: 'Lavaș, cașcaval, ulei de măsline, roșii, pătrunjel.' },
          g: 350, price: 85 },
        { name: { ru: 'Marine с курицей', ro: 'Marine cu carne de pui' },
          desc: { ru: 'Курица, мексиканский соус, помидоры, зелень, сыр.',
                  ro: 'Carne de pui, sos mexican, roșii, verdeață, cașcaval.' },
          g: 450, price: 85 },
        { name: { ru: 'Пита с курицей', ro: 'Pita' },
          desc: { ru: 'Курица, капуста, морковь, помидоры, огурцы, соус.',
                  ro: 'Carne de pui, varză, morcov, roșii, castraveți, sos.' },
          g: 350, price: 65 },
        { name: { ru: 'Картофель фри', ro: 'Cartofi pai' },
          desc: { ru: 'Порция хрустящего картофеля.', ro: 'O porție de cartofi crocanți.' },
          g: 200, price: 45 },
        { name: { ru: 'Салат', ro: 'Salată' },
          desc: { ru: 'Помидоры, капуста, огурцы, оливковое масло.',
                  ro: 'Roșii, varză, castraveți, ulei de măsline.' },
          g: 250, price: 45 }
      ]
    },
    {
      id: 'sauce',
      name: { ru: 'Соусы', ro: 'Sosuri' },
      items: [
        { name: { ru: 'Чесночный соус', ro: 'Sos de usturoi' }, g: 50, price: 15 },
        { name: { ru: 'Острый соус Dragon', ro: 'Sos picant Dragon' }, g: 50, price: 15 },
        { name: { ru: 'Кетчуп', ro: 'Ketchup' }, g: 50, price: 15 },
        { name: { ru: 'Горчица', ro: 'Muștar' }, g: 50, price: 15 }
      ]
    },
    {
      id: 'drinks',
      name: { ru: 'Напитки', ro: 'Băuturi răcoritoare' },
      items: [
        { name: { ru: 'Pepsi', ro: 'Pepsi' }, ml: 1000, price: 40 },
        { name: { ru: 'Mirinda', ro: 'Mirinda' }, ml: 1000, price: 40 },
        { name: { ru: 'Schweppes', ro: 'Schweppes' }, ml: 250, price: 35 },
        { name: { ru: 'Pepsi', ro: 'Pepsi' }, ml: 330, price: 30 },
        { name: { ru: 'Mirinda', ro: 'Mirinda' }, ml: 500, price: 30 },
        { name: { ru: '7Up', ro: '7Up' }, ml: 500, price: 30 },
        { name: { ru: 'Mountain Dew', ro: 'Mountain Dew' }, ml: 500, price: 30 },
        { name: { ru: 'Lipton Ice Tea', ro: 'Lipton Ice Tea' }, ml: 500, price: 30 },
        { name: { ru: 'Минеральная вода', ro: 'Apă minerală' }, ml: 500, price: 20 }
      ]
    }
  ]
};
