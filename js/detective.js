
// CYBEREDU — Cyber Detective

import { auth } from './firebase.js';

import {
    saveDetectiveResult
} from './progress.js';


// База игровых ситуаций

const cases = [

    {
        icon: '📩',
        title: [
            'Сообщение из банка',
            'Банктен келген хабарлама'
        ],
        story: [
            'Неизвестный номер сообщает, что твоя карта заблокирована, и требует назвать код из SMS.',
            'Белгісіз нөмір картаңның бұғатталғанын хабарлап, SMS кодын айтуды талап етеді.'
        ],
        safe: false,
        explanation: [
            'Это признаки мошенничества. Никому не сообщай коды подтверждения банковских операций.',
            'Бұл алаяқтық белгілері. Банк операцияларын растау кодтарын ешкімге берме.'
        ]
    },

    {
        icon: '🔄',
        title: [
            'Обновление системы',
            'Жүйені жаңарту'
        ],
        story: [
            'Ты открываешь настройки Windows и устанавливаешь официальное обновление безопасности.',
            'Windows баптауларын ашып, ресми қауіпсіздік жаңартуын орнатасың.'
        ],
        safe: true,
        explanation: [
            'Официальные обновления помогают устранять уязвимости операционной системы.',
            'Ресми жаңартулар операциялық жүйенің осалдықтарын жоюға көмектеседі.'
        ]
    },

    {
        icon: '🎁',
        title: [
            'Неожиданный выигрыш',
            'Күтпеген ұтыс'
        ],
        story: [
            'Тебе обещают новый iPhone, если ты оплатишь комиссию и отправишь данные банковской карты.',
            'Комиссия төлеп, банк картаңның деректерін жіберсең, жаңа iPhone беруге уәде етеді.'
        ],
        safe: false,
        explanation: [
            'Неожиданный выигрыш с требованием оплаты — распространённая схема мошенничества.',
            'Алдын ала төлем талап етілетін күтпеген ұтыс — кең таралған алаяқтық тәсілі.'
        ]
    },

    {
        icon: '🔐',
        title: [
            'Защита аккаунта',
            'Аккаунтты қорғау'
        ],
        story: [
            'Ты самостоятельно включаешь двухфакторную аутентификацию в настройках своего аккаунта.',
            'Аккаунтыңның баптауларында екі факторлы аутентификацияны өзің қосасың.'
        ],
        safe: true,
        explanation: [
            'Двухфакторная аутентификация обеспечивает дополнительный уровень защиты аккаунта.',
            'Екі факторлы аутентификация аккаунтты қосымша қорғауды қамтамасыз етеді.'
        ]
    },

    {
        icon: '💾',
        title: [
            'Неизвестная флешка',
            'Белгісіз флеш-жинақтауыш'
        ],
        story: [
            'Ты находишь флешку на улице и решаешь подключить её к своему ноутбуку.',
            'Көшеден флеш-жинақтауыш тауып, оны ноутбугыңа қосуды шешесің.'
        ],
        safe: false,
        explanation: [
            'Неизвестные USB-устройства могут содержать вредоносные программы.',
            'Белгісіз USB құрылғыларында зиянды бағдарламалар болуы мүмкін.'
        ]
    },

    {
        icon: '☁️',
        title: [
            'Резервная копия',
            'Сақтық көшірме'
        ],
        story: [
            'Ты создаёшь резервную копию важных документов на защищённом внешнем диске и отключаешь его.',
            'Маңызды құжаттардың сақтық көшірмесін қорғалған сыртқы дискіге жасап, оны ажыратасың.'
        ],
        safe: true,
        explanation: [
            'Отдельная резервная копия помогает восстановить данные после поломки или заражения.',
            'Бөлек сақтық көшірме құрылғы бұзылғанда немесе вирус жұққанда деректерді қалпына келтіруге көмектеседі.'
        ]
    },

    {
        icon: '📶',
        title: [
            'Бесплатный Wi-Fi',
            'Тегін Wi-Fi'
        ],
        story: [
            'Неизвестная открытая Wi-Fi-сеть требует ввести данные банковской карты для подключения.',
            'Белгісіз ашық Wi-Fi желісі қосылу үшін банк картасының деректерін енгізуді талап етеді.'
        ],
        safe: false,
        explanation: [
            'Не передавай банковские данные через подозрительные страницы подключения к Wi-Fi.',
            'Күмәнді Wi-Fi қосылу беттері арқылы банк деректерін жіберме.'
        ]
    },

    {
        icon: '🔑',
        title: [
            'Надёжные пароли',
            'Сенімді құпиясөздер'
        ],
        story: [
            'Ты используешь проверенный менеджер паролей и создаёшь отдельный длинный пароль для каждого сайта.',
            'Сенімді құпиясөз менеджерін қолданып, әр сайтқа бөлек ұзын құпиясөз жасайсың.'
        ],
        safe: true,
        explanation: [
            'Уникальные пароли уменьшают риск взлома нескольких аккаунтов при одной утечке.',
            'Бірегей құпиясөздер бір дерек таралған кезде бірнеше аккаунттың бұзылу қаупін азайтады.'
        ]
    },

    {
        icon: '⚠️',
        title: [
            'Опасный сайт',
            'Қауіпті сайт'
        ],
        story: [
            'Браузер предупреждает об ошибке сертификата, но ты игнорируешь предупреждение и вводишь пароль.',
            'Браузер сертификат қатесі туралы ескертеді, бірақ сен ескертуді елемей, құпиясөзді енгізесің.'
        ],
        safe: false,
        explanation: [
            'Не игнорируй предупреждения сертификата. Сначала проверь безопасность соединения.',
            'Сертификат ескертулерін елемей өтпе. Алдымен қосылым қауіпсіздігін тексер.'
        ]
    },

    {
        icon: '🛡️',
        title: [
            'Проверка отправителя',
            'Жіберушіні тексеру'
        ],
        story: [
            'Получив подозрительное сообщение от друга с просьбой перевести деньги, ты звонишь ему по знакомому номеру для проверки.',
            'Досыңнан ақша аудару туралы күмәнді хабарлама алғанда, тексеру үшін оның өзің білетін нөміріне қоңырау шаласың.'
        ],
        safe: true,
        explanation: [
            'Независимая проверка помогает обнаружить мошенничество, даже если аккаунт знакомого человека взломан.',
            'Тәуелсіз тексеру таныс адамның аккаунты бұзылған жағдайда да алаяқтықты анықтауға көмектеседі.'
        ]
    }

];


