// Treatment menu. Names, durations and prices match the booking menu published on
// mielparis.fr (checked 2026-12-03). Descriptions are written for this site.
// Each item: minutes, price in EUR, `from` = "starting at" price, then [name, description] per locale.

const item = (minutes, price, from, fr, en, ru) => ({ minutes, price, from, text: { fr, en, ru } });

export const serviceSets = [
  {
    id: 'master-miel',
    title: { fr: 'Manucure — Master MIEL', en: 'Manicure — Master MIEL', ru: 'Маникюр — мастер MIEL' },
    intro: {
      fr: ['La manucure russe, notre signature.', 'Chaque manucure, du vernis classique à l’extension en gel, commence par une préparation selon la technique russe. Nos Masters suivent le protocole MIEL : mise en forme de l’ongle, soin précis des cuticules et hygiène rigoureuse.'],
      en: ['The Russian manicure, our signature.', 'Every manicure, from classic polish to gel extensions, starts with a Russian-technique prep. Our Masters follow the MIEL protocol: nail shaping, precise cuticle care and rigorous hygiene.'],
      ru: ['Русский маникюр — наша визитная карточка.', 'Каждый маникюр, от обычного лака до наращивания гелем, начинается с подготовки по русской технике. Наши мастера следуют протоколу MIEL: форма ногтя, тщательная обработка кутикулы и строгая гигиена.']
    },
    items: [
      item(20, 25, false,
        ['Pose de vernis classique mains', 'Vernis classique dans la teinte de votre choix, sans préparation. Pour la mise en forme et les cuticules, préférez la manucure russe avec vernis classique.'],
        ['Classic polish application, hands', 'Classic polish in the shade of your choice, without prep. For shaping and cuticle care, choose the Russian manicure with classic polish.'],
        ['Покрытие обычным лаком, руки', 'Обычный лак выбранного оттенка, без подготовки. Для формы и обработки кутикулы выберите русский маникюр с обычным лаком.']),
      item(30, 55, false,
        ['Manucure russe + Rituel miel sans vernis', 'Ongles naturels mis en forme, cuticules soignées avec précision, puis Rituel miel. Aucun vernis appliqué.'],
        ['Russian manicure + MIEL ritual, no polish', 'Natural nails shaped and cuticles precisely cared for, followed by the MIEL ritual. No polish applied.'],
        ['Русский маникюр + ритуал MIEL, без покрытия', 'Форма натуральных ногтей и тщательная обработка кутикулы, затем ритуал MIEL. Без покрытия.']),
      item(45, 65, false,
        ['Manucure russe + vernis classique + Rituel miel', 'Mise en forme et soin des cuticules, vernis classique au choix, puis Rituel miel : crème pour les mains et huile pour les cuticules.'],
        ['Russian manicure + classic polish + MIEL ritual', 'Shaping and cuticle care, classic polish of your choice, then the MIEL ritual: hand cream and cuticle oil.'],
        ['Русский маникюр + обычный лак + ритуал MIEL', 'Форма и обработка кутикулы, обычный лак на выбор, затем ритуал MIEL: крем для рук и масло для кутикулы.']),
      item(60, 70, false,
        ['Manucure russe + vernis semi-permanent S / M', 'Mise en forme, soin des cuticules et semi-permanent dans la teinte de votre choix. Pour ongles courts à mi-longs.'],
        ['Russian manicure + gel polish S / M', 'Shaping, cuticle care and gel polish in the shade of your choice. For short to medium nails.'],
        ['Русский маникюр + гель-лак S / M', 'Форма, обработка кутикулы и гель-лак выбранного оттенка. Для коротких и средних ногтей.']),
      item(75, 75, false,
        ['Manucure russe + vernis semi-permanent L', 'La même prestation, avec un créneau prévu pour les ongles longs.'],
        ['Russian manicure + gel polish L', 'The same treatment, with a time slot planned for long nails.'],
        ['Русский маникюр + гель-лак L', 'Та же процедура, рассчитанная на длинные ногти.']),
      item(75, 80, false,
        ['Manucure russe + gainage gel coloré S / M', 'Après la manucure russe, un gel teinté renforce l’ongle naturel en conservant sa longueur. Ongles courts à mi-longs.'],
        ['Russian manicure + tinted gel overlay S / M', 'After the Russian manicure, a tinted gel strengthens the natural nail and keeps its length. Short to medium nails.'],
        ['Русский маникюр + укрепление цветным гелем S / M', 'После русского маникюра цветной гель укрепляет натуральный ноготь, сохраняя длину. Короткие и средние ногти.']),
      item(90, 85, false,
        ['Manucure russe + gainage gel coloré L', 'Renfort en gel teinté sur ongles naturels longs. La longueur reste la vôtre, le gel apporte la couleur.'],
        ['Russian manicure + tinted gel overlay L', 'Tinted gel overlay on long natural nails. Your length stays, the gel brings the colour.'],
        ['Русский маникюр + укрепление цветным гелем L', 'Укрепление цветным гелем длинных натуральных ногтей. Длина сохраняется, гель даёт цвет.']),
      item(90, 90, false,
        ['Manucure russe + gainage gel + semi-permanent S / M', 'Renfort en gel sur l’ongle naturel, puis semi-permanent au choix. Ongles courts à mi-longs, sans rallongement.'],
        ['Russian manicure + gel overlay + gel polish S / M', 'Gel overlay on the natural nail, then gel polish of your choice. Short to medium nails, no added length.'],
        ['Русский маникюр + укрепление гелем + гель-лак S / M', 'Укрепление натурального ногтя гелем и гель-лак на выбор. Короткие и средние ногти, без наращивания.']),
      item(100, 95, false,
        ['Manucure russe + gainage gel + semi-permanent L', 'Renfort en gel et semi-permanent au choix, pour ongles naturels longs, sans rallongement.'],
        ['Russian manicure + gel overlay + gel polish L', 'Gel overlay and gel polish of your choice for long natural nails, no added length.'],
        ['Русский маникюр + укрепление гелем + гель-лак L', 'Укрепление гелем и гель-лак на выбор для длинных натуральных ногтей, без наращивания.']),
      item(105, 100, false,
        ['Manucure russe + remplissage gel + correction d’architecture + semi-permanent', 'Entretien d’une pose en gel : soin des cuticules, repousse comblée, forme et équilibre retravaillés, finition semi-permanent.'],
        ['Russian manicure + gel infill + structure correction + gel polish', 'Upkeep for an existing gel set: cuticle care, regrowth filled, shape and balance reworked, gel polish finish.'],
        ['Русский маникюр + коррекция геля + архитектура + гель-лак', 'Уход за гелевым покрытием: обработка кутикулы, заполнение отросшей зоны, коррекция формы и баланса, финиш гель-лаком.']),
      item(120, 130, false,
        ['Manucure russe + MIEL Extension Signature + Rituel miel S / M', 'Rallongement en gel court à mi-long, forme choisie ensemble selon vos mains. Finition naturelle, Rituel miel inclus.'],
        ['Russian manicure + MIEL Signature extension + MIEL ritual S / M', 'Gel extension, short to medium, with a shape chosen together to suit your hands. Natural finish, MIEL ritual included.'],
        ['Русский маникюр + наращивание MIEL Signature + ритуал MIEL S / M', 'Наращивание гелем, короткая и средняя длина, форма подбирается вместе с вами. Натуральный финиш, ритуал MIEL включён.']),
      item(135, 140, false,
        ['Manucure russe + MIEL Extension Signature + Rituel miel L', 'Rallongement en gel en longueur L, forme et proportions travaillées selon vos envies. Finition naturelle, Rituel miel inclus.'],
        ['Russian manicure + MIEL Signature extension + MIEL ritual L', 'Gel extension in length L, shape and proportions worked to your wishes. Natural finish, MIEL ritual included.'],
        ['Русский маникюр + наращивание MIEL Signature + ритуал MIEL L', 'Наращивание гелем, длина L, форма и пропорции по вашему желанию. Натуральный финиш, ритуал MIEL включён.']),
      item(140, 160, false,
        ['Manucure russe + MIEL Extension Couture + Rituel miel XL', 'Rallongement en gel en longueur XL, forme et architecture sur mesure. Finition naturelle, Rituel miel inclus.'],
        ['Russian manicure + MIEL Couture extension + MIEL ritual XL', 'Gel extension in length XL with a bespoke shape and structure. Natural finish, MIEL ritual included.'],
        ['Русский маникюр + наращивание MIEL Couture + ритуал MIEL XL', 'Наращивание гелем, длина XL, индивидуальная форма и архитектура. Натуральный финиш, ритуал MIEL включён.']),
      item(135, 140, false,
        ['Manucure russe + MIEL Extension Signature + Rituel miel + vernis semi-permanent S / M', 'Rallongement en gel court à mi-long, semi-permanent dans la couleur de votre choix. Rituel miel inclus.'],
        ['Russian manicure + MIEL Signature extension + MIEL ritual + gel polish S / M', 'Gel extension, short to medium, finished with gel polish in the colour of your choice. MIEL ritual included.'],
        ['Русский маникюр + наращивание MIEL Signature + ритуал MIEL + гель-лак S / M', 'Наращивание гелем, короткая и средняя длина, с гель-лаком выбранного цвета. Ритуал MIEL включён.']),
      item(140, 150, false,
        ['Manucure russe + MIEL Extension Signature + Rituel miel + vernis semi-permanent L', 'Rallongement en gel en longueur L, finition semi-permanent dans la teinte choisie. Rituel miel inclus.'],
        ['Russian manicure + MIEL Signature extension + MIEL ritual + gel polish L', 'Gel extension in length L with gel polish in the shade you choose. MIEL ritual included.'],
        ['Русский маникюр + наращивание MIEL Signature + ритуал MIEL + гель-лак L', 'Наращивание гелем, длина L, гель-лак выбранного оттенка. Ритуал MIEL включён.']),
      item(150, 170, false,
        ['Manucure russe + MIEL Extension Couture + Rituel miel + vernis semi-permanent XL', 'Rallongement en gel en longueur XL, forme sur mesure et semi-permanent au choix. Rituel miel inclus.'],
        ['Russian manicure + MIEL Couture extension + MIEL ritual + gel polish XL', 'Gel extension in length XL, bespoke shape and gel polish of your choice. MIEL ritual included.'],
        ['Русский маникюр + наращивание MIEL Couture + ритуал MIEL + гель-лак XL', 'Наращивание гелем, длина XL, индивидуальная форма и гель-лак на выбор. Ритуал MIEL включён.'])
    ]
  },
  {
    id: 'master-arezou',
    title: { fr: 'Manucure — Master Arezou', en: 'Manicure — Master Arezou', ru: 'Маникюр — мастер Арезу' },
    intro: {
      fr: ['Le sur-mesure, signé Master Arezou.', 'Chaque prestation est pensée selon la morphologie de vos mains et de vos ongles : architecture, forme et finition vous ressemblent. Toutes se terminent par le Rituel miel, masque hydratant et crème nourrissante au miel.'],
      en: ['Bespoke work, signed Master Arezou.', 'Each treatment is planned around the shape of your hands and nails, so the structure, shape and finish suit you. All of them end with the MIEL ritual: a hydrating mask and a nourishing honey cream.'],
      ru: ['Индивидуальный подход от мастера Арезу.', 'Каждая процедура учитывает форму ваших рук и ногтей: архитектура, форма и финиш подбираются под вас. Все процедуры завершаются ритуалом MIEL — увлажняющей маской и питательным кремом с мёдом.']
    },
    items: [
      item(45, 60, false,
        ['Manucure russe + MIEL Signature + Rituel miel', 'Master Arezou dessine la forme de vos ongles naturels et soigne les cuticules avec précision. Finition naturelle, sans vernis, puis Rituel miel.'],
        ['Russian manicure + MIEL Signature + MIEL ritual', 'Master Arezou shapes your natural nails and cares for the cuticles with precision. Natural finish, no polish, then the MIEL ritual.'],
        ['Русский маникюр + MIEL Signature + ритуал MIEL', 'Мастер Арезу придаёт форму натуральным ногтям и бережно обрабатывает кутикулу. Натуральный финиш без покрытия, затем ритуал MIEL.']),
      item(60, 80, false,
        ['Manucure russe + semi-permanent + Rituel miel S / M', 'Mise en forme des ongles courts à mi-longs, soin des cuticules et semi-permanent au choix. Rituel miel inclus.'],
        ['Russian manicure + gel polish + MIEL ritual S / M', 'Shaping for short to medium nails, cuticle care and gel polish of your choice. MIEL ritual included.'],
        ['Русский маникюр + гель-лак + ритуал MIEL S / M', 'Форма коротких и средних ногтей, обработка кутикулы и гель-лак на выбор. Ритуал MIEL включён.']),
      item(70, 90, false,
        ['Manucure russe + semi-permanent + Rituel miel L', 'Manucure russe pensée pour les ongles longs, semi-permanent dans la teinte de votre choix, puis Rituel miel.'],
        ['Russian manicure + gel polish + MIEL ritual L', 'A Russian manicure designed for long nails, gel polish in your chosen shade, then the MIEL ritual.'],
        ['Русский маникюр + гель-лак + ритуал MIEL L', 'Русский маникюр для длинных ногтей, гель-лак выбранного оттенка, затем ритуал MIEL.']),
      item(60, 100, false,
        ['Manucure russe + gainage gel coloré + Rituel miel S / M', 'Gainage en gel teinté sur ongles naturels courts à mi-longs : renfort et couleur, longueur conservée. Rituel miel inclus.'],
        ['Russian manicure + tinted gel overlay + MIEL ritual S / M', 'Tinted gel overlay on short to medium natural nails: strength and colour, length kept. MIEL ritual included.'],
        ['Русский маникюр + укрепление цветным гелем + ритуал MIEL S / M', 'Укрепление цветным гелем коротких и средних натуральных ногтей: прочность и цвет, длина сохраняется. Ритуал MIEL включён.']),
      item(70, 115, false,
        ['Manucure russe + gainage gel coloré + Rituel miel L', 'Renfort en gel teinté sur ongles naturels longs, adapté à leur forme. Rituel miel inclus.'],
        ['Russian manicure + tinted gel overlay + MIEL ritual L', 'Tinted gel overlay on long natural nails, adapted to their shape. MIEL ritual included.'],
        ['Русский маникюр + укрепление цветным гелем + ритуал MIEL L', 'Укрепление цветным гелем длинных натуральных ногтей с учётом их формы. Ритуал MIEL включён.']),
      item(70, 110, false,
        ['Manucure russe + gainage gel + semi-permanent + Rituel miel S / M', 'Gainage en gel sur ongles naturels courts à mi-longs, puis semi-permanent dans la couleur de votre choix. Rituel miel inclus.'],
        ['Russian manicure + gel overlay + gel polish + MIEL ritual S / M', 'Gel overlay on short to medium natural nails, then gel polish in the colour of your choice. MIEL ritual included.'],
        ['Русский маникюр + укрепление гелем + гель-лак + ритуал MIEL S / M', 'Укрепление гелем коротких и средних натуральных ногтей, затем гель-лак выбранного цвета. Ритуал MIEL включён.']),
      item(75, 120, false,
        ['Manucure russe + gainage gel + semi-permanent + Rituel miel L', 'Mise en forme des ongles longs, renfort en gel et semi-permanent au choix, puis Rituel miel.'],
        ['Russian manicure + gel overlay + gel polish + MIEL ritual L', 'Shaping for long nails, gel overlay and gel polish of your choice, then the MIEL ritual.'],
        ['Русский маникюр + укрепление гелем + гель-лак + ритуал MIEL L', 'Форма длинных ногтей, укрепление гелем и гель-лак на выбор, затем ритуал MIEL.']),
      item(105, 125, false,
        ['Manucure russe + remplissage gel + correction d’architecture + semi-permanent + Rituel miel', 'Entretien d’une pose en gel : repousse comblée, forme et équilibre retravaillés, semi-permanent et Rituel miel inclus.'],
        ['Russian manicure + gel infill + structure correction + gel polish + MIEL ritual', 'Upkeep for an existing gel set: regrowth filled, shape and balance reworked, gel polish and MIEL ritual included.'],
        ['Русский маникюр + коррекция геля + архитектура + гель-лак + ритуал MIEL', 'Уход за гелевым покрытием: заполнение отросшей зоны, коррекция формы и баланса, гель-лак и ритуал MIEL включены.']),
      item(90, 170, false,
        ['Manucure russe + MIEL Extension Signature + Rituel miel S / M', 'Rallongement en gel court à moyen, forme adaptée à vos mains. Finition naturelle, Rituel miel inclus.'],
        ['Russian manicure + MIEL Signature extension + MIEL ritual S / M', 'Gel extension, short to medium, shaped to suit your hands. Natural finish, MIEL ritual included.'],
        ['Русский маникюр + наращивание MIEL Signature + ритуал MIEL S / M', 'Наращивание гелем, короткая и средняя длина, форма под ваши руки. Натуральный финиш, ритуал MIEL включён.']),
      item(100, 185, false,
        ['Manucure russe + MIEL Extension Signature + Rituel miel L', 'Rallongement en gel en longueur L, forme et proportions sur mesure. Finition naturelle, Rituel miel inclus.'],
        ['Russian manicure + MIEL Signature extension + MIEL ritual L', 'Gel extension in length L with a bespoke shape and proportions. Natural finish, MIEL ritual included.'],
        ['Русский маникюр + наращивание MIEL Signature + ритуал MIEL L', 'Наращивание гелем, длина L, индивидуальная форма и пропорции. Натуральный финиш, ритуал MIEL включён.']),
      item(120, 210, false,
        ['Manucure russe + MIEL Extension Couture + Rituel miel XL', 'Rallongement en gel en longueur XL, forme et architecture adaptées à vos ongles. Finition naturelle, Rituel miel inclus.'],
        ['Russian manicure + MIEL Couture extension + MIEL ritual XL', 'Gel extension in length XL, shape and structure adapted to your nails. Natural finish, MIEL ritual included.'],
        ['Русский маникюр + наращивание MIEL Couture + ритуал MIEL XL', 'Наращивание гелем, длина XL, форма и архитектура под ваши ногти. Натуральный финиш, ритуал MIEL включён.']),
      item(100, 180, false,
        ['Manucure russe + MIEL Extension Signature + Rituel miel + vernis semi-permanent S / M', 'Rallongement en gel court à moyen, semi-permanent dans la teinte de votre choix, puis Rituel miel.'],
        ['Russian manicure + MIEL Signature extension + MIEL ritual + gel polish S / M', 'Gel extension, short to medium, gel polish in the shade of your choice, then the MIEL ritual.'],
        ['Русский маникюр + наращивание MIEL Signature + ритуал MIEL + гель-лак S / M', 'Наращивание гелем, короткая и средняя длина, гель-лак выбранного оттенка, затем ритуал MIEL.']),
      item(110, 195, false,
        ['Manucure russe + MIEL Extension Signature + Rituel miel + vernis semi-permanent L', 'Rallongement en gel en longueur L, forme adaptée à vos mains et semi-permanent au choix. Rituel miel inclus.'],
        ['Russian manicure + MIEL Signature extension + MIEL ritual + gel polish L', 'Gel extension in length L, shaped to suit your hands, with gel polish of your choice. MIEL ritual included.'],
        ['Русский маникюр + наращивание MIEL Signature + ритуал MIEL + гель-лак L', 'Наращивание гелем, длина L, форма под ваши руки и гель-лак на выбор. Ритуал MIEL включён.']),
      item(140, 220, false,
        ['Manucure russe + MIEL Extension Couture + Rituel miel + vernis semi-permanent XL', 'Rallongement en gel en longueur XL, architecture sur mesure, semi-permanent de votre choix et Rituel miel.'],
        ['Russian manicure + MIEL Couture extension + MIEL ritual + gel polish XL', 'Gel extension in length XL, bespoke structure, gel polish of your choice and the MIEL ritual.'],
        ['Русский маникюр + наращивание MIEL Couture + ритуал MIEL + гель-лак XL', 'Наращивание гелем, длина XL, индивидуальная архитектура, гель-лак на выбор и ритуал MIEL.'])
    ]
  },
  {
    id: 'pedicure',
    title: { fr: 'Beauté des pieds — Master MIEL', en: 'Pedicure — Master MIEL', ru: 'Педикюр — мастер MIEL' },
    items: [
      item(40, 55, false,
        ['Beauté des pieds russe + Soin miel / sans vernis', 'Mise en forme des ongles des pieds et soin précis des cuticules, suivis du Soin miel. Finition naturelle.'],
        ['Russian pedicure + MIEL care, no polish', 'Toenails shaped and cuticles precisely cared for, followed by MIEL care. Natural finish.'],
        ['Русский педикюр + уход MIEL, без покрытия', 'Форма ногтей и тщательная обработка кутикулы, затем уход MIEL. Натуральный финиш.']),
      item(50, 65, false,
        ['Beauté des pieds russe + vernis classique', 'Mise en forme et soin des cuticules, puis vernis classique dans la teinte de votre choix.'],
        ['Russian pedicure + classic polish', 'Shaping and cuticle care, then classic polish in the shade of your choice.'],
        ['Русский педикюр + обычный лак', 'Форма и обработка кутикулы, затем обычный лак выбранного оттенка.']),
      item(45, 70, false,
        ['Beauté des pieds russe + vernis semi-permanent', 'Préparation des ongles des pieds, soin des cuticules et semi-permanent au choix.'],
        ['Russian pedicure + gel polish', 'Toenail prep, cuticle care and gel polish of your choice.'],
        ['Русский педикюр + гель-лак', 'Подготовка ногтей, обработка кутикулы и гель-лак на выбор.']),
      item(60, 75, false,
        ['Beauté des pieds russe + Soin miel + vernis classique', 'Mise en forme et soin des cuticules, Soin miel, puis vernis classique dans la teinte de votre choix.'],
        ['Russian pedicure + MIEL care + classic polish', 'Shaping and cuticle care, MIEL care, then classic polish in the shade of your choice.'],
        ['Русский педикюр + уход MIEL + обычный лак', 'Форма и обработка кутикулы, уход MIEL, затем обычный лак выбранного оттенка.']),
      item(60, 80, false,
        ['Beauté des pieds russe + Soin miel + vernis semi-permanent', 'Ongles et cuticules soignés, plante des pieds et talons travaillés selon la technique russe, masque pour les pieds, puis semi-permanent au choix.'],
        ['Russian pedicure + MIEL care + gel polish', 'Nails and cuticles cared for, soles and heels smoothed with the Russian technique, a foot mask, then gel polish of your choice.'],
        ['Русский педикюр + уход MIEL + гель-лак', 'Уход за ногтями и кутикулой, обработка стоп и пяток по русской технике, маска для ног, затем гель-лак на выбор.']),
      item(70, 80, false,
        ['Beauté des pieds russe + Soin miel + gainage gel', 'Ongles et cuticules soignés, plante des pieds et talons travaillés, masque pour les pieds, puis gainage en gel pour renforcer l’ongle naturel.'],
        ['Russian pedicure + MIEL care + gel overlay', 'Nails and cuticles cared for, soles and heels smoothed, a foot mask, then a gel overlay to strengthen the natural nail.'],
        ['Русский педикюр + уход MIEL + укрепление гелем', 'Уход за ногтями и кутикулой, обработка стоп и пяток, маска для ног, затем укрепление натурального ногтя гелем.']),
      item(80, 90, false,
        ['Beauté des pieds russe + Soin miel + gainage gel + vernis semi-permanent', 'Soin complet des pieds selon la technique russe, gainage en gel et semi-permanent au choix.'],
        ['Russian pedicure + MIEL care + gel overlay + gel polish', 'A complete Russian-technique foot treatment, gel overlay and gel polish of your choice.'],
        ['Русский педикюр + уход MIEL + укрепление гелем + гель-лак', 'Полный уход за стопами по русской технике, укрепление гелем и гель-лак на выбор.'])
    ]
  },
  {
    id: 'nail-art',
    title: { fr: 'Nail art & effets', en: 'Nail art & effects', ru: 'Нейл-арт и эффекты' },
    intro: {
      fr: [null, 'À ajouter à une prestation mains ou pieds. Pour un nail art personnalisé, envoyez-nous une photo de votre inspiration avant le rendez-vous.'],
      en: [null, 'Add these to a hand or foot treatment. For custom nail art, send us a photo of your inspiration before your appointment.'],
      ru: [null, 'Добавляются к процедуре для рук или ног. Для индивидуального дизайна пришлите нам фото-референс до визита.']
    },
    items: [
      item(20, 10, false,
        ['French mains', 'Une ligne fine au bout de l’ongle, blanche ou en couleur. En complément d’une prestation mains.'],
        ['French tips, hands', 'A fine line at the tip of the nail, in white or colour. Added to a hand treatment.'],
        ['Френч, руки', 'Тонкая линия по краю ногтя, белая или цветная. Дополнение к процедуре для рук.']),
      item(20, 10, false,
        ['French pieds', 'La finition French pour les pieds. En complément d’une prestation pieds.'],
        ['French tips, feet', 'The French finish for feet. Added to a foot treatment.'],
        ['Френч, ноги', 'Френч для ногтей на ногах. Дополнение к педикюру.']),
      item(20, 20, false,
        ['Baby boomer', 'Un dégradé doux, d’une base nude à une pointe claire. En complément de votre pose.'],
        ['Baby boomer', 'A soft fade from a nude base to a pale tip. Added to your set.'],
        ['Бэби бумер', 'Мягкий градиент от нюдовой основы к светлому краю. Дополнение к покрытию.']),
      item(15, 15, false,
        ['Effet chrome', 'Un reflet nacré ou miroir selon la poudre choisie. En complément de votre pose.'],
        ['Chrome effect', 'A pearly or mirror sheen, depending on the powder chosen. Added to your set.'],
        ['Эффект хром', 'Перламутровый или зеркальный блеск в зависимости от выбранной втирки. Дополнение к покрытию.']),
      item(15, 10, false,
        ['Effet cat eye', 'Un vernis magnétique au reflet lumineux, qui change selon l’angle.'],
        ['Cat-eye effect', 'A magnetic polish with a bright reflection that shifts with the angle.'],
        ['Эффект «кошачий глаз»', 'Магнитный гель-лак со световым бликом, меняющимся под разным углом.']),
      item(15, 10, true,
        ['Strass', 'Quelques éclats de lumière. Le prix varie selon le nombre de strass et le motif.'],
        ['Rhinestones', 'A touch of sparkle. The price depends on the number of stones and the design.'],
        ['Стразы', 'Немного блеска. Цена зависит от количества страз и дизайна.']),
      item(30, 10, true,
        ['Nail art personnalisé (par ongle)', 'Un motif sur mesure, au tarif par ongle. Envoyez-nous votre inspiration avant le rendez-vous.'],
        ['Custom nail art (per nail)', 'A bespoke design, priced per nail. Send us your inspiration before the appointment.'],
        ['Индивидуальный дизайн (за ноготь)', 'Дизайн по вашему запросу, цена за один ноготь. Пришлите референс до визита.'])
    ]
  },
  {
    id: 'deposes',
    title: { fr: 'Déposes & réparations', en: 'Removals & repairs', ru: 'Снятие и ремонт' },
    intro: {
      fr: [null, 'Vous portez déjà du semi-permanent, du gel, des capsules ou de la résine ? Choisissez la dépose adaptée à la matière en place. Un doute : envoyez-nous une photo avant de réserver.'],
      en: [null, 'Already wearing gel polish, gel, tips or acrylic? Choose the removal that matches the product on your nails. Not sure? Send us a photo before booking.'],
      ru: [null, 'Уже есть гель-лак, гель, типсы или акрил? Выберите снятие, соответствующее материалу. Сомневаетесь — пришлите фото до записи.']
    },
    items: [
      item(20, 10, false,
        ['Dépose de vernis semi-permanent', 'Retrait du semi-permanent en place. À ajouter à votre nouvelle prestation.'],
        ['Gel polish removal', 'Removal of existing gel polish. Add it to your new treatment.'],
        ['Снятие гель-лака', 'Снятие текущего гель-лака. Добавьте к новой процедуре.']),
      item(30, 15, true,
        ['Dépose de gel ou de capsules', 'Retrait d’une pose en gel ou en capsules. Pose réalisée ailleurs ? Envoyez-nous une photo avant le rendez-vous.'],
        ['Gel or tips removal', 'Removal of a gel or tips set. Done elsewhere? Send us a photo before your appointment.'],
        ['Снятие геля или типс', 'Снятие гелевого покрытия или типс. Делали в другом салоне? Пришлите фото до визита.']),
      item(30, 20, true,
        ['Dépose de résine acrylique', 'Retrait d’une pose en résine. Pour une manucure ou une nouvelle pose le même jour, réservez aussi la prestation correspondante.'],
        ['Acrylic removal', 'Removal of an acrylic set. For a manicure or a new set the same day, book that treatment too.'],
        ['Снятие акрила', 'Снятие акрилового покрытия. Для маникюра или нового покрытия в тот же день запишитесь и на эту процедуру.']),
      item(15, 5, true,
        ['Réparation d’un ongle cassé', 'Réparation d’un ongle fendu ou cassé, selon son état et la matière en place. Tarif par ongle.'],
        ['Broken nail repair', 'Repair of a split or broken nail, depending on its condition and the product in place. Priced per nail.'],
        ['Ремонт сломанного ногтя', 'Восстановление треснувшего или сломанного ногтя в зависимости от состояния и материала. Цена за ноготь.']),
      item(50, 60, false,
        ['Dépose semi-permanent + manucure russe – sans vernis', 'Retrait du semi-permanent, puis manucure russe sur ongles naturels. Sans nouvelle pose.'],
        ['Gel polish removal + Russian manicure, no polish', 'Gel polish removed, then a Russian manicure on natural nails. No new set.'],
        ['Снятие гель-лака + русский маникюр, без покрытия', 'Снятие гель-лака, затем русский маникюр на натуральных ногтях. Без нового покрытия.']),
      item(60, 65, false,
        ['Dépose gel ou capsules + manucure russe – sans vernis', 'Retrait du gel ou des capsules, puis manucure russe sur ongles naturels. Finition sans vernis.'],
        ['Gel or tips removal + Russian manicure, no polish', 'Gel or tips removed, then a Russian manicure on natural nails. No polish.'],
        ['Снятие геля или типс + русский маникюр, без покрытия', 'Снятие геля или типс, затем русский маникюр на натуральных ногтях. Без покрытия.'])
    ]
  }
];

const durationUnits = {
  fr: { h: 'h', min: 'min' },
  en: { h: 'h', min: 'min' },
  ru: { h: 'ч', min: 'мин' }
};

export function formatDuration(minutes, locale) {
  const u = durationUnits[locale];
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} ${u.min}`;
  return m ? `${h} ${u.h} ${m} ${u.min}` : `${h} ${u.h}`;
}

export function formatPrice(price, from, locale) {
  if (locale === 'en') return from ? `from €${price}` : `€${price}`;
  if (locale === 'ru') return from ? `от ${price} €` : `${price} €`;
  return from ? `à partir de ${price} €` : `${price} €`;
}
