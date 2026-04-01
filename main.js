// Shamaal — Mobile-First JavaScript



// ─── Reveal on scroll ─────────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
});

const revealSelectors = [
    '.reveal', '.reveal-up', '.reveal-fade',
    '.reveal-left', '.reveal-right', '.reveal-card'
];

document.querySelectorAll(revealSelectors.join(', ')).forEach(el => {
    revealObserver.observe(el);
});

// ─── Счётчик статистики ───────────────────────────────────────────
function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutExpo
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = Math.round(eased * target);
        el.textContent = current + suffix;
        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target);
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-val[data-target]').forEach(el => {
    statsObserver.observe(el);
});

// ─── Форма обратной связи ─────────────────────────────────────────
const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const formSuccess = document.getElementById('formSuccess');

form?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('formName')?.value;
    const phone = document.getElementById('formPhone')?.value;

    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.7';
    submitText.textContent = 'Перенаправление в WhatsApp...';

    // Формируем сообщение
    const message = `Привет! Меня зовут ${name}. Хочу протестировать систему Shamaal. Мой телефон: ${phone}`;
    const waUrl = `https://wa.me/996508522560?text=${encodeURIComponent(message)}`;

    // Симуляция готовности и переход
    setTimeout(() => {
        window.open(waUrl, '_blank');
        
        // Показываем успех локально
        form.classList.add('hide');
        formSuccess.classList.add('show');
        
        // Возвращаем кнопку если пользователь вернется
        submitBtn.disabled = false;
        submitBtn.style.opacity = '1';
        submitText.textContent = translations[initialLang]['cta-btn'] || 'Протестировать систему';
    }, 800);
});

// ─── Глобальный вертикальный скролл мышкой (Drag-to-scroll) ─────────
let globalDragging = false;
let globalStartY, globalScrollTop;

window.addEventListener('mousedown', (e) => {
    // Игнорируем на интерактивных элементах и уже существующих каруселях
    if (e.target.closest('button, a, input, .card-carousel, .preview-scroll, .scroll-btn')) return;
    
    globalDragging = true;
    globalStartY = e.pageY;
    globalScrollTop = window.scrollY;
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
}, { passive: false });

window.addEventListener('mousemove', (e) => {
    if (!globalDragging) return;
    e.preventDefault();
    const y = e.pageY;
    const walk = (y - globalStartY) * 1.2; 
    window.scrollTo(0, globalScrollTop - walk);
});

window.addEventListener('mouseup', () => {
    if (!globalDragging) return;
    globalDragging = false;
    document.body.style.cursor = 'default';
    document.body.style.userSelect = '';
});

window.addEventListener('mouseleave', () => {
    if (!globalDragging) return;
    globalDragging = false;
    document.body.style.cursor = 'default';
    document.body.style.userSelect = '';
});



// ─── Carousel Mouse Drag & Wheel ───────────────────────────────────
function initCarouselDrag(selector) {
    const carousels = document.querySelectorAll(selector);
    
    carousels.forEach(slider => {
        let isDown = false;
        let startX;
        let scrollLeft;

        slider.addEventListener('mousedown', (e) => {
            isDown = true;
            slider.style.cursor = 'grabbing';
            slider.style.userSelect = 'none'; 
            slider.style.scrollSnapType = 'none'; 
            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        });

        slider.addEventListener('mouseleave', () => {
            if (!isDown) return;
            isDown = false;
            slider.style.cursor = 'grab';
            slider.style.userSelect = '';
            slider.style.scrollSnapType = 'x mandatory';
        });

        slider.addEventListener('mouseup', () => {
            if (!isDown) return;
            isDown = false;
            slider.style.cursor = 'grab';
            slider.style.userSelect = '';
            slider.style.scrollSnapType = 'x mandatory';
        });

        slider.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - slider.offsetLeft;
            const walk = (x - startX) * 2; 
            slider.scrollLeft = scrollLeft - walk;
        });

        // Отключаем перетаскивание картинок (чтобы не мешало скроллу)
        slider.querySelectorAll('img').forEach(img => {
            img.addEventListener('dragstart', (e) => e.preventDefault());
        });

        slider.addEventListener('wheel', (e) => {
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                slider.scrollLeft += e.deltaY;
            }
        });
    });
}

initCarouselDrag('.card-carousel');
initCarouselDrag('.preview-scroll');

// ─── Haptic feedback при нажатии кнопок (мобильный) ──────────────
document.querySelectorAll('.btn, .audience-card, .benefit-card').forEach(el => {
    el.addEventListener('touchstart', () => {
        if ('vibrate' in navigator) navigator.vibrate(8);
    }, { passive: true });
});

