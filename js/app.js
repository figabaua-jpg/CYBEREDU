
// CYBEREDU — главная страница и личный кабинет

const profile = document.getElementById('profile');


// Создание элементов интерфейса

function element(tag, text = '', className = '') {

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


// Подключение образовательных курсов

function initCourseButtons(courses, tr) {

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

            ? tr(
                'Начать обучение',
                'Оқуды бастау'
            )

            : tr(
                'Скоро будет доступен',
                'Жақында қолжетімді болады'
            );

        action.style.marginTop = '16px';

        if (course) {

            action.href =
                `quiz.html?course=${encodeURIComponent(course.id)}`;

            action.className = 'button primary';
        }

        card.append(action);
    });
}


// Личный кабинет

async function initProfile(language) {

    if (!profile) return;

    const { tr } = language;

    let version = 0;

    let currentUser = null;
    let authReady = false;


    // Отображение заголовка профиля

    function renderProfile(title, description) {

        profile.replaceChildren(

            element(
                'p',
                tr(
                    'Личный кабинет',
                    'Жеке кабинет'
                ),
                'eyebrow'
            ),

            element('h2', title),

            element('p', description)
        );
    }


    function renderLoading() {

        renderProfile(

            tr(
                'Мой профиль',
                'Менің профилім'
            ),

            tr(
                'Проверяем авторизацию...',
                'Аккаунтты тексеріп жатырмыз...'
            )
        );
    }

    renderLoading();

    try {

        const { auth } =
            await import('./firebase.js');

        const {
            onAuthStateChanged,
            signOut
        } = await import(
            'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js'
        );


        // Отображение аккаунта

        async function renderAccount(user) {

            const current = ++version;


            // Пользователь не авторизован

            if (!user) {

                renderProfile(

                    tr(
                        'Мой профиль',
                        'Менің профилім'
                    ),

                    tr(
                        'Войди или создай аккаунт.',
                        'Аккаунтқа кір немесе тіркел.'
                    )
                );

                profile.append(

                    link(

                        tr(
                            'Войти / Регистрация',
                            'Кіру / Тіркелу'
                        ),

                        'auth.html',

                        'button primary'
                    )
                );

                return;
            }


            // Подтверждённый аккаунт

            if (user.emailVerified) {

                const name = user.displayName || tr(
                    'пользователь',
                    'пайдаланушы'
                );

                renderProfile(

                    tr(
                        `Добро пожаловать, ${name}!`,
                        `Қош келдің, ${name}!`
                    ),

                    tr(
                        'Электронная почта: ',
                        'Электрондық пошта: '
                    ) +

                    (user.email || tr(
                        'Не указана',
                        'Көрсетілмеген'
                    ))
                );

                profile.append(

                    element(

                        'p',

                        tr(
                            '✓ Электронная почта подтверждена.',
                            '✓ Электрондық пошта расталды.'
                        ),

                        'eyebrow'
                    )
                );

            } else {

                renderProfile(

                    tr(
                        'Подтверди электронную почту',
                        'Электрондық поштаңды раста'
                    ),

                    tr(
                        'Подтверди почту и войди снова.',
                        'Поштаңды растап, аккаунтқа қайта кір.'
                    )
                );
            }


            // Карточки статистики

            const grid = element(
                'div',
                '',
                'course-grid'
            );

            grid.style.marginBottom = '24px';

            const status = element('p');

            status.setAttribute('role', 'status');


            // Выход из аккаунта

            const logout = element(

                'button',

                tr(
                    'Выйти из аккаунта',
                    'Аккаунттан шығу'
                ),

                'button secondary'
            );

            logout.type = 'button';

            logout.addEventListener(
                'click',
                async () => {

                    logout.disabled = true;

                    try {

                        await signOut(auth);

                    } catch {

                        if (current !== version) return;

                        status.textContent = tr(

                            'Не удалось выйти. Попробуй ещё раз.',

                            'Аккаунттан шығу мүмкін болмады. Қайта байқап көр.'
                        );

                        logout.disabled = false;
                    }
                }
            );


            // Кнопка перехода к курсам

            if (user.emailVerified) {

                profile.append(

                    grid,

                    link(

                        tr(
                            'Перейти к курсам',
                            'Курстарға өту'
                        ),

                        '#courses',

                        'button primary'
                    )
                );
            }

            profile.append(logout, status);

            if (!user.emailVerified) return;


            // Получение данных из Firestore

            status.textContent = tr(

                'Загружаем прогресс из базы данных...',

                'Оқу нәтижелері деректер қорынан жүктелуде...'
            );

            try {

                const {
                    loadProgress,
                    calculateStats
                } = await import('./progress.js');

                
// Подключение системы достижений

const { renderAchievements } =
    await import('./achievements.js');

// Загрузка прогресса пользователя

const data = await loadProgress(user);

if (current !== version) return;

const stats = calculateStats(data);

// Отображение достижений

grid.after(
    renderAchievements(data, stats, tr)
);



                // Вывод статистики

                const cards = [

                    [
                        tr(
                            'Пройденные курсы',
                            'Аяқталған курстар'
                        ),

                        `${stats.completed} / 6`
                    ],

                    [
                        tr(
                            'Набранные баллы',
                            'Жиналған ұпайлар'
                        ),

                        `${stats.points} / 600`
                    ],

                    [
                        tr(
                            'Общий прогресс',
                            'Жалпы ілгерілеу'
                        ),

                        `${stats.percent}%`
                    ]
                ];

                for (const [title, value] of cards) {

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

                status.textContent = tr(

                    '✓ Прогресс загружен из облака.',

                    '✓ Оқу нәтижелері бұлттан жүктелді.'
                );

            } catch (error) {

                if (current !== version) return;

                status.textContent = tr(

                    'Не удалось загрузить прогресс. Обнови страницу.',

                    'Оқу нәтижелерін жүктеу мүмкін болмады. Бетті жаңарт.'
                );

                console.error(
                    'Firestore:',
                    error.code || error.name
                );
            }
        }


        // Отслеживание авторизации

        onAuthStateChanged(auth, user => {

            currentUser = user;
            authReady = true;

            renderAccount(user);

        }, error => {

            version++;
            authReady = false;

            renderProfile(

                tr(
                    'Мой профиль',
                    'Менің профилім'
                ),

                tr(
                    'Ошибка авторизации. Обнови страницу.',
                    'Авторизация қатесі. Бетті жаңарт.'
                )
            );

            console.error('Auth:', error.code);
        });


        // Обновление профиля при переключении языка

        document.querySelectorAll(
            '.language-switch button'
        ).forEach(button => {

            button.addEventListener('click', () => {

                if (authReady) {

                    renderAccount(currentUser);

                } else {

                    renderLoading();
                }
            });
        });

    } catch (error) {

        renderProfile(

            tr(
                'Мой профиль',
                'Менің профилім'
            ),

            tr(

                'Не удалось подключить авторизацию. Обнови страницу.',

                'Авторизацияны қосу мүмкін болмады. Бетті жаңарт.'
            )
        );

        console.error(
            'Profile:',
            error.code || error.name
        );
    }
}


// Запуск главной страницы

async function initApp() {

    const language =
        await import('./language.js');

    const { courses } =
        await import('./courses.js');

    // Создание кнопок курсов

    initCourseButtons(
        courses,
        language.tr
    );

    // Подключение русского и казахского языков

    
language.initHomeLanguage(courses);

// Подключение Cyber AI

try {

    const { initAssistant } =
        await import('./assistant.js');

    initAssistant(language);

} catch (error) {

    console.error('Cyber AI:', error);
}


    // Запуск личного кабинета

    
// Подключение Cyber Detective

try {

    const { initDetective } =
        await import('./detective.js');

    initDetective(language);

} catch (error) {

    console.error('Cyber Detective:', error);
}

// Запуск личного кабинета

await initProfile(language);

}


initApp().catch(error => {

    console.error('CYBEREDU:', error);
});
