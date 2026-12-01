
import { app, auth } from './firebase.js';

import {
    getFirestore,
    doc,
    runTransaction,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const db = getFirestore(app);

const courseIds = [
    'basics',
    'phishing',
    'passwords',
    'privacy',
    'internet',
    'malware'
];

// Начальный прогресс

function initialData() {
    return {
        courseResults: {},
        detectiveBestScore: 0,
        detectivePlayed: false
    };
}

// Получение документа пользователя

function userRef(user) {

    if (
        !user?.emailVerified ||
        auth.currentUser?.uid !== user.uid
    ) {
        throw new Error('Account not verified');
    }

    return doc(db, 'users', user.uid);
}

// Загрузка прогресса

export async function loadProgress(user) {

    const ref = userRef(user);

    return runTransaction(db, async tx => {

        const snapshot = await tx.get(ref);

        if (snapshot.exists()) {
            return snapshot.data();
        }

        const data = initialData();

        tx.set(ref, {
            ...data,
            createdAt: serverTimestamp()
        });

        return data;
    });
}

// Проверка результата

function validScore(score) {

    return Number.isInteger(score) &&
        score >= 0 &&
        score <= 10;
}

// Сохранение результата курса

export async function saveCourseResult(
    user,
    courseId,
    score
) {

    if (
        !courseIds.includes(courseId) ||
        !validScore(score)
    ) {
        throw new Error('Invalid result');
    }

    const ref = userRef(user);

    return runTransaction(db, async tx => {

        const snapshot = await tx.get(ref);

        userRef(user);

        const data = snapshot.exists()
            ? snapshot.data()
            : initialData();

        const old =
            data.courseResults?.[courseId]?.bestScore;

        const bestScore = Math.max(
            validScore(old) ? old : 0,
            score
        );

        const result = {
            bestScore,
            lastScore: score,
            updatedAt: serverTimestamp()
        };

        const patch = {
            courseResults: {
                [courseId]: result
            }
        };

        if (snapshot.exists()) {

            tx.set(ref, patch, {
                merge: true
            });

        } else {

            tx.set(ref, {
                ...data,
                ...patch,
                createdAt: serverTimestamp()
            });
        }

        return bestScore;
    });
}

// Подсчёт общей статистики

export function calculateStats(data) {

    const scores = courseIds
        .map(id => data.courseResults?.[id]?.bestScore)
        .filter(validScore);

    const completed =
        scores.filter(score => score >= 7).length;

    return {

        completed,

        points: scores.reduce(
            (sum, score) => sum + score * 10,
            0
        ),

        percent: Math.round(completed / 6 * 100)
    };
}



// Сохранение результата Cyber Detective

export async function saveDetectiveResult(user, score) {

    if (!validScore(score)) {

        throw new Error('Invalid detective score');
    }

    const ref = userRef(user);

    return runTransaction(db, async tx => {

        const snapshot = await tx.get(ref);

        userRef(user);

        const data = snapshot.exists()
            ? snapshot.data()
            : initialData();

        const old = data.detectiveBestScore;

        const bestScore = Math.max(

            validScore(old) ? old : 0,

            score
        );

        const patch = {

            detectiveBestScore: bestScore,

            detectivePlayed: true,

            detectiveUpdatedAt: serverTimestamp()
        };

        if (snapshot.exists()) {

            tx.set(ref, patch, {
                merge: true
            });

        } else {

            tx.set(ref, {

                ...data,
                ...patch,

                createdAt: serverTimestamp()
            });
        }

        return bestScore;
    });
}