// Создание HTML-элементов

function el(tag, text = '', className = '') {

    const node = document.createElement(tag);

    node.textContent = text;
    node.className = className;

    return node;
}


// Запуск игры

export function initDetective(language) {

    const root =
        document.getElementById('detective');

    if (!root) return;

    const { tr } = language;

    let stage = 'start';
    let order = [];
    let index = 0;
    let score = 0;
    let selected = null;

    let owner = null;
    let savedBest = null;
    let saveState = 'idle';


    function translated(pair) {

        return tr(pair[0], pair[1]);
    }


    function button(text, action, className) {

        const node = el(
            'button',
            text,
            className
        );

        node.type = 'button';

        node.addEventListener('click', action);

        return node;
    }


    // Начало новой игры

    function start() {

        order = [...cases];

        // Перемешиваем ситуации

        for (let i = order.length - 1; i > 0; i--) {

            const j = Math.floor(
                Math.random() * (i + 1)
            );

            [order[i], order[j]] =
                [order[j], order[i]];
        }

        index = 0;
        score = 0;
        selected = null;
        savedBest = null;
        saveState = 'idle';

        owner = auth.currentUser?.emailVerified
            ? auth.currentUser
            : null;

        stage = 'playing';

        render();
    }


    // Обработка ответа

    function answer(value) {

        if (
            stage !== 'playing' ||
            selected !== null
        ) return;

        selected = value;

        if (value === order[index].safe) {

            score++;
        }

        render();
    }


    // Следующая ситуация

    function next() {

        if (selected === null) return;

        index++;
        selected = null;

        if (index >= order.length) {

            stage = 'result';

            render();

            save();

        } else {

            render();
        }
    }


    // Сохранение результата

    async function save() {

        if (!owner) {

            saveState = 'guest';

            render();

            return;
        }

        if (saveState === 'saving') return;

        saveState = 'saving';

        render();

        try {

            savedBest = await saveDetectiveResult(
                owner,
                score
            );

            saveState = 'saved';

        } catch (error) {

            saveState = 'error';

            console.error(
                'Detective:',
                error.code || error.name
            );
        }

        render();
    }


    // Интерфейс игры

    function render() {

        const card = el(
            'div',
            '',
            'detective-card'
        );

        root.replaceChildren(

            el(
                'p',
                tr(
                    'Интерактивная игра',
                    'Интерактивті ойын'
                ),
                'eyebrow'
            ),

            el('h2', 'Cyber Detective'),

            card
        );


        // Стартовый экран

        if (stage === 'start') {

            card.append(

                el(
                    'div',
                    '🕵️',
                    'detective-icon'
                ),

                el(
                    'h3',
                    tr(
                        'Стань цифровым детективом',
                        'Цифрлық детектив бол'
                    )
                ),

                el(
                    'p',
                    tr(
                        'Тебя ждут 10 ситуаций. Определи, какие действия безопасны, а какие представляют угрозу.',
                        'Сені 10 жағдай күтеді. Қандай әрекеттер қауіпсіз, ал қайсысы қауіп төндіретінін анықта.'
                    )
                ),

                el(
                    'p',
                    tr(
                        '10 расследований · 100 баллов',
                        '10 жағдай · 100 ұпай'
                    )
                ),

                button(
                    tr(
                        'Начать расследование',
                        'Тергеуді бастау'
                    ),
                    start,
                    'button primary'
                )
            );

            return;
        }


        // Итоговый экран

        if (stage === 'result') {

            card.append(

                el(
                    'div',
                    score >= 8 ? '🏆' : '🛡️',
                    'detective-icon'
                ),

                el(
                    'h3',
                    score >= 8

                        ? tr(
                            'Отличный детектив!',
                            'Керемет детектив!'
                        )

                        : tr(
                            'Расследование завершено!',
                            'Тергеу аяқталды!'
                        )
                ),

                el(
                    'div',
                    `${score * 10} / 100`,
                    'detective-score'
                ),

                el(
                    'p',
                    tr(
                        `Правильных ответов: ${score} из 10`,
                        `Дұрыс жауаптар: ${score} / 10`
                    )
                )
            );

            const status = el('p');

            status.setAttribute('role', 'status');

            if (saveState === 'saving') {

                status.textContent = tr(
                    'Сохраняем результат...',
                    'Нәтиже сақталуда...'
                );

            } else if (saveState === 'saved') {

                status.textContent = tr(

                    `✓ Результат сохранён. Рекорд: ${savedBest * 10} баллов.`,

                    `✓ Нәтиже сақталды. Үздік нәтиже: ${savedBest * 10} ұпай.`
                );

            } else if (saveState === 'guest') {

                status.textContent = tr(

                    'Гостевой режим. Войди в аккаунт перед новой игрой, чтобы сохранить результат.',

                    'Қонақ режимі. Нәтижені сақтау үшін жаңа ойын алдында аккаунтқа кір.'
                );

            } else if (saveState === 'error') {

                status.textContent = tr(

                    'Не удалось сохранить результат. Проверь интернет и аккаунт.',

                    'Нәтижені сақтау мүмкін болмады. Интернет пен аккаунтты тексер.'
                );
            }

            card.append(status);

            if (saveState === 'error') {

                card.append(

                    button(
                        tr(
                            'Повторить сохранение',
                            'Қайта сақтау'
                        ),
                        save,
                        'button secondary'
                    )
                );
            }

            const repeat = button(

                tr(
                    'Играть снова',
                    'Қайта ойнау'
                ),

                start,

                'button primary'
            );

            repeat.disabled =
                saveState === 'saving';

            card.append(repeat);

            return;
        }


        // Игровая ситуация

        const item = order[index];

        const top = el(
            'div',
            '',
            'detective-top'
        );

        top.append(

            el(
                'span',
                tr(
                    `Дело № ${index + 1} / 10`,
                    `№ ${index + 1} жағдай / 10`
                )
            ),

            el(
                'span',
                tr(
                    `${score * 10} баллов`,
                    `${score * 10} ұпай`
                )
            )
        );


        // Полоса прогресса

        const progress = el(
            'progress',
            '',
            'detective-progress'
        );

        progress.max = 10;

        progress.value =
            index + (selected !== null ? 1 : 0);

        progress.setAttribute(
            'aria-label',
            tr('Прогресс игры', 'Ойын барысы')
        );


        // Карточка расследования

        const situation = el(
            'div',
            '',
            'detective-case'
        );

        situation.append(

            el(
                'div',
                item.icon,
                'detective-icon'
            ),

            el(
                'h3',
                translated(item.title)
            ),

            el(
                'p',
                translated(item.story)
            )
        );


        // Кнопки ответов

        const actions = el(
            'div',
            '',
            'detective-actions'
        );

        const safe = button(

            tr(
                '✓ Безопасно',
                '✓ Қауіпсіз'
            ),

            () => answer(true),

            'detective-safe'
        );

        const danger = button(

            tr(
                '⚠ Опасно',
                '⚠ Қауіпті'
            ),

            () => answer(false),

            'detective-danger'
        );

        safe.disabled = selected !== null;
        danger.disabled = selected !== null;

        actions.append(safe, danger);

        card.append(

            top,
            progress,
            situation,

            el(
                'h3',
                tr(
                    'Оцени ситуацию',
                    'Жағдайды бағала'
                )
            ),

            actions
        );


        // Объяснение ответа

        if (selected !== null) {

            const correct =
                selected === item.safe;

            const feedback = el(
                'div',
                '',
                correct
                    ? 'detective-feedback correct'
                    : 'detective-feedback wrong'
            );

            feedback.setAttribute(
                'role',
                'status'
            );

            feedback.append(

                el(
                    'strong',
                    correct

                        ? tr(
                            'Правильно! +10 баллов',
                            'Дұрыс! +10 ұпай'
                        )

                        : tr(
                            'Неправильный ответ',
                            'Қате жауап'
                        )
                ),

                el(
                    'p',
                    translated(item.explanation)
                )
            );

            card.append(

                feedback,

                button(

                    index === 9

                        ? tr(
                            'Показать результат',
                            'Нәтижені көрсету'
                        )

                        : tr(
                            'Следующее дело',
                            'Келесі жағдай'
                        ),

                    next,

                    'button primary'
                )
            );
        }
    }


    // Перевод игры без потери прогресса

    document.querySelectorAll(
        '.language-switch button'
    ).forEach(btn => {

        btn.addEventListener('click', render);
    });

    render();
}
