
import { auth } from './firebase.js';
import { courses } from './courses.js';
import { saveCourseResult } from './progress.js';
import { getLanguage, tr } from './language.js';

import {
    onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

const root = document.getElementById('quiz-root');

const lang = getLanguage();

document.documentElement.lang = lang;

document.title = tr(
    'Тестирование — CYBEREDU',
    'Тестілеу — CYBEREDU'
);

// Перевод верхнего меню

const backLink = document.querySelector(
    '.quiz-header > a:last-child'
);

if (backLink) {

    backLink.textContent = tr(
        '← К каталогу',
        '← Каталогқа қайту'
    );
}

// Получение курса

const courseId = new URLSearchParams(
    location.search
).get('course');

const course = courses.find(
    item => item.id === courseId
);

let user = null;
let session = 0;
let index = 0;
let score = 0;


// Создание элементов

function el(tag, text = '', className = '') {

    const node = document.createElement(tag);

    node.textContent = text;
    node.className = className;

    return node;
}


function button(
    text,
    action,
    className = 'button primary'
) {

    const node = el('button', text, className);

    node.type = 'button';
    node.addEventListener('click', action);

    return node;
}


function link(
    text,
    href,
    className = 'button secondary'
) {

    const node = el('a', text, className);

    node.href = href;

    return node;
}


// Отображение сообщений

function showMessage(title, text, href, label) {

    root.replaceChildren(

        el('h1', title),
        el('p', text),
        link(label, href)
    );
}


// Начало тестирования

function start() {

    index = 0;
    score = 0;

    renderQuestion();
}


// Отображение вопросов

function renderQuestion() {

    const question = course.questions[index];

    const total = course.questions.length;

    let answered = false;

    const counter = el(
        'p',
        tr(
            `Вопрос ${index + 1} из ${total}`,
            `${total} сұрақтың ${index + 1}-сұрағы`
        ),
        'eyebrow'
    );

    const points = el(
        'p',
        tr(
            `Баллы: ${score * 10}`,
            `Ұпай: ${score * 10}`
        )
    );

    const bar = el(
        'progress',
        '',
        'quiz-progress'
    );

    bar.max = total;
    bar.value = index;

    bar.setAttribute(
        'aria-label',
        tr('Прогресс теста', 'Тест барысы')
    );

    const heading = el(
        'h2',
        question.question[lang]
    );

    heading.tabIndex = -1;

    const options = el(
        'div',
        '',
        'quiz-options'
    );

    const feedback = el(
        'p',
        '',
        'quiz-feedback'
    );

    feedback.setAttribute('role', 'status');


    // Кнопка следующего вопроса

    const next = button(

        index + 1 === total

            ? tr(
                'Показать результат',
                'Нәтижені көрсету'
            )

            : tr(
                'Следующий вопрос',
                'Келесі сұрақ'
            ),

        () => {

            if (!answered) return;

            next.disabled = true;

            index++;

            if (index === total) {

                renderResult();

            } else {

                renderQuestion();
            }
        }
    );

    next.hidden = true;


    // Варианты ответов

    question.options.forEach((option, i) => {

        options.append(

            button(

                `${'ABCD'[i]}. ${option[lang]}`,

                () => {

                    if (answered) return;

                    answered = true;

                    const correct =
                        i === question.correctIndex;

                    if (correct) score++;

                    // Блокировка повторного ответа

                    [...options.children].forEach(
                        (node, j) => {

                            node.disabled = true;

                            if (j === question.correctIndex) {

                                node.classList.add('correct');

                            } else if (j === i) {

                                node.classList.add('wrong');
                            }
                        }
                    );

                    points.textContent = tr(
                        `Баллы: ${score * 10}`,
                        `Ұпай: ${score * 10}`
                    );

                    bar.value = index + 1;

                    feedback.classList.add(
                        correct ? 'correct' : 'wrong'
                    );

                    const correctAnswer =
                        question.options[
                            question.correctIndex
                        ][lang];

                    feedback.textContent =

                        (
                            correct

                                ? tr(
                                    'Правильно! +10 баллов. ',
                                    'Дұрыс! +10 ұпай. '
                                )

                                : tr(
                                    'Неправильно. ',
                                    'Қате жауап. '
                                )
                        )

                        + tr(
                            `Верный ответ: ${correctAnswer}. `,
                            `Дұрыс жауап: ${correctAnswer}. `
                        )

                        + question.explanation[lang];

                    next.hidden = false;
                },

                'quiz-option'
            )
        );
    });


    root.replaceChildren(

        el('h1', course.title[lang]),

        counter,
        points,
        bar,
        heading,
        options,
        feedback,
        next
    );

    heading.focus();
}


// Итоговый результат

function renderResult() {

    const total = course.questions.length;

    const passed = score >= 7;

    const finalScore = score;
    const owner = user;
    const current = session;

    const status = el(
        'p',
        '',
        'quiz-feedback'
    );

    status.setAttribute('role', 'status');

    const repeat = button(

        tr(
            'Пройти ещё раз',
            'Қайта өту'
        ),

        start,

        'button secondary'
    );

    const retry = button(

        tr(
            'Повторить сохранение',
            'Қайта сақтау'
        ),

        save
    );

    const profile = link(

        tr(
            'Мой профиль',
            'Менің профилім'
        ),

        'index.html#profile'
    );

    retry.hidden = true;

    root.replaceChildren(

        el(
            'p',
            tr(
                'Результат теста',
                'Тест нәтижесі'
            ),
            'eyebrow'
        ),

        el(
            'h1',
            passed

                ? tr(
                    'Курс пройден!',
                    'Курс сәтті аяқталды!'
                )

                : tr(
                    'Попробуй ещё раз',
                    'Қайта байқап көр'
                )
        ),

        el(
            'p',
            tr(
                `Правильных ответов: ${score} из ${total}`,
                `Дұрыс жауаптар: ${score} / ${total}`
            )
        ),

        el(
            'p',
            tr(
                `Баллы: ${score * 10} / ${total * 10}`,
                `Ұпай: ${score * 10} / ${total * 10}`
            ),
            'quiz-score'
        ),

        el(
            'p',
            tr(
                'Для прохождения курса нужно минимум 7 правильных ответов.',
                'Курстан өту үшін кемінде 7 сұраққа дұрыс жауап беру қажет.'
            )
        ),

        status,
        retry,
        repeat,
        profile
    );


    // Сохранение результата в Firestore

    async function save() {

        retry.disabled = true;
        repeat.disabled = true;

        profile.hidden = true;

        status.className = 'quiz-feedback';

        status.textContent = tr(
            'Сохраняем результат в облаке...',
            'Нәтижені бұлтта сақтап жатырмыз...'
        );

        try {

            const best = await saveCourseResult(
                owner,
                course.id,
                finalScore
            );

            if (current !== session) return;

            status.classList.add('correct');

            status.textContent = tr(

                `Результат сохранён. Лучший результат: ${best * 10} баллов.`,

                `Нәтиже сақталды. Үздік нәтиже: ${best * 10} ұпай.`
            );

            retry.hidden = true;

        } catch (error) {

            if (current !== session) return;

            status.classList.add('wrong');

            status.textContent = tr(

                'Не удалось сохранить результат. Проверь интернет и повтори сохранение.',

                'Нәтижені сақтау мүмкін болмады. Интернетті тексеріп, қайта сақтап көр.'
            );

            retry.hidden = false;

            console.error(
                'Quiz save:',
                error.code || error.name
            );

        } finally {

            if (current === session) {

                retry.disabled = false;
                repeat.disabled = false;
                profile.hidden = false;
            }
        }
    }

    save();
}


// Сообщение при загрузке

root.replaceChildren(

    el(
        'h1',
        tr(
            'Загрузка курса...',
            'Курс жүктелуде...'
        )
    ),

    el(
        'p',
        tr(
            'Проверяем авторизацию.',
            'Аккаунтты тексеріп жатырмыз.'
        )
    )
);


// Проверка авторизации

onAuthStateChanged(auth, account => {

    session++;

    user = account;

    if (!course || course.questions.length !== 10) {

        showMessage(

            tr(
                'Курс недоступен',
                'Курс қолжетімсіз'
            ),

            tr(
                'Выбери доступный курс.',
                'Қолжетімді курсты таңда.'
            ),

            'index.html#courses',

            tr(
                'К каталогу',
                'Каталогқа қайту'
            )
        );

    } else if (!user?.emailVerified) {

        showMessage(

            tr(
                'Войди в аккаунт',
                'Аккаунтқа кір'
            ),

            tr(
                'Для прохождения теста подтверди почту и войди.',
                'Тесттен өту үшін электрондық поштаңды растап, аккаунтқа кір.'
            ),

            'auth.html',

            tr(
                'Войти / Регистрация',
                'Кіру / Тіркелу'
            )
        );

    } else {

        root.replaceChildren(

            el('h1', course.title[lang]),

            el('p', course.description[lang]),

            el(
                'p',
                tr(
                    '10 вопросов · 100 баллов · Проходной балл 70%',
                    '10 сұрақ · 100 ұпай · Өту шегі 70%'
                )
            ),

            button(

                tr(
                    'Начать тест',
                    'Тестті бастау'
                ),

                start
            )
        );
    }

}, () => {

    session++;
    user = null;

    showMessage(

        tr(
            'Ошибка авторизации',
            'Авторизация қатесі'
        ),

        tr(
            'Обнови страницу или войди снова.',
            'Бетті жаңарт немесе аккаунтқа қайта кір.'
        ),

        'auth.html',

        tr(
            'К авторизации',
            'Кіру бетіне өту'
        )
    );
});
