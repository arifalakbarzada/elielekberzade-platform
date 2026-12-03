const DAY_MS = 86400000;
const BAKU_OFFSET_MS = 4 * 3600000;

// Cari Bakı təqvimi UTC+04:00-dır; serverin yerli timezone-undan asılı deyil.
export const dayKey = (date) => new Date(
    new Date(date).getTime() + BAKU_OFFSET_MS
).toISOString().slice(0, 10);

export const dashboardCalendar = (now = new Date()) => {
    const today = new Date(`${dayKey(now)}T00:00:00+04:00`);
    const localDay = new Date(today.getTime() + BAKU_OFFSET_MS).getUTCDay();
    const weekStart = new Date(today.getTime() - ((localDay + 6) % 7) * DAY_MS);
    return {
        today,
        weekStart,
        previousWeekStart: new Date(weekStart.getTime() - 7 * DAY_MS),
        dailyStart: new Date(today.getTime() - 29 * DAY_MS),
        days: Array.from({ length: 30 }, (_, index) =>
            dayKey(new Date(today.getTime() - (29 - index) * DAY_MS))
        )
    };
};

export const roundOne = (number) => Math.round(number * 10) / 10;

export const resultSummary = (row) => {
    const totalQuestions =
        Number(
            row?.totalQuestions
        ) || 0;

    const correctCount =
        Number(
            row?.correctCount
        ) || 0;

    const wrongCount =
        Number(
            row?.wrongCount
        ) || 0;

    const unansweredCount =
        Number(
            row?.unansweredCount
        ) || 0;


    return {
        attempts:
            Number(
                row?.attempts
            ) || 0,

        totalQuestions,

        correctCount,

        wrongCount,

        unansweredCount,

        correctPercentage:
            totalQuestions > 0
                ? roundOne(
                    (
                        correctCount /
                        totalQuestions
                    ) * 100
                )
                : null
    };
};

export const resultComparison = (current, previous) => {
    // Dəyişmə faizlə deyil, faiz bəndi ilədir. Məlumat yoxdursa null saxlanır.
    if (current.correctPercentage === null || previous.correctPercentage === null) {
        return null;
    }
    return roundOne(
        current.correctCount / current.totalQuestions * 100 -
        previous.correctCount / previous.totalQuestions * 100
    );
};
