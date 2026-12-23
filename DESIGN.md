# ТЗ на редизайн отчёта NovaSkill

## Задача

За 30–40 секунд коммерческий директор должен понять, как начать переход к собственной команде, сколько людей потребуется на весь поток и чем проверить результат пилота. Исходные цифры и требования к сайту берём из задачи № 1 в task.md. Отмечаем допущения и отделяем цели пилота от наблюдений.

## Арт-дирекция

- Полноширинная фотообложка с живыми сценами вечерней работы отдела продаж. Тёплый боковой свет, глубокие тени, свободное поле слева для крупного белого заголовка. На телефоне сохраняем лицо героя и контраст текста.
- Свой векторный знак N со скошенными гранями, плотное начертание NovaSkill и узнаваемая иконка вкладки.
- Графит, тёплый белый и сигнальный оранжевый. Подчеркнуть ключевые цифры размером, использовать тонкие разделители, сетку и широкие поля. Сохранить читабельную кириллицу и ровные колонки цифр.

## Шесть блоков

1. Обложка с коротким решением, кнопкой «Показать рекомендацию», ручным перелистыванием фото и полосой ключевых показателей.
2. Поток за три месяца. Выбор периода обновляет показатели и выделение на графике. Отдельно показать дни запусков.
3. Вечерний пик, время ответа и доля автоматических ответов. Дать контекст о нагрузке подрядчика.
4. Воронка из 100 обращений с переключением типа, потерями по этапам и сравнением полных оплат.
5. Калькулятор смены. Ползунок меняет часы на человека и статус. Показать формулы, графики работы, резерв и ограничения в дни запуска.
6. План перехода с вечерним пилотом, ролью подрядчика и критериями проверки через 1–2 месяца.

## Движение и управление

- Плавное появление обложки, смена кадров с затуханием, лёгкий параллакс при прокрутке. Без автоматической смены фотографий.
- Закреплённая навигация с активным разделом и прогрессом чтения, мобильное меню, плавные переходы к якорям. Сохранить нативную прокрутку.
- Проявлять разделы при входе в экран, анимировать графики и смену чисел. При prefers-reduced-motion показывать результат сразу.
- Управление с клавиатуры, видимый фокус, закрытие окон по Escape и возврат фокуса. Локальные оптимизированные изображения, приоритет загрузки первого кадра.

## Приёмка

Проверить в браузере обложку, навигацию, фото, все переключатели, три состояния нагрузки и окно рекомендации. Проверить отсутствие горизонтальной прокрутки и обрезанного текста при 360 px, на планшете и десктопе. Запустить тесты расчётов, линтер и production-сборку.

## Фотоматериалы

Кадры созданы встроенным imagegen и сохранены в WebP. Запросы для воспроизведения серии приведены ниже.

### public/office-1.webp

Use case: photorealistic-natural. A single premium cinematic full bleed editorial photograph, ultra wide 2.2:1 horizontal landscape for a website cover. No text, graphics, logos, watermark, UI, or typography. Moody modern sales office at dusk. Strong composition: entire LEFT 45% is very dark charcoal out-of-focus negative space, all focus on the RIGHT third with face at x=73%, eyes at y=43%. Rich black shadows, cool slate glass reflections, real amber sunset edge light from right, streaks of warm orange bokeh in background, shot on anamorphic lens with subtle film grain and exquisite tactile detail. An intimate close-up side profile portrait of a young adult professional woman with brown hair in a loose messy bun and a few glowing flyaways, wearing a sleek matte black single-ear work headset with slim microphone boom, tiny gold hoop, charcoal shirt. She faces LEFT looking slightly downwards at her screen with a faint engaged smile. A luminous natural face with freckles, beautiful soft light and warm honey rim lighting on her hair. Frame her head and shoulders large on right, cinematic shallow DOF, hints of other people working in deep blur behind her.

### public/office-2.webp

Use case: photorealistic-natural. A single premium cinematic full bleed editorial photograph, ultra wide 2.2:1 horizontal landscape for a website cover. No text, graphics, logos, watermark, UI, or typography. Moody modern sales office at dusk. Strong composition: entire LEFT 45% is very dark charcoal out-of-focus negative space, all focus on the RIGHT third with face at x=73%, eyes at y=43%. Rich black shadows, cool slate glass reflections, real amber sunset edge light from right, streaks of warm orange bokeh in background, shot on anamorphic lens with subtle film grain and exquisite tactile detail. Candid medium shot of a young adult man with short dark curly hair wearing a charcoal sweater and thin glasses, speaking on a smartphone held to his ear facing left in profile by a tall office window overlooking a city, sunset reflecting in glass. Warm light on his face.

