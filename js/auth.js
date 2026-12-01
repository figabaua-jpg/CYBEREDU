
import { auth } from './firebase.js';
import { getLanguage, tr } from './language.js';

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    sendPasswordResetEmail,
    updateProfile,
    signOut
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

const $ = id => document.getElementById(id);

const loginForm = $('login-form');
const registerForm = $('register-form');

const loginTab = $('login-tab');
const registerTab = $('register-tab');

const message = $('auth-message');

const fields = document.querySelectorAll(
    '.auth-card fieldset'
);

let busy = false;

auth.languageCode = 'ru';

document.documentElement.lang = getLanguage();


// ==========================================
// ПЕРЕВОД ИНТЕРФЕЙСА
// ==========================================

function translateText(selector, ru, kk) {

    const node = document.querySelector(selector);

    if (node) {
        node.textContent = tr(ru, kk);
    }
}


function translatePlaceholder(id, ru, kk) {

    const node = $(id);

    if (node) {
        node.placeholder = tr(ru, kk);
    }
}


function translateAuth() {

    document.title = tr(
        'Вход и регистрация — CYBEREDU',
        'Кіру және тіркелу — CYBEREDU'
    );

    loginTab.textContent = tr(
        'Вход',
        'Кіру'
    );

    registerTab.textContent = tr(
        'Регистрация',
        'Тіркелу'
    );

    // Форма входа

    translateText(
        '#login-form h1',
        'С возвращением!',
        'Қайта қош келдің!'
    );

    translateText(
        '#login-form p',
        'Войди в свой аккаунт CYBEREDU.',
        'CYBEREDU аккаунтыңа кір.'
    );

    translateText(
        'label[for="login-email"]',
        'Электронная почта',
        'Электрондық пошта'
    );

    translateText(
        'label[for="login-password"]',
        'Пароль',
        'Құпиясөз'
    );

    translatePlaceholder(
        'login-password',
        'Введите пароль',
        'Құпиясөзді енгіз'
    );

    translateText(
        '#login-form button[type="submit"]',
        'Войти',
        'Кіру'
    );

    translateText(
        '#forgot-password',
        'Забыли пароль?',
        'Құпиясөзді ұмыттың ба?'
    );


    // Форма регистрации

    translateText(
        '#register-form h1',
        'Создай аккаунт',
        'Аккаунт құр'
    );

    translateText(
        '#register-form p',
        'Начни свой путь к цифровой безопасности.',
        'Цифрлық қауіпсіздікке алғашқы қадамыңды жаса.'
    );

    translateText(
        'label[for="register-name"]',
        'Имя пользователя',
        'Пайдаланушы аты'
    );

    translateText(
        'label[for="register-email"]',
        'Электронная почта',
        'Электрондық пошта'
    );

    translateText(
        'label[for="register-password"]',
        'Пароль',
        'Құпиясөз'
    );

    translateText(
        'label[for="confirm-password"]',
        'Повторите пароль',
        'Құпиясөзді қайтала'
    );

    translatePlaceholder(
        'register-name',
        'Введите ваше имя',
        'Атыңды енгіз'
    );

    translatePlaceholder(
        'register-password',
        'Минимум 8 символов',
        'Кемінде 8 таңба'
    );

    translatePlaceholder(
        'confirm-password',
        'Повторите пароль',
        'Құпиясөзді қайтала'
    );

    translateText(
        '#register-form button[type="submit"]',
        'Создать аккаунт',
        'Аккаунт құру'
    );

    translateText(
        '.back-link',
        '← Вернуться на главную',
        '← Басты бетке қайту'
    );
}


// ==========================================
// УПРАВЛЕНИЕ ФОРМАМИ
// ==========================================

function notify(text, type = '') {

    message.textContent = text;
    message.className = type;
}


function showForm(register) {

    loginForm.hidden = register;
    registerForm.hidden = !register;

    loginTab.setAttribute(
        'aria-pressed',
        String(!register)
    );

    registerTab.setAttribute(
        'aria-pressed',
        String(register)
    );

    notify('');
}


function setBusy(value) {

    busy = value;

    loginTab.disabled = value;
    registerTab.disabled = value;

    fields.forEach(field => {

        field.disabled = value;
    });
}


// ==========================================
// СООБЩЕНИЯ ОБ ОШИБКАХ
// ==========================================

function errorText(error) {

    const errors = {

        'auth/invalid-email': tr(
            'Проверьте адрес электронной почты.',
            'Электрондық пошта мекенжайын тексер.'
        ),

        'auth/email-already-in-use': tr(
            'Не удалось создать аккаунт. Попробуйте войти или восстановить пароль.',
            'Аккаунт құру мүмкін болмады. Кіріп көр немесе құпиясөзді қалпына келтір.'
        ),

        'auth/weak-password': tr(
            'Придумайте более надёжный пароль.',
            'Сенімдірек құпиясөз ойлап тап.'
        ),

        'auth/invalid-credential': tr(
            'Неверная почта или пароль.',
            'Электрондық пошта немесе құпиясөз қате.'
        ),

        'auth/user-not-found': tr(
            'Неверная почта или пароль.',
            'Электрондық пошта немесе құпиясөз қате.'
        ),

        'auth/wrong-password': tr(
            'Неверная почта или пароль.',
            'Электрондық пошта немесе құпиясөз қате.'
        ),

        'auth/too-many-requests': tr(
            'Слишком много попыток. Повторите позже.',
            'Әрекеттер саны тым көп. Кейінірек қайталап көр.'
        ),

        'auth/network-request-failed': tr(
            'Проверьте подключение к интернету.',
            'Интернет байланысын тексер.'
        ),

        'auth/operation-not-allowed': tr(
            'Вход по почте не включён.',
            'Электрондық пошта арқылы кіру қосылмаған.'
        ),

        'auth/api-key-not-valid': tr(
            'Ошибка настройки Firebase.',
            'Firebase баптау қатесі.'
        )
    };

    return errors[error.code] || tr(
        'Не удалось выполнить действие. Повторите попытку.',
        'Әрекетті орындау мүмкін болмады. Қайта байқап көр.'
    );
}