// ─── Параллакс шаров на destkop ───────────────────────────────────
if (window.matchMedia('(min-width: 768px) and (pointer: fine)').matches) {
    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;
        document.querySelectorAll('.orb').forEach((orb, i) => {
            const factor = (i + 1) * 0.4;
            orb.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
        });
    });
}

// ─── ROLE SWITCHER (VISUAL CARD CAROUSEL) ──────────────────────
const roleCards = document.querySelectorAll('.role-card');
const roleContainers = document.querySelectorAll('.role-container');

roleCards.forEach((card) => {
    card.addEventListener('click', () => {
        const targetRole = card.getAttribute('data-role');
        const currentActiveCard = document.querySelector('.role-card.active');
        const currentActiveContainer = document.querySelector('.role-container.active');

        if (currentActiveCard === card) return;

        // 1. Update Cards
        currentActiveCard?.classList.remove('active');
        card.classList.add('active');

        // 2. Scroll to card (for mobile horizontal scroll)
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });

        // 3. Switch Containers
        if (currentActiveContainer) {
            currentActiveContainer.style.opacity = '0';
            setTimeout(() => {
                currentActiveContainer.classList.remove('active');
                
                const targetContainer = document.getElementById(`${targetRole}Content`);
                if (targetContainer) {
                    targetContainer.classList.add('active');
                    targetContainer.style.opacity = '1';
                }
            }, 300);
        }
        
        // Haptic feedback
        if ('vibrate' in navigator) navigator.vibrate(12);
    });
});
// ─── LOCALIZATION (RU / KG) ────────────────────────────────────
const translations = {
    ru: {
        'tag-app': 'Приложение',
        'app-title': 'Всё что нужно — <span class="grad-text">в одном месте</span>',
        'app-sub': 'Используйте вкладки ниже для переключения между разделами экосистемы',
        'hero-badge': 'Будет ли доступно жителям — зависит от вас',
        'hero-title': 'Новый опыт <span class="grad-text">городских</span> поездок',
        'hero-sub': 'Система биометрической оплаты и умный контроль для современных городов.',
        'role-passenger-h3': 'Пассажир',
        'role-passenger-p': 'Для жителей города',
        'role-driver-h3': 'Водитель',
        'role-driver-p': 'Управление рейсом',
        'role-admin-h3': 'Админ',
        'role-admin-p': 'Контроль системы',
        'nav-features': 'Возможности',
        'nav-how': 'Как работает',
        'nav-stats': 'Результаты',
        'nav-contact': 'Связаться с нами',
        // Разделы
        'group-pay': 'Оплата и кошелёк',
        'feat-facepay-t': 'Face Pay', 'feat-facepay-s': 'Оплата лицом без карт и наличных',
        'feat-side-t': 'По номеру борта', 'feat-side-s': 'Оплата через номер автобуса',
        'feat-banks-t': 'Все банки КР', 'feat-banks-s': 'Пополнение с любого банка страны',
        'feat-transfers-t': 'Переводы', 'feat-transfers-s': 'Между своими картами и на ShamCard',
        'group-tariffs': 'Тарифы и проездные',
        'feat-admin-t': 'Цены из админки', 'feat-dflexible-t': 'Гибкий тариф', 'feat-dflexible-s': 'Свои цены для каждой карты: Соц, Студ, Пенс',
        'feat-dashboard-t': 'Главный Дашборд', 'feat-dashboard-s': 'Общий обзор системы на одном экране',
        // New Keys
        'feat-history-t': 'История поездок', 'feat-history-s': 'Все транзакции и расходы в одном месте',
        'feat-classic-t': 'Карта Классик', 'feat-classic-s': 'Стандартный тариф для взрослых',
        'feat-school-t': 'Карта Школьная', 'feat-school-s': 'Льготный тариф для учеников по ИНН',
        'feat-indiv-t': 'Индивидуальные цены', 'feat-indiv-s': 'Каждая карта видит только свои тарифы',
        'feat-p-passes-t': 'Проездные по карте', 'feat-p-passes-s': 'Фильтрация проездных по типу карты',
        'feat-p-filter-t': 'Умная фильтрация', 'feat-p-filter-s': 'Скрытие чужих тарифов автоматически',
        'group-cards-m': 'Управление картами',
        'feat-no-office-t': 'Без визита в офис', 'feat-no-office-s': 'Создание карт онлайн из приложения',
        'feat-by-inn-t': 'По ИНН', 'feat-by-inn-s': 'Автооткрытие школьной или взрослой карты',
        'feat-face-confirm-t': 'Face ID подтверждение', 'feat-face-confirm-s': 'Активация карт через биометрию',
        'feat-soc-cards-t': 'Соц / Студ / Пенс', 'feat-soc-cards-s': 'Специальные карты с отдельными ценами',
        'group-transport': 'Транспорт и маршруты',
        'feat-live-map-t': 'Живая карта', 'feat-live-map-s': 'Автобусы в реальном времени на карте',
        'feat-schedule-t': 'График работы', 'feat-schedule-s': 'Расписание всех маршрутов города',
        'feat-stops-t': 'Остановки на карте', 'feat-stops-s': 'Все остановки отображены на карте',
        'feat-objects-t': 'Городские объекты', 'feat-objects-s': 'Школы, больницы, рынки и др. на карте',
        'feat-lost-found-t': 'Бюро находок', 'feat-lost-found-s': 'Поиск потерянных вещей в транспорте',
        'feat-complaints-t': 'Жалобы', 'feat-complaints-s': 'Быстрая обратная связь о сервисе',
        'group-custom': 'Персонализация',
        'feat-langs-t': '3 языка', 'feat-langs-s': 'Кыргызча · Русский · English',
        'feat-themes-t': '11 тем оформления', 'feat-themes-s': 'Настройте внешний вид под себя',
        'feat-face-t': 'Вход по Face ID', 'feat-face-s': 'Безопасный вход в аккаунт биометрией',
        'feat-one-t': '1 лицо = 1 карта', 'feat-one-s': 'Умная защита: одно лицо — одна карта',
        'feat-design-t': 'Яркий дизайн', 'feat-design-s': 'Современный интерфейс с плавной анимацией',
        'feat-session-t': 'Защита сессии', 'feat-session-s': 'Автовыход при входе с другого устройства для вашей безопасности',
        'hint-passenger': '📱 Пассажирское приложение: <b>Android & iOS</b>',
        'hint-driver': '🚐 Водительское приложение: <b>Android</b>',
        'hint-admin': '🖥️ Админка: <b>Android & Windows</b>',
        'hero-p-title': 'Пассажир', 'hero-p-sub': 'Android & iOS',
        'hero-d-title': 'Водитель', 'hero-d-sub': 'Android',
        'hero-a-title': 'Админ', 'hero-a-sub': 'Android & Windows',
        // Driver App
        'group-driver-app': 'Приложение водителя',
        'feat-d-pin-t': 'Вход по ПИН-коду', 'feat-d-pin-s': 'Быстрый доступ к смене через код',
        'feat-d-facepay-t': 'Прием Face Pay', 'feat-d-facepay-s': 'Автоматический прием оплаты по лицу',
        'feat-d-bio-t': 'Биометрическая верификация', 'feat-d-bio-s': 'Проверка подлинности карт онлайн',
        'feat-d-side-t': 'Оплата по борту', 'feat-d-side-s': 'Контроль оплат по коду автобуса',
        'feat-d-types-t': 'Индикация типов карт', 'feat-d-types-s': 'Звуки и цвета для разных категорий',
        'feat-d-shift-t': 'Контроль смен', 'feat-d-shift-s': 'Начало и конец смены в приложении',
        'feat-d-log-t': 'Журнал поездок', 'feat-d-log-s': 'Все рейсы цифровой записью',
        'feat-d-stat-t': 'Статистика смены', 'feat-d-stat-s': 'Кол-во пассажиров и выручка за рейс',
        'feat-d-who-t': 'Кто оплатил?', 'feat-d-who-s': 'Фото, имя и тип карты пассажира',
        'feat-d-gps-t': 'Передача GPS', 'feat-d-gps-s': 'Трансляция расположения на карту',
        // Admin Panel
        'group-admin-panel': 'Панель администратора',
        'feat-a-monitor-t': 'Live-мониторинг', 'feat-a-monitor-s': 'Живая карта всего автопарка в реал-тайме',
        'feat-a-routes-t': 'Управление маршрутами', 'feat-a-routes-s': 'Создание, правка и удаление маршрутов',
        'feat-a-tariffs-t': 'Конструктор тарифов', 'feat-a-tariffs-s': 'Полный контроль цен для каждой карты',
        'feat-a-flex-t': 'Гибкий тариф', 'feat-a-flex-s': 'Свои цены для каждой карты: Соц, Студ, Пенс',
        'tag-how': 'Механизм',
        'how-title': 'Как работает <span class="grad-text">Shamaal</span>?',
        'step-1-t': 'Сбор данных', 'step-1-s': 'GPS-трекеры фиксируют поездку в реальном времени.',
        'step-2-t': 'Облачная обработка', 'step-2-s': 'Сервер анализирует потоки данных автоматически.',
        'step-3-t': 'Мгновенный результат', 'step-3-s': 'Пассажир видит транспорт, администрация — прозрачную отчетность, а водитель — детализированный план смены.',
        'tag-stats': 'Результаты',
        'stats-title': 'Цифры, которые <span class="grad-text">говорят сами</span>',
        // Admin Features More
        'feat-admin-face-t': 'Центр Face Pay', 'feat-admin-face-s': 'Контроль базы и истории оплат лицом',
        'feat-admin-log-t': 'Журнал посещаемости', 'feat-admin-log-s': 'Цифровой учет смен и выходов водителей',
        'feat-admin-vcard-t': 'Виртуальные карты', 'feat-admin-vcard-s': 'Выпуск Соц, Студ и Пенс карт по ИНН',
        'feat-admin-lost-t': 'Бюро находок', 'feat-admin-lost-s': 'База найденных вещей в транспорте',
        'feat-admin-stats-t': 'Аналитика 360°', 'feat-admin-stats-s': 'Полная прозрачность финансов города',
        'feat-admin-feed-t': 'Обратная связь', 'feat-admin-feed-s': 'Модерация жалоб жителей',
        'feat-admin-acc-t': 'Контроль аккаунтов', 'feat-admin-acc-s': 'Блокировка нарушителей или по запросу',
        'feat-admin-res-t': 'База ресурсов', 'feat-admin-res-s': 'Профили всех водителей и автобусов',
        'feat-admin-drep-t': 'Отчеты по водителям', 'feat-admin-drep-s': 'Статистика выручки каждого водителя',
        'feat-admin-allrep-t': 'Общий отчет', 'feat-admin-allrep-s': 'Сводная аналитика по всему городу',
        'feat-admin-supp-t': 'Поддержка Face ID', 'feat-admin-supp-s': 'Сброс биометрии при проблемах',
        'feat-admin-pass-t': 'Контроль проездных', 'feat-admin-pass-s': 'Управление абонементами по каждой карте',
        'feat-admin-week-t': 'График на неделю', 'feat-admin-week-s': 'Создание расписания водителей',
        'feat-admin-main-t': 'Главный Дашборд', 'feat-admin-main-s': 'Статистика, запросы и отчеты на одном экране',
        // New Keys RU
        'stat-1-n': 'Рост доходов города', 'stat-1-d': 'Устранение теневого оборота наличных',
        'stat-2-n': 'Полный контроль', 'stat-2-d': 'Мониторинг каждой единицы транспорта',
        'stat-3-n': 'Прозрачность данных', 'stat-3-d': 'Каждая транзакция в системе',
        'stat-4-n': 'Время верификации', 'stat-4-d': 'Биометрическое распознавание',
        'tag-gov': 'Для власти',
        'gov-title': 'Почему <span class="grad-text">выбирают нас?</span>',
        'ben-1-t': 'Прозрачная экономика', 'ben-1-s': 'Автоматизация сбора выручки и полное исключение человеческого фактора.',
        'ben-2-t': 'Сервис нового уровня', 'ben-2-s': 'Комфортные поездки и современная оплата делают город привлекательным для жизни.',
        'ben-3-t': 'Статус «Умный Город»', 'ben-3-s': 'Повышение рейтинга региона через цифровые технологии.',
        'ben-4-t': 'Полный контроль', 'ben-4-s': 'Каждая копейка учтена. Каждый автобус на карте. Реальная власть.',
        'cta-tag': 'Начать сейчас',
        'cta-title': 'Готовы трансформировать <span class="grad-text">свой город</span>?',
        'cta-sub': 'Оставьте контакт — мы предоставим доступ для тестирования системы и подготовим предложение для вашего города.',
        'cta-btn': 'Протестировать систему',
        'form-name-p': 'Ваше имя и должность',
        'form-success-t': 'Заявка получена!',
        'form-success-s': 'Мы свяжемся с вами в WhatsApp для организации доступа к системе.',
        'form-phone-p': 'Телефон',
        'footer-sub': 'Транспортная экосистема',
        'footer-copy': '© 2026 Shamaal Transport Technologies. Все права защищены.'
    },
    kg: {
        'tag-app': 'Тиркеме',
        'app-title': 'Керектүүнүн баары — <span class="grad-text">бир жерде</span>',
        'app-sub': 'Экосистеманын бөлүмдөрүн которуу үчүн төмөнкү өтмөктөрдү колдонуңуз',
        'hero-badge': 'Жашоочуларга жеткиликтүү болобу — сизден көз каранды',
        'hero-title': 'Шаардык жүрүүнүн <span class="grad-text">жаңы</span> деңгээли',
        'hero-sub': 'Заманбап шаарлар үчүн биометрикалык төлөм жана акылдуу көзөмөл системасы.',
        'role-passenger-h3': 'Жүргүнчү',
        'role-passenger-p': 'Шаар тургундары үчүн',
        'role-driver-h3': 'Айдоочу',
        'role-driver-p': 'Рейсти башкаруу',
        'role-admin-h3': 'Админ',
        'role-admin-p': 'Системалык көзөмөл',
        'nav-features': 'Мүмкүнчүлүктөр',
        'nav-how': 'Кантип иштейт',
        'nav-stats': 'Жыйынтыктар',
        'nav-contact': 'Биз менен байланышуу',
        // Разделы
        'group-pay': 'Төлөм жана капчык',
        'feat-facepay-t': 'Face Pay', 'feat-facepay-s': 'Картасыз жана накталай акчасыз бет менен төлөө',
        'feat-side-t': 'Борт номери боюнча', 'feat-side-s': 'Автобус номери аркылуу төлөө',
        'feat-banks-t': 'КР бардык банктары', 'feat-banks-s': 'Өлкөнүн каалаган банкынан толуктоо',
        'feat-transfers-t': 'Которуулар', 'feat-transfers-s': 'Өз карталарыңыздын ортосунда жана ShamCardʼка',
        'group-tariffs': 'Тарифтер жана жол билети',
        'feat-admin-t': 'Админден баалар', 'feat-dflexible-t': 'Ийилчээк тариф', 'feat-dflexible-s': 'Ар бир карта үчүн өз баасы: Соц, Студ, Пенс',
        'feat-dashboard-t': 'Башкы Дашборд', 'feat-dashboard-s': 'Системанын жалпы көрүнүшү бир экранда',
        // New Keys KG
        'feat-history-t': 'Жүрүү тарыхы', 'feat-history-s': 'Бардык транзакциялар бир жерде',
        'feat-classic-t': 'Классик картасы', 'feat-classic-s': 'Чоңдор үчүн стандарттуу тариф',
        'feat-school-t': 'Мектеп картасы', 'feat-school-s': 'Окуучулар үчүн ПИН боюнча жеңилдик',
        'feat-indiv-t': 'Жеке баалар', 'feat-indiv-s': 'Ар бир карта өз тарифтерин гана көрөт',
        'feat-p-passes-t': 'Жол жүрүү билеттери', 'feat-p-passes-s': 'Билеттер картанын түрүнө жараша',
        'feat-p-filter-t': 'Акылдуу фильтрация', 'feat-p-filter-s': 'Башка тарифтерди автоматтык жашыруу',
        'group-cards-m': 'Карталарды башкаруу',
        'feat-no-office-t': 'Офиске барбастан', 'feat-no-office-s': 'Карталарды тиркемеден онлайн түзүү',
        'feat-by-inn-t': 'ИНН боюнча', 'feat-by-inn-s': 'Мектеп же чоңдор картасын автоматтык ачуу',
        'feat-face-confirm-t': 'Face ID тастыктоо', 'feat-face-confirm-s': 'Биометрика аркылуу активдештирүү',
        'feat-soc-cards-t': 'Соц / Студ / Пенс', 'feat-soc-cards-s': 'Өзүнчө баалары бар атайын карталар',
        'group-transport': 'Транспорт жана маршруттар',
        'feat-live-map-t': 'Тирүү карта', 'feat-live-map-s': 'Автобустар картада реалдуу убакытта',
        'feat-schedule-t': 'Жумуш графиги', 'feat-schedule-s': 'Бардык маршруттардын расписаниеси',
        'feat-stops-t': 'Аялдамалар картада', 'feat-stops-s': 'Бардык аялдамалар картада көрсөтүлгөн',
        'feat-objects-t': 'Шаардык объектилер', 'feat-objects-s': 'Мектептер, ооруканалар, базарлар ж.б.',
        'feat-lost-found-t': 'Табылган буюмдар', 'feat-lost-found-s': 'Жоголгон буюмдарды издөө бюросу',
        'feat-complaints-t': 'Жалоо-арыздар', 'feat-complaints-s': 'Сервистин сапаты боюнча тез байланыш',
        'group-custom': 'Персоналдаштыруу',
        'feat-langs-t': '3 тил', 'feat-langs-s': 'Кыргызча · Орусча · Англисче',
        'feat-themes-t': '11 жасалгалоо темасы', 'feat-themes-s': 'Сырткы көрүнүшүн өзүңүзгө ылайыкташтырыңыз',
        'feat-face-t': 'Face ID менен кирүү', 'feat-face-s': 'Биометрика менен аккаунтка коопсуз кирүү',
        'feat-one-t': '1 бет = 1 карта', 'feat-one-s': 'Акылдуу коргоо: бир бет — бир карта',
        'feat-design-t': 'Жаркын дизайн', 'feat-design-s': 'Жагымдуу интерфейс жана жылмакай анимация',
        'feat-session-t': 'Сессияны коргоо', 'feat-session-s': 'Жаңы аппараттан киргенде эскисинен автоматтык чыгуу',
        'hint-passenger': '📱 Жүргүнчү тиркемеси: <b>Android & iOS</b>',
        'hint-driver': '🚐 Айдоочу тиркемеси: <b>Android</b>',
        'hint-admin': '🖥️ Админка: <b>Android & Windows</b>',
        'hero-p-title': 'Жүргүнчү', 'hero-p-sub': 'Android & iOS',
        'hero-d-title': 'Айдоочу', 'hero-d-sub': 'Android',
        'hero-a-title': 'Админ', 'hero-a-sub': 'Android & Windows',
        // Driver App KG
        'group-driver-app': 'Айдоочунун тиркемеси',
        'feat-d-pin-t': 'ПИН-код менен кирүү', 'feat-d-pin-s': 'Код аркылуу сменага тез кирүү',
        'feat-d-facepay-t': 'Face Pay кабыл алуу', 'feat-d-facepay-s': 'Бет түзүлүшү боюнча төлөмдү автоматтык кабыл алуу',
        'feat-d-bio-t': 'Биометрикалык верификация', 'feat-d-bio-s': 'Карталардын түпнускалыгын онлайн текшерүү',
        'feat-d-side-t': 'Борт номери боюнча төлөө', 'feat-d-side-s': 'Автобустун коду боюнча төлөмдөрдү көзөмөлдөө',
        'feat-d-types-t': 'Карталардын түрлөрүн көрсөтүү', 'feat-d-types-s': 'Ар кандай категориялар үчүн үндөр жана түстөр',
        'feat-d-shift-t': 'Сменаларды көзөмөлдөө', 'feat-d-shift-s': 'Сменанын башталышы жана аякташы тиркемеде',
        'feat-d-log-t': 'Жүрүү журналы', 'feat-d-log-s': 'Бардык каттамдар санариптик жазууда',
        'feat-d-stat-t': 'Смена статистикасы', 'feat-d-stat-s': 'Жüргүнчүлөрдүн саны жана киреше',
        'feat-d-who-t': 'Ким төлөдү?', 'feat-d-who-s': 'Жүргүнчүнүн сүрөтү, аты жана картасынын түрү',
        'feat-d-gps-t': 'GPS берүү', 'feat-d-gps-s': 'Жайгашкан жерди картага трансляциялоо',
        // Admin Panel KG
        'group-admin-panel': 'Администратордун панели',
        'feat-a-monitor-t': 'Live-мониторинг', 'feat-a-monitor-s': 'Автопарктын тирүү картасы реал-таймда',
        'feat-a-routes-t': 'Маршруттарды башкаруу', 'feat-a-routes-s': 'Маршруттарды түзүү, оңдоо жана өчүрүү',
        'feat-a-tariffs-t': 'Тариф конструктору', 'feat-a-tariffs-s': 'Бааларды толук көзөмөлдөө',
        'feat-a-flex-t': 'Ийилчээк тариф', 'feat-a-flex-s': 'Ар бир карта үчүн өз баасы: Соц, Студ, Пенс',
        'tag-how': 'Механизм',
        'how-title': '<span class="grad-text">Shamaal</span> кантип иштейт?',
        'step-1-t': 'Маалымат топтоо', 'step-1-s': 'GPS-трекерлер ар бир жүрүүнү белгилейт.',
        'step-2-t': 'Булуттук иштетүү', 'step-2-s': 'Сервер маалыматтарды автоматтык түрдө талдайт.',
        'step-3-t': 'Ыкчам жыйынтык', 'step-3-s': 'Жүргүнчү транспортту көрөт, администрация — ачык отчеттуулукту, ал эми айдоочу — сменанын толук планын алат.',
        'tag-stats': 'Жыйынтыктар',
        'stats-title': 'Өзү эле <span class="grad-text">айтып турган</span> сандар',
        'stat-1-n': 'Шаардын кирешесинин өсүшү', 'stat-1-d': 'Накталай акчанын көмүскө жүгүртүүсүн жоюу',
        'stat-2-n': 'Толук көзөмөл', 'stat-2-d': 'Ар бир транспорт бирдигин көзөмөлдөө',
        'stat-3-n': 'Маалыматтардын ачыктыгы', 'stat-3-d': 'Системадагы ар бир транзакция',
        'stat-4-n': 'Верификация убактысы', 'stat-4-d': 'Биометрикалык таануу',
        'tag-gov': 'Бийлик үчүн',
        'gov-title': 'Бизди эмне үчүн <span class="grad-text">тандашат?</span>',
        'ben-1-t': 'Ачык экономика', 'ben-1-s': 'Кирешени автоматташтыруу жана адамдык каталарды жоюу.',
        'ben-2-t': 'Жаңы деңгээлдеги сервис', 'ben-2-s': 'Жайлуу жүрүү жана заманбап төлөм шаарды жашоо үчүн жагымдуу кылат.',
        'ben-3-t': '«Акылдуу шаар» статусу', 'ben-3-s': 'Санариптик технологиялар аркылуу аймактын рейтингин жогорулатуу.',
        'ben-4-t': 'Толук көзөмөл', 'ben-4-s': 'Ар бир тыйын эсепте. Ар бир автобус картада. Транспорттук тармакка чыныгы бийлик.',
        'cta-tag': 'Азыр баштоо',
        'cta-title': '<span class="grad-text">Өз шаарыңызды</span> өзгөртүүгө даярсызбы?',
        'cta-sub': 'Байланыш калтырыңыз — биз сизге системаны тестирлөө үчүн мүмкүнчүлүк беребиз жана шаарыңыз үчүн сунуш даярдайбыз.',
        'cta-btn': 'Системаны тестирлөө',
        'form-name-p': 'Сиздин атыңыз жана кызматыңыз',
        'form-success-t': 'Өтүнмө кабыл алынды!',
        'form-success-s': 'Биз сиз менен WhatsApp аркылку байланышып, системага кирүү мүмкүнчүлүгүн уюштурабыз.',
        'form-phone-p': 'Телефон',
        'footer-sub': 'Транспорттук экосистема',
        'footer-copy': '© 2026 Shamaal Transport Technologies. Бардык укуктар корголгон.',
        // Admin Features More KG
        'feat-admin-face-t': 'Face Pay борбору', 'feat-admin-face-s': 'Биометрикалык базаны жана тарыхты көзөмөлдөө',
        'feat-admin-log-t': 'Журнал', 'feat-admin-log-s': 'Сменаларды жана айдоочуларды санариптик эсепке алуу',
        'feat-admin-vcard-t': 'Виртуалдык карталар', 'feat-admin-vcard-s': 'ИНН боюнча Соц, Студ карталарын чыгаруу',
        'feat-admin-lost-t': 'Табылган буюмдар', 'feat-admin-lost-s': 'Транспорттогу табылган буюмдардын базасы',
        'feat-admin-stats-t': '360° Аналитика', 'feat-admin-stats-s': 'Шаардык финансылардын толук ачыктыгы',
        'feat-admin-feed-t': 'Кайтарым байланыш', 'feat-admin-feed-s': 'Жашоочулардын арыздарын модерациялоо',
        'feat-admin-acc-t': 'Аккаунттарды көзөмөлдөө', 'feat-admin-acc-s': 'Бузуучуларды блоктоо же өчүрүү',
        'feat-admin-res-t': 'Ресурстар базасы', 'feat-admin-res-s': 'Айдоочулардын жана автобустардын профилдери',
        'feat-admin-drep-t': 'Айдоочулар боюнча отчет', 'feat-admin-drep-s': 'Ар бир айдоочунун киреше статистикасы',
        'feat-admin-allrep-t': 'Жалпы отчет', 'feat-admin-allrep-s': 'Шаар боюнча жыйынтык аналитика',
        'feat-admin-supp-t': 'Face ID колдоо', 'feat-admin-supp-s': 'Көйгөй жаралса биометриканы баштапкы абалга келтирүү',
        'feat-admin-pass-t': 'Билеттерди көзөмөлдөө', 'feat-admin-pass-s': 'Ар бир карта боюнча абонементтерди башкаруу',
        'feat-admin-week-t': 'Апталык график', 'feat-admin-week-s': 'Айдоочулардын чыгуу расписаниесин түзүү',
        'feat-admin-main-t': 'Башкы Дашборд', 'feat-admin-main-s': 'Статистика жана отчеттор бир экранда'
    }
};

