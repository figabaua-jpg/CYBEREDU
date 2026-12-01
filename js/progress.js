
import { app } from './firebase.js';

import {
    getFirestore,
    doc,
    runTransaction,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

// Подключение базы данных

const db = getFirestore(app);

// Загрузка или создание документа пользователя

export async function loadProgress(user) {

    if (!user || !user.emailVerified) {
        throw new Error('Account not verified');
    }

    const ref = doc(db, 'users', user.uid);

    return runTransaction(db, async transaction => {

        const snapshot = await transaction.get(ref);

        // Если документ уже существует

        if (snapshot.exists()) {
            return snapshot.data();
        }

        // Начальные данные нового пользователя

        const initial = {
            courseResults: {},
            detectiveBestScore: 0,
            detectivePlayed: false
        };

        transaction.set(ref, {
            ...initial,
            createdAt: serverTimestamp()
        });

        return initial;
    });
}

// Подсчёт статистики обучения

export function calculateStats(data) {

    const results = Object.values(data.courseResults || {})
        .map(result => result?.bestScore)
        .filter(score =>
            Number.isInteger(score) &&
            score >= 0 &&
            score <= 10
        )
        .slice(0, 6);

    const completed = results.filter(score => score >= 7).length;

    return {
        completed,
        points: results.reduce(
            (sum, score) => sum + score * 10, 0
        ),
        percent: Math.round(completed / 6 * 100)
    };
}
