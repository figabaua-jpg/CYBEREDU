
const profile = document.getElementById('profile');

// Создание элементов интерфейса

function makeElement(tag, text, className = '') {
    const element = document.createElement(tag);
    element.textContent = text;

    if (className) element.className = className;

    return element;
}

function makeLink(text, href, className) {
    const link = makeElement('a', text, className);
    link.href = href;

    return link;
}

// Отображение личного кабинета

function renderProfile(title, description) {
    profile.replaceChildren(
        makeElement('p', 'Личный кабинет', 'eyebrow'),
        makeElement('h2', title),
        makeElement('p', description)
    );
}

// Подключение авторизации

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

        // Проверяем состояние аккаунта

        onAuthStateChanged(auth, user => {

            // Пользователь не авторизован

            if (!user) {
                renderProfile(
                    'Мой профиль',
                    'Войди или создай аккаунт, чтобы пользоваться личным кабинетом.'
                );

                profile.append(
                    makeLink(
                        'Войти / Регистрация',
                        'auth.html',
                        'button primary'
                    )
                );

                return;
            }

            // Пользователь подтвердил почту

            if (user.emailVerified) {
                const name = user.displayName || 'пользователь';

                renderProfile(
                    `Добро пожаловать, ${name}!`,
                    'Электронная почта: ' +
                    (user.email || 'Не указана')
                );

                profile.append(
                    makeElement(
                        'p',
                        '✓ Электронная почта подтверждена.',
                        'eyebrow'
                    )
                );

                // Карточки будущей статистики

                const grid = makeElement(
                    'div',
                    '',
                    'course-grid'
                );

                for (const [title, description] of [
                    [
                        'Пройденные курсы',
                        'Статистика пока не подключена.'
                    ],
                    [
                        'Набранные баллы',
                        'Результаты пока не подключены.'
                    ],
                    [
                        'Достижения',
                        'Система достижений в разработке.'
                    ]
                ]) {
                    const card = makeElement(
                        'article',
                        '',
                        'course-card'
                    );

                    card.append(
                        makeElement('h3', title),
                        makeElement('p', description)
                    );

                    grid.append(card);
                }

                grid.style.marginBottom = '24px';

                profile.append(
                    grid,
                    makeLink(
                        'Перейти к курсам',
                        '#courses',
                        'button primary'
                    )
                );

            } else {
                renderProfile(
                    'Подтверди электронную почту',
                    'Выйди из аккаунта, подтверди почту по ссылке в письме и войди снова.'
                );
            }

            // Кнопка выхода из аккаунта

            const logout = makeElement(
                'button',
                'Выйти из аккаунта',
                'button secondary'
            );

            logout.type = 'button';

            const status = makeElement('p', '');
            status.setAttribute('role', 'status');

            logout.addEventListener('click', async () => {
                logout.disabled = true;

                try {
                    await signOut(auth);

                } catch (error) {
                    status.textContent =
                        'Не удалось выйти. Попробуй ещё раз.';

                    logout.disabled = false;
                }
            });

            profile.append(logout, status);
        });

    } catch (error) {
        renderProfile(
            'Мой профиль',
            'Не удалось подключить авторизацию. Обнови страницу.'
        );

        console.error(
            'Profile initialization:',
            error.code || error.name
        );
    }
}

// Запуск личного кабинета

initProfile();