const langBtns = document.querySelectorAll('.lang-btn');

function setLanguage(lang) {
    // 1. Update Buttons Styling
    langBtns.forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });

    // 2. Automate Translation for data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang][key]) {
            el.innerHTML = translations[lang][key];
        }
    });

    // Translate Placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[lang][key]) {
            el.placeholder = translations[lang][key];
        }
    });

    // 3. Manual Updates for special cases
    const heroBadge = document.querySelector('.hero-badge');
    if (heroBadge) {
        heroBadge.childNodes[heroBadge.childNodes.length - 1].textContent = ` ${translations[lang]['hero-badge']}`;
    }
    
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) heroTitle.innerHTML = translations[lang]['hero-title'];

    const heroSub = document.querySelector('.hero-sub');
    if (heroSub) heroSub.textContent = translations[lang]['hero-sub'];

    const passCard = document.querySelector('.role-card[data-role="passenger"]');
    if (passCard) {
        passCard.querySelector('h3').textContent = translations[lang]['role-passenger-h3'];
        passCard.querySelector('p').textContent = translations[lang]['role-passenger-p'];
    }
    const drivCard = document.querySelector('.role-card[data-role="driver"]');
    if (drivCard) {
        drivCard.querySelector('h3').textContent = translations[lang]['role-driver-h3'];
        drivCard.querySelector('p').textContent = translations[lang]['role-driver-p'];
    }
    const admCard = document.querySelector('.role-card[data-role="admin"]');
    if (admCard) {
        admCard.querySelector('h3').textContent = translations[lang]['role-admin-h3'];
        admCard.querySelector('p').textContent = translations[lang]['role-admin-p'];
    }

    const navLinks = document.querySelectorAll('.mobile-link');
    if (navLinks.length >= 4) {
        navLinks[0].textContent = translations[lang]['nav-features'];
        navLinks[1].textContent = translations[lang]['nav-how'];
        navLinks[2].textContent = translations[lang]['nav-stats'];
        navLinks[3].textContent = translations[lang]['nav-contact'];
    }
    
    localStorage.setItem('shamaal_lang', lang);
    
    // Re-initialize Lucide Icons for translated/new elements
    if (window.lucide) {
        lucide.createIcons();
    }
}

