
const profile = document.getElementById('profile');

// Создание элементов интерфейса

function element(tag, text, className = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;

    return node;
}

function link(text, href, className) {
    const node = element('a', text, className);
    node.href = href;

    return node;
}

// Отображение личного кабинета

function renderProfile(title, description) {
    profile.replaceChildren(
        element('p', 'Личный кабинет', 'eyebrow'),
        element('h2', title),
        element('p', description)
    );
}

// Инициализация личного кабинета

async function initProfile() {

    if (!profile) return;

    renderProfile(
        'Мой профиль',
        'Проверяем авторизацию...'
    );

    try {

        const { auth } = await import('./firebase.js');

        const { onAuthStateChanged, signOut } = await import(
            'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js'
        );

        let version = 0;

        onAuthStateChanged(auth, async user => {

            const current = ++version;

            // Пользователь не вошёл в аккаунт

            if (!user) {

                renderProfile(
                    'Мой профиль',
                    'Войди или создай аккаунт.'
                );

                profile.append(
                    link(
                        'Войти / Регистрация',
                        'auth.html',
                        'button primary'
                    )
                );

                return;
            }

            // Информация о пользователе

            if (user.emailVerified) {

                renderProfile(
                    `Добро пожаловать, ${user.displayName || 'пользователь'}!`,
                    'Электронная почта: ' +
                    (user.email || 'Не указана')
                );

                profile.append(
                    element(
                        'p',
                        '✓ Электронная почта подтверждена.',
                        'eyebrow'
                    )
                );

            } else {

                renderProfile(
                    'Подтверди электронную почту',
                    'Подтверди почту и войди снова.'
                );
            }

            // Контейнер статистики

            const grid = element('div', '', 'course-grid');

            grid.style.marginBottom = '24px';

            const status = element('p', '');

            status.setAttribute('role', 'status');

            // Выход из аккаунта

            const logout = element(
                'button',
                'Выйти из аккаунта',
                'button secondary'
            );

            logout.type = 'button';

            logout.addEventListener('click', async () => {

                logout.disabled = true;

                try {
                    await signOut(auth);

                } catch {

                    status.textContent =
                        'Не удалось выйти. Попробуй ещё раз.';

                    logout.disabled = false;
                }
            });

            if (user.emailVerified) {

                profile.append(
                    grid,
                    link(
                        'Перейти к курсам',
                        '#courses',
                        'button primary'
                    )
                );
            }

            profile.append(logout, status);

            if (!user.emailVerified) return;

            // Загрузка данных из Firestore

            status.textContent =
                'Загружаем прогресс из базы данных...';

            try {

                const {
                    loadProgress,
                    calculateStats
                } = await import('./progress.js');

                const data = await loadProgress(user);

                if (current !== version) return;

                const stats = calculateStats(data);

                // Карточки статистики

                for (const [title, value] of [

                    [
                        'Пройденные курсы',
                        `${stats.completed} / 6`
                    ],

                    [
                        'Набранные баллы',
                        `${stats.points} / 600`
                    ],

                    [
                        'Общий прогресс',
                        `${stats.percent}%`
                    ]

                ]) {

                    const card = element(
                        'article',
                        '',
                        'course-card'
                    );

                    card.append(
                        element('h3', title),
                        element('h2', value)
                    );

                    grid.append(card);
                }

                status.textContent =
                    '✓ Прогресс загружен из облака.';

            } catch (error) {

                if (current !== version) return;

                status.textContent =
                    'Не удалось загрузить прогресс. Обнови страницу.';

                console.error(
                    'Firestore:',
                    error.code || error.name
                );
            }
        });

    } catch (error) {

        renderProfile(
            'Мой профиль',
            'Не удалось подключить авторизацию. Обнови страницу.'
        );

        console.error(
            'Profile:',
            error.code || error.name
        );
    }
}

initProfile();


// Подключение образовательных курсов

async function initCourseButtons() {

    const { courses } = await import('./courses.js');

    const ids = [
        'basics',
        'phishing',
        'passwords',
        'privacy',
        'internet',
        'malware'
    ];

    document.querySelectorAll(
        '#courses .course-card'
    ).forEach((card, i) => {

        if (card.querySelector('[data-course-action]')) {
            return;
        }

        const course = courses.find(
            item => item.id === ids[i]
        );

        const action = document.createElement(
            course ? 'a' : 'p'
        );

        action.dataset.courseAction = ids[i] || '';

        action.textContent = course
            ? 'Начать обучение'
            : 'Скоро будет доступен';

        action.style.marginTop = '16px';

        if (course) {

            action.href =
                `quiz.html?course=${encodeURIComponent(course.id)}`;

            action.className = 'button primary';
        }

        card.append(action);
    });
}


initCourseButtons()

    .then(async () => {

        const { initHomeLanguage } =
            await import('./language.js');

        const { courses } =
            await import('./courses.js');

        initHomeLanguage(courses);
    })

    .catch(error => {

        console.error('Courses / Language:', error);
    });

