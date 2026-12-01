
// CYBEREDU — система достижений

function el(tag, text = '', className = '') {

    const node = document.createElement(tag);

    node.textContent = text;
    node.className = className;

    return node;
}


// Создание панели достижений

export function renderAchievements(data, stats, tr) {

    const ids = [
        'basics',
        'phishing',
        'passwords',
        'privacy',
        'internet',
        'malware'
    ];

    const perfect = ids.some(
        id => data.courseResults?.[id]?.bestScore === 10
    );

    const detectiveScore =

        Number.isInteger(data.detectiveBestScore) &&
        data.detectiveBestScore >= 0 &&
        data.detectiveBestScore <= 10

            ? data.detectiveBestScore
            : 0;


    // Список достижений

    const achievements = [

        {
            icon: '👣',

            title: tr(
                'Первый шаг',
                'Алғашқы қадам'
            ),

            description: tr(
                'Пройди первый курс',
                'Алғашқы курсты аяқта'
            ),

            unlocked: stats.completed >= 1
        },

        {
            icon: '🎯',

            title: tr(
                'Без ошибок',
                'Қатесіз'
            ),

            description: tr(
                'Получи 100 баллов за курс',
                'Бір курстан 100 ұпай жина'
            ),

            unlocked: perfect
        },

        {
            icon: '🛡️',

            title: tr(
                'Киберзащитник',
                'Киберқорғаушы'
            ),

            description: tr(
                'Пройди три курса',
                'Үш курсты аяқта'
            ),

            unlocked: stats.completed >= 3
        },

        {
            icon: '🎓',

            title: tr(
                'Киберэксперт',
                'Киберсарапшы'
            ),

            description: tr(
                'Пройди все шесть курсов',
                'Алты курстың бәрін аяқта'
            ),

            unlocked: stats.completed === 6
        },

        {
            icon: '🕵️',

            title: tr(
                'Цифровой детектив',
                'Цифрлық детектив'
            ),

            description: tr(
                'Набери 80 баллов в Cyber Detective',
                'Cyber Detective ойынында 80 ұпай жина'
            ),

            unlocked:
                data.detectivePlayed === true &&
                detectiveScore >= 8
        },

        {
            icon: '👑',

            title: tr(
                'Легенда CYBEREDU',
                'CYBEREDU аңызы'
            ),

            description: tr(
                'Набери 600 баллов за курсы',
                'Курстардан 600 ұпай жина'
            ),

            unlocked: stats.points === 600
        }

    ];


    // Количество открытых достижений

    const unlockedCount = achievements.filter(
        item => item.unlocked
    ).length;


    // Создание интерфейса

    const panel = el(
        'div',
        '',
        'achievements-panel'
    );

    const header = el(
        'div',
        '',
        'achievements-header'
    );

    header.append(

        el(
            'h3',
            tr(
                'Мои достижения',
                'Менің жетістіктерім'
            )
        ),

        el(
            'span',
            `${unlockedCount} / ${achievements.length}`,
            'achievements-counter'
        )
    );


    // Полоса прогресса

    const progress = el(
        'progress',
        '',
        'achievements-progress'
    );

    progress.max = achievements.length;
    progress.value = unlockedCount;

    progress.setAttribute(
        'aria-label',
        tr(
            'Прогресс достижений',
            'Жетістіктер барысы'
        )
    );


    // Карточки наград

    const grid = el(
        'div',
        '',
        'achievements-grid'
    );

    for (const item of achievements) {

        const card = el(

            'article',

            '',

            item.unlocked

                ? 'achievement-card unlocked'

                : 'achievement-card locked'
        );

        card.append(

            el(
                'div',
                item.icon,
                'achievement-icon'
            ),

            el(
                'h4',
                item.title
            ),

            el(
                'p',
                item.description
            ),

            el(
                'span',

                item.unlocked

                    ? tr(
                        '✓ Получено',
                        '✓ Алынды'
                    )

                    : tr(
                        '🔒 Закрыто',
                        '🔒 Жабық'
                    ),

                'achievement-status'
            )
        );

        grid.append(card);
    }


    // Лучший результат Cyber Detective

    const detective = el(
        'div',
        '',
        'detective-record'
    );

    const info = el('div');

    info.append(

        el(
            'h4',
            tr(
                '🏆 Рекорд Cyber Detective',
                '🏆 Cyber Detective рекорды'
            )
        ),

        el(
            'p',

            data.detectivePlayed === true

                ? tr(
                    'Лучший сохранённый результат',
                    'Сақталған үздік нәтиже'
                )

                : tr(
                    'Ты ещё не завершил игру',
                    'Ойынды әлі аяқтамадың'
                )
        )
    );

    const record = el(

        'strong',

        data.detectivePlayed === true

            ? `${detectiveScore * 10} / 100`

            : '—',

        'record-score'
    );

    detective.append(info, record);


    // Объединение элементов

    panel.append(

        header,
        progress,
        grid,
        detective
    );

    return panel;
}