async function run(action) {

    if (busy) return;

    setBusy(true);

    try {

        await action();

    } catch (error) {

        notify(
            errorText(error),
            'error'
        );

        console.warn('Auth:', error.code);

    } finally {

        setBusy(false);
    }
}


// ==========================================
// ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК
// ==========================================

loginTab.addEventListener('click', () => {

    showForm(false);
});


registerTab.addEventListener('click', () => {

    showForm(true);
});


// ==========================================
// РЕГИСТРАЦИЯ
// ==========================================

registerForm.addEventListener('submit', event => {

    event.preventDefault();

    const name =
        $('register-name').value.trim();

    const email =
        $('register-email').value.trim();

    const password =
        $('register-password').value;

    const confirm =
        $('confirm-password').value;


    // Проверка имени

    if (!name) {

        notify(
            tr(
                'Введите имя пользователя.',
                'Пайдаланушы атын енгіз.'
            ),
            'error'
        );

        return;
    }


    // Проверка длины пароля

    if (password.length < 8) {

        notify(
            tr(
                'Пароль должен содержать минимум 8 символов.',
                'Құпиясөз кемінде 8 таңбадан тұруы керек.'
            ),
            'error'
        );

        return;
    }


    // Проверка совпадения паролей

    if (password !== confirm) {

        notify(
            tr(
                'Пароли не совпадают.',
                'Құпиясөздер сәйкес келмейді.'
            ),
            'error'
        );

        return;
    }


    run(async () => {

        notify(
            tr(
                'Создаём аккаунт...',
                'Аккаунт құрылуда...'
            )
        );

        const { user } =
            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

        let profileSaved = false;
        let sent = false;


        // Сохранение имени

        try {

            await updateProfile(user, {
                displayName: name
            });

            profileSaved = true;

        } catch (error) {

            console.warn(
                'Profile:',
                error.code
            );
        }


        // Отправка письма подтверждения

        try {

            await sendEmailVerification(user);

            sent = true;

        } catch (error) {

            console.warn(
                'Verification:',
                error.code
            );
        }


        await signOut(auth);

        registerForm.reset();

        showForm(false);

        $('login-email').value = email;


        const result = sent

            ? tr(
                'Аккаунт создан! Подтвердите почту по ссылке в письме, затем войдите.',
                'Аккаунт құрылды! Хаттағы сілтеме арқылы поштаңды растап, аккаунтқа кір.'
            )

            : tr(
                'Аккаунт создан, но письмо не отправилось. Войдите, чтобы запросить его повторно.',
                'Аккаунт құрылды, бірақ хат жіберілмеді. Қайта сұрау үшін аккаунтқа кір.'
            );


        const extra = profileSaved

            ? ''

            : tr(
                ' Имя не удалось сохранить.',
                ' Пайдаланушы атын сақтау мүмкін болмады.'
            );


        notify(
            result + extra,
            sent && profileSaved
                ? 'success'
                : 'error'
        );
    });
});


// ==========================================
// ВХОД В АККАУНТ
// ==========================================

loginForm.addEventListener('submit', event => {

    event.preventDefault();

    const email =
        $('login-email').value.trim();

    const password =
        $('login-password').value;


    run(async () => {

        notify(
            tr(
                'Выполняем вход...',
                'Аккаунтқа кіріп жатырмыз...'
            )
        );

        const { user } =
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

        $('login-password').value = '';


        // Проверка электронной почты

        if (!user.emailVerified) {

            let sent = false;

            try {

                await sendEmailVerification(user);

                sent = true;

            } catch (error) {

                console.warn(
                    'Verification:',
                    error.code
                );
            }


            await signOut(auth);


            notify(

                sent

                    ? tr(
                        'Подтвердите почту. Новое письмо отправлено.',
                        'Поштаңды раста. Жаңа хат жіберілді.'
                    )

                    : tr(
                        'Подтвердите почту по ранее отправленному письму.',
                        'Бұрын жіберілген хат арқылы поштаңды раста.'
                    ),

                'error'
            );

            return;
        }


        // Переход в личный кабинет

        window.location.href =
            'index.html#profile';
    });
});


// ==========================================
// ВОССТАНОВЛЕНИЕ ПАРОЛЯ
// ==========================================

$('forgot-password').addEventListener(
    'click',
    () => {

        const input = $('login-email');

        if (!input.reportValidity()) return;


        run(async () => {

            try {

                await sendPasswordResetEmail(
                    auth,
                    input.value.trim()
                );

            } catch (error) {

                if (
                    error.code !== 'auth/user-not-found'
                ) {
                    throw error;
                }
            }


            notify(

                tr(
                    'Если аккаунт существует, на почту будет отправлено письмо для сброса пароля.',
                    'Егер аккаунт бар болса, поштаңа құпиясөзді қалпына келтіру хаты жіберіледі.'
                ),

                'success'
            );
        });
    }
);


// ==========================================
// ЗАПУСК
// ==========================================

translateAuth();

showForm(false);

setBusy(false);