// Initial load
const initialLang = localStorage.getItem('shamaal_lang') || 'ru';
setLanguage(initialLang);

// Re-init on load for static elements
if (window.lucide) lucide.createIcons();

langBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setLanguage(btn.getAttribute('data-lang'));
    });
});

// ─── DRAG TO SCROLL (Мышка как на мобильном) ──────────────────────
function initDragScroll(selector) {
    const containers = document.querySelectorAll(selector);
    
    containers.forEach(slider => {
        let isDown = false;
        let startX;
        let scrollLeft;

        slider.addEventListener('mousedown', (e) => {
            isDown = true;
            slider.classList.add('active-drag');
            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        });

        slider.addEventListener('mouseleave', () => {
            isDown = false;
            slider.classList.remove('active-drag');
        });

        slider.addEventListener('mouseup', () => {
            isDown = false;
            slider.classList.remove('active-drag');
        });

        slider.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - slider.offsetLeft;
            const walk = (x - startX) * 2; // Speed
            slider.scrollLeft = scrollLeft - walk;
        });
    });
}

// Инициализация для всех каруселей
initDragScroll('.preview-scroll');
initDragScroll('.card-carousel');

// ─── SCROLL CONTROLS ───────────────────────────────────────────
const scrollUp = document.getElementById('scrollUp');
const scrollDown = document.getElementById('scrollDown');

scrollUp?.addEventListener('click', () => {
    window.scrollBy({ top: -900, behavior: 'smooth' });
});

scrollDown?.addEventListener('click', () => {
    window.scrollBy({ top: 900, behavior: 'smooth' });
});

// Hide/Show Up button depending on scroll position
window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
        scrollUp.style.opacity = '1';
        scrollUp.style.pointerEvents = 'all';
        scrollUp.style.transform = 'translateY(0)';
    } else {
        scrollUp.style.opacity = '0';
        scrollUp.style.pointerEvents = 'none';
        scrollUp.style.transform = 'translateY(10px)';
    }
});

// ─── EDGE GLOW COLOR SHIFT ───────────────────────────────────────
const edgeGlowColors = ['#2dd4ff', '#a855f7', '#ec4899', '#f59e0b', '#10b981'];

window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const s = window.scrollY;
    const p = Math.max(0, Math.min(1, s / (h || 1)));
    
    const index = Math.min(Math.floor(p * edgeGlowColors.length), edgeGlowColors.length - 1);
    document.documentElement.style.setProperty('--glow-color', edgeGlowColors[index]);
}, { passive: true });
