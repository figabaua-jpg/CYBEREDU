
import { auth } from './firebase.js';
import { courses } from './courses.js';
import { saveCourseResult } from './progress.js';

import {
    onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

const root = document.getElementById('quiz-root');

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

// Вывод сообщения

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

// Отображение вопроса

function renderQuestion() {

    const question = course.questions[index];
    const total = course.questions.length;

    let answered = false;

    const counter = el(
        'p',
        `Вопрос ${index + 1} из ${total}`,
        'eyebrow'
    );

    const points = el(
        'p',
        `Баллы: ${score * 10}`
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
        'Прогресс теста'
    );

    const heading = el(
        'h2',
        question.question.ru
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

    // Следующий вопрос

    const next = button(

        index + 1 === total
            ? 'Показать результат'
            : 'Следующий вопрос',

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

                `${'ABCD'[i]}. ${option.ru}`,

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

                    points.textContent =
                        `Баллы: ${score * 10}`;

                    bar.value = index + 1;

                    feedback.classList.add(
                        correct ? 'correct' : 'wrong'
                    );

                    feedback.textContent =

                        (
                            correct
                                ? 'Правильно! +10 баллов. '
                                : 'Неправильно. '
                        ) +

                        `Верный ответ: ${question.options[question.correctIndex].ru}. ` +

                        question.explanation.ru;

                    next.hidden = false;
                },

                'quiz-option'
            )
        );
    });

    root.replaceChildren(

        el('h1', course.title.ru),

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
        'Пройти ещё раз',
        start,
        'button secondary'
    );

    const retry = button(
        'Повторить сохранение',
        save
    );

    const profile = link(
        'Мой профиль',
        'index.html#profile'
    );

    retry.hidden = true;

    root.replaceChildren(

        el('p', 'Результат теста', 'eyebrow'),

        el(
            'h1',
            passed
                ? 'Курс пройден!'
                : 'Попробуй ещё раз'
        ),

        el(
            'p',
            `Правильных ответов: ${score} из ${total}`
        ),

        el(
            'p',
            `Баллы: ${score * 10} / ${total * 10}`,
            'quiz-score'
        ),

        el(
            'p',
            'Для прохождения курса нужно минимум 7 правильных ответов.'
        ),

        status,
        retry,
        repeat,
        profile
    );

    // Сохранение результата

    async function save() {

        retry.disabled = true;
        repeat.disabled = true;

        status.className = 'quiz-feedback';

        status.textContent =
            'Сохраняем результат в облаке...';

        try {

            const best = await saveCourseResult(
                owner,
                course.id,
                finalScore
            );

            if (current !== session) return;

            status.classList.add('correct');

            status.textContent =
                `Результат сохранён. Лучший результат: ${best * 10} баллов.`;

            retry.hidden = true;

        } catch (error) {

            if (current !== session) return;

            status.classList.add('wrong');

            status.textContent =
                'Не удалось сохранить результат. Проверь интернет и повтори сохранение.';

            retry.hidden = false;

            console.error(
                'Quiz save:',
                error.code || error.name
            );

        } finally {

            if (current === session) {

                retry.disabled = false;
                repeat.disabled = false;
            }
        }
    }

    save();
}

// Проверка авторизации

onAuthStateChanged(auth, account => {

    session++;
    user = account;

    if (!course || course.questions.length !== 10) {

        showMessage(
            'Курс недоступен',
            'Выбери доступный курс.',
            'index.html#courses',
            'К каталогу'
        );

    } else if (!user?.emailVerified) {

        showMessage(
            'Войди в аккаунт',
            'Для прохождения теста подтверди почту и войди.',
            'auth.html',
            'Войти / Регистрация'
        );

    } else {

        root.replaceChildren(

            el('h1', course.title.ru),

            el('p', course.description.ru),

            el(
                'p',
                '10 вопросов · 100 баллов · Проходной балл 70%'
            ),

            button('Начать тест', start)
        );
    }

}, () => {

    showMessage(
        'Ошибка авторизации',
        'Обнови страницу или войди снова.',
        'auth.html',
        'К авторизации'
    );
});
