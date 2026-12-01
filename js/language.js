
// CYBEREDU — система перевода RU / KZ

const LANGUAGE_KEY = 'cyberedu-language';

let currentLanguage = 'ru';

try {

    currentLanguage =
        localStorage.getItem(LANGUAGE_KEY) === 'kk'
            ? 'kk'
            : 'ru';

} catch {
    currentLanguage = 'ru';
}

// Получение текущего языка

export function getLanguage() {

    return currentLanguage;
}

// Сохранение выбранного языка

export function setLanguage(language) {

    currentLanguage =
        language === 'kk' ? 'kk' : 'ru';

    try {

        localStorage.setItem(
            LANGUAGE_KEY,
            currentLanguage
        );

    } catch {
        // Сайт продолжит работать без сохранения языка
    }

    document.documentElement.lang = currentLanguage;
}

// Выбор перевода

export function tr(ru, kk) {

    return getLanguage() === 'kk' ? kk : ru;
}

// Замена текста элемента

function text(selector, ru, kk) {

    const node = document.querySelector(selector);

    if (node) {
        node.textContent = tr(ru, kk);
    }
}

// Перевод главной страницы

export function initHomeLanguage(courses) {

    const buttons = document.querySelectorAll(
        '.language-switch button'
    );

    const ids = [
        'basics',
        'phishing',
        'passwords',
        'privacy',
        'internet',
        'malware'
    ];

    function translatePage() {

        const lang = getLanguage();

        document.documentElement.lang = lang;

        document.title = tr(
            'CYBEREDU — Кибербезопасность',
            'CYBEREDU — Киберқауіпсіздік'
        );

        // Навигация

        text(
            '.navigation a[href="#home"]',
            'Главная',
            'Басты бет'
        );

        text(
            '.navigation a[href="#courses"]',
            'Курсы',
            'Курстар'
        );

        text(
            '.navigation a[href="#profile"]',
            'Мой профиль',
            'Менің профилім'
        );

        document.querySelector('.navigation')
            ?.setAttribute(
                'aria-label',
                tr('Основная навигация', 'Негізгі мәзір')
            );

        document.querySelector('.language-switch')
            ?.setAttribute(
                'aria-label',
                tr('Язык сайта', 'Сайт тілі')
            );

        // Главный экран

        text(
            '.hero-content .eyebrow',
            'Образовательная платформа',
            'Білім беру платформасы'
        );

        const heading = document.querySelector(
            '.hero-content h1'
        );

        if (heading) {

            const accent = document.createElement('span');

            accent.textContent = tr(
                'начинается здесь',
                'осы жерден басталады'
            );

            heading.replaceChildren(

                document.createTextNode(
                    tr(
                        'Твоя цифровая безопасность ',
                        'Сенің цифрлық қауіпсіздігің '
                    )
                ),

                accent
            );
        }

        text(
            '.hero-content > p:not(.eyebrow)',
            'Научись распознавать интернет-мошенников, защищать свои данные и уверенно пользоваться цифровыми технологиями.',
            'Интернет алаяқтарын анықтауды, өз деректеріңді қорғауды және цифрлық технологияларды сенімді пайдалануды үйрен.'
        );

        text(
            '.hero-content .button.primary',
            'Начать обучение',
            'Оқуды бастау'
        );

        // Статистика главной страницы

        text(
            '.stats > div:nth-child(1) p',
            'Направлений',
            'Бағыт'
        );

        text(
            '.stats > div:nth-child(2) p',
            'Вопросов в программе',
            'Бағдарламадағы сұрақ'
        );

        text(
            '.stats > div:nth-child(3) p',
            'Языка обучения',
            'Оқыту тілі'
        );

        document.querySelector('.stats')
            ?.setAttribute(
                'aria-label',
                tr('Программа обучения', 'Оқу бағдарламасы')
            );

        // Каталог

        text(
            '#courses > .eyebrow',
            'Обучение',
            'Оқу'
        );

        text(
            '#courses > h2',
            'Выбери свой курс',
            'Өз курсыңды таңда'
        );

        text(
            '#courses > p:not(.eyebrow)',
            'Шесть направлений цифровой безопасности. Проверь свои знания!',
            'Цифрлық қауіпсіздіктің алты бағыты. Біліміңді тексер!'
        );

        // Перевод карточек курсов

        document.querySelectorAll(
            '#courses .course-card'
        ).forEach((card, index) => {

            const course = courses.find(
                item => item.id === ids[index]
            );

            if (!course) return;

            const title = card.querySelector('h3');
            const description = card.querySelector('p');
            const info = card.querySelector('small');

            const action = card.querySelector(
                '[data-course-action]'
            );

            if (title) {

                title.textContent =
                    course.title[lang];
            }

            if (description) {

                description.textContent =
                    course.description[lang];
            }

            if (info) {

                info.textContent = tr(
                    'Начальный · 10 вопросов',
                    'Бастапқы деңгей · 10 сұрақ'
                );
            }

            if (action) {

                action.textContent = tr(
                    'Начать обучение',
                    'Оқуды бастау'
                );
            }
        });

        // Cyber AI

        text(
            '#assistant > .eyebrow',
            'Интеллектуальный помощник',
            'Зияткерлік көмекші'
        );

        text(
            '#assistant > p:not(.eyebrow)',
            'Локальный помощник с базой знаний по кибербезопасности. В разработке.',
            'Киберқауіпсіздік бойынша білім қоры бар жергілікті көмекші. Әзірленуде.'
        );

        // Cyber Detective

        text(
            '#detective > .eyebrow',
            'Мини-игра',
            'Шағын ойын'
        );

        text(
            '#detective > p:not(.eyebrow)',
            'Научись распознавать мошеннические сообщения. В разработке.',
            'Алаяқтық хабарламаларды анықтауды үйрен. Әзірленуде.'
        );

        // Нижняя часть сайта

        text(
            '.footer p',
            'Университетский образовательный проект · 2026',
            'Университеттік білім беру жобасы · 2026'
        );

        text(
            '.footer a[href*="github.com"]',
            'Исходный код на GitHub',
            'GitHub-тағы бастапқы код'
        );

        const meta = document.querySelector(
            'meta[name="description"]'
        );

        if (meta) {

            meta.content = tr(
                'CYBEREDU — обучение цифровой безопасности.',
                'CYBEREDU — цифрлық қауіпсіздікті үйрету.'
            );
        }

        // Подсветка активного языка

        buttons.forEach(btn => {

            const buttonLanguage =
                btn.textContent.trim() === 'KZ'
                    ? 'kk'
                    : 'ru';

            btn.setAttribute(
                'aria-pressed',
                String(buttonLanguage === lang)
            );
        });
    }

    // Активация кнопок RU / KZ

    buttons.forEach(btn => {

        btn.disabled = false;

        btn.removeAttribute('title');

        btn.addEventListener('click', () => {

            const language =
                btn.textContent.trim() === 'KZ'
                    ? 'kk'
                    : 'ru';

            setLanguage(language);

            translatePage();
        });
    });

    translatePage();
}