### public/office-3.webp

Use case: photorealistic-natural. A single premium cinematic full bleed editorial photograph, ultra wide 2.2:1 horizontal landscape for a website cover. No text, graphics, logos, watermark, UI, or typography. Moody modern sales office at dusk. Strong composition: entire LEFT 45% is very dark charcoal out-of-focus negative space, all focus on the RIGHT third with face at x=73%, eyes at y=43%. Rich black shadows, cool slate glass reflections, real amber sunset edge light from right, streaks of warm orange bokeh in background, shot on anamorphic lens with subtle film grain and exquisite tactile detail. Candid shot of two colleagues in their 30s looking at a laptop computer together in a glass meeting room on the right. Asian woman team lead in offwhite shirt leaning over a seated bearded man in black. They are engaged smiling slightly as they work, looking downward to left, intense golden hour skyline beyond.

## Второй этап

- Дать директору шесть полноэкранных слайдов с ключевыми выводами и управлением стрелками. Сохранить возможность поменять месяц, воронку и сценарий во время показа.
- Добавить общий сценарий для отчёта, презентации, ссылки и PDF. Взять за базу 48 ч на 176 контактов. Для 420 и 690 контактов оценить нагрузку пропорционально объёму, явно обозначить допущение. Сравнить выбранную смену с 9,2 менеджера подрядчика и отделить разовую подмену от постоянного резерва.
- Для воронки дать выбор этапа, анимацию перехода клиентов и конверсию между шагами.
- Добавить вторую тему, фотографии внутри разделов, анимацию знака, слов и чисел, реакцию кнопок на курсор. Синхронизировать построение графиков с прокруткой и уважать системную настройку уменьшения движения.
- Подготовить карточку ссылки с абсолютным адресом изображения для Telegram. Проверить экспорт с кириллицей, управление клавиатурой, контраст, скорость загрузки и компоновку вплоть до больших экранов.

### public/evening.webp

Use case: photorealistic-natural. A wide 2:1 single cinematic editorial photograph, a modern high-rise office at blue hour, city lights visible through glass, rich charcoal shadows, streaks of warm amber and soft orange bokeh. A candid medium wide shot of a small sales team of young adult professionals with headsets in profile at their monitors on the RIGHT HALF, viewed through subtle glass reflections. On the right at x=73% in sharp focus a man with short brown hair and glasses wearing a headset looking at a monitor. Tactile, film grain, deep contrast, low light. LEFT half near-black defocused negative space. No words, letterforms, UI, watermark, branding, logos or typography.

## Третий этап. От знака к графику

- Открыть отчёт объёмным знаком N из светящихся частиц. При прокрутке преобразовать знак в столбцы для трёх месяцев. Высоту привязать к количеству контактов, над каждым столбцом показать точное значение. Прямой переход к разделу должен показывать полностью собранный график.
- Разместить фотографии в разделах о вечернем пике и пилоте. Показать время ожидания крупным циферблатом. Связать точки в воронке с числом клиентов на этапе и подсветить места в смене по выбранному сценарию.
- Оставить нативный скролл, доступ с клавиатуры, остановку движения и статичный режим. Экономить ресурсы на телефоне и при скрытой вкладке. Данные, PDF, ссылки, презентация и переключатели должны работать без графического ускорения.
- Проверить в Chrome на разных ширинах. Целевые показатели — Lighthouse Performance от 90 на контрольном прогоне и плавность вплоть до 60 кадров в секунду на производительном устройстве.

## Четвёртый этап. От времени ответа до состава смены

- Оставить тёмную тему во всём интерактивном отчёте. На месте переключателя темы дать общую паузу анимации. Для печати сохранить светлый PDF.
- Продолжить визуальный язык обложки в четырёх сценах. На вечернем фото искры складываются в цифры медианы. В следующем блоке они заполняют ровно 64% кольца по часовой стрелке.
- В воронке каждая из ста групп частиц обозначает один контакт. При смене этапа и типа заявки должны перестраиваться только изменившиеся группы.
- В симуляторе каждая фигура обозначает менеджера. При изменении смены фигуры собираются или рассыпаются. Отдельно обозначить недостающие места, сохранить ползунок, кнопки и точное число.
- Запускать сборку при прокрутке без перехвата управления. Обратиться к данным можно и при отключённом движении. Не перерисовывать неподвижные сцены, сохранить читаемую версию без Canvas и проверить мобильную раскладку, смену сценариев и скорость загрузки.
