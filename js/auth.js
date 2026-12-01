
import { auth } from './firebase.js';

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    sendPasswordResetEmail,
    updateProfile,
    signOut
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

// Элементы страницы

const $ = id => document.getElementById(id);

const loginForm = $('login-form');
const registerForm = $('register-form');
const loginTab = $('login-tab');
const registerTab = $('register-tab');
const message = $('auth-message');

const fields = document.querySelectorAll('.auth-card fieldset');

let busy = false;

auth.languageCode = 'ru';

// Уведомления

function notify(text, type = '') {
    message.textContent = text;
    message.className = type;
}

// Переключение форм

function showForm(register) {
    loginForm.hidden = register;
    registerForm.hidden = !register;

    loginTab.setAttribute('aria-pressed', String(!register));
    registerTab.setAttribute('aria-pressed', String(register));

    notify('');
}

// Блокировка кнопок во время запроса

function setBusy(value) {
    busy = value;

    loginTab.disabled = value;
    registerTab.disabled = value;

    fields.forEach(field => field.disabled = value);
}

// Обработка ошибок Firebase

function errorText(error) {
    const errors = {
        'auth/invalid-email':
            'Проверьте адрес электронной почты.',

        'auth/email-already-in-use':
            'Не удалось создать аккаунт. Попробуйте войти или восстановить пароль.',

        'auth/weak-password':
            'Придумайте более надёжный пароль.',

        'auth/invalid-credential':
            'Неверная почта или пароль.',

        'auth/user-not-found':
            'Неверная почта или пароль.',

        'auth/wrong-password':
            'Неверная почта или пароль.',

        'auth/too-many-requests':
            'Слишком много попыток. Повторите позже.',

        'auth/network-request-failed':
            'Проверьте подключение к интернету.',

        'auth/operation-not-allowed':
            'Вход по почте не включён в Firebase.',

        'auth/api-key-not-valid':
            'Ошибка настройки Firebase.'
    };

    return errors[error.code] ||
        'Не удалось выполнить действие. Повторите попытку.';
}

async function run(action) {
    if (busy) return;

    setBusy(true);

    try {
        await action();
    } catch (error) {
        notify(errorText(error), 'error');
        console.warn('Auth:', error.code);
    } finally {
        setBusy(false);
    }
}

// Переключение вкладок

loginTab.addEventListener('click', () => showForm(false));

registerTab.addEventListener('click', () => showForm(true));

// Регистрация нового пользователя

registerForm.addEventListener('submit', event => {
    event.preventDefault();

    const name = $('register-name').value.trim();
    const email = $('register-email').value.trim();
    const password = $('register-password').value;

    if (
        !name ||
        password.length < 8 ||
        password !== $('confirm-password').value
    ) {
        notify(
            'Введите имя, пароль от 8 символов и одинаковые пароли.',
            'error'
        );

        return;
    }

    run(async () => {
        notify('Создаём аккаунт...');

        const { user } = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        let sent = false;
        let profileSaved = false;

        try {
            await updateProfile(user, {
                displayName: name
            });

            profileSaved = true;

        } catch (error) {
            console.warn('Profile:', error.code);
        }

        try {
            await sendEmailVerification(user);
            sent = true;

        } catch (error) {
            console.warn('Verification:', error.code);
        }

        await signOut(auth);

        registerForm.reset();
        showForm(false);

        $('login-email').value = email;

        notify(
            (
                sent
                    ? 'Аккаунт создан! Подтвердите почту по ссылке в письме, затем войдите.'
                    : 'Аккаунт создан, но письмо не отправилось. Войдите, чтобы запросить его повторно.'
            ) + (
                profileSaved
                    ? ''
                    : ' Имя не удалось сохранить.'
            ),
            sent && profileSaved ? 'success' : 'error'
        );
    });
});

// Вход в аккаунт

loginForm.addEventListener('submit', event => {
    event.preventDefault();

    const email = $('login-email').value.trim();
    const password = $('login-password').value;

    run(async () => {
        notify('Выполняем вход...');

        const { user } = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        $('login-password').value = '';

        if (!user.emailVerified) {
            let sent = false;

            try {
                await sendEmailVerification(user);
                sent = true;

            } catch (error) {
                console.warn('Verification:', error.code);
            }

            await signOut(auth);

            notify(
                sent
                    ? 'Подтвердите почту. Новое письмо отправлено.'
                    : 'Подтвердите почту по ранее отправленному письму. Повторная отправка пока не удалась.',
                'error'
            );

            return;
        }

        window.location.href = 'index.html#profile';
    });
});

// Восстановление пароля

$('forgot-password').addEventListener('click', () => {
    const input = $('login-email');

    if (!input.reportValidity()) return;

    run(async () => {
        try {
            await sendPasswordResetEmail(
                auth,
                input.value.trim()
            );

        } catch (error) {
            if (error.code !== 'auth/user-not-found') {
                throw error;
            }
        }

        notify(
            'Если аккаунт существует, на почту будет отправлено письмо для сброса пароля.',
            'success'
        );
    });
});

// Запуск интерфейса

showForm(false);
setBusy(false);
