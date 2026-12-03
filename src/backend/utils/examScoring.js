export const arraysEqual = (
    a = [],
    b = []
) => {
    if (
        !Array.isArray(a) ||
        !Array.isArray(b)
    ) {
        return false;
    }

    if (
        a.length !==
        b.length
    ) {
        return false;
    }

    const sortedA =
        [...a]
            .map(String)
            .sort();

    const sortedB =
        [...b]
            .map(String)
            .sort();

    return sortedA.every(
        (
            value,
            index
        ) =>
            value ===
            sortedB[index]
    );
};


export const matchingEqual = (
    studentAnswer = {},
    correctMatches
) => {
    if (
        !studentAnswer ||
        typeof studentAnswer !==
            "object" ||
        Array.isArray(
            studentAnswer
        )
    ) {
        return false;
    }

    const correctObject =
        correctMatches instanceof Map
            ? Object.fromEntries(
                correctMatches
            )
            : correctMatches || {};

    const studentKeys =
        Object.keys(
            studentAnswer
        );

    const correctKeys =
        Object.keys(
            correctObject
        );

    if (
        studentKeys.length !==
        correctKeys.length
    ) {
        return false;
    }

    for (
        const leftId of
        correctKeys
    ) {
        const studentValues =
            studentAnswer[
                leftId
            ] || [];

        const correctValues =
            correctObject[
                leftId
            ] || [];

        if (
            !arraysEqual(
                studentValues,
                correctValues
            )
        ) {
            return false;
        }
    }

    return true;
};


export const isAnswerProvided = (
    answer
) => {
    if (
        answer === undefined ||
        answer === null
    ) {
        return false;
    }

    if (
        typeof answer ===
            "string" &&
        answer.trim() === ""
    ) {
        return false;
    }

    if (
        Array.isArray(
            answer
        ) &&
        answer.length === 0
    ) {
        return false;
    }

    if (
        typeof answer ===
            "object" &&
        !Array.isArray(
            answer
        ) &&
        Object.keys(
            answer
        ).length === 0
    ) {
        return false;
    }

    return true;
};


export const getCorrectAnswerValue = (
    question
) => {
    if (
        question.questionType ===
        "multiselect"
    ) {
        return (
            question.correctAnswers ||
            []
        );
    }

    if (
        question.questionType ===
        "matching"
    ) {
        if (
            question.correctMatches instanceof
            Map
        ) {
            return Object.fromEntries(
                question.correctMatches
            );
        }

        return (
            question.correctMatches ||
            {}
        );
    }

    return (
        question.correctAnswer ??
        null
    );
};


export const checkQuestionAnswer = (
    question,
    studentAnswer
) => {
    const isAnswered =
        isAnswerProvided(
            studentAnswer
        );

    if (!isAnswered) {
        return {
            isAnswered:
                false,

            isCorrect:
                false
        };
    }

    let isCorrect = false;

    switch (
        question.questionType
    ) {
        case "closed":
        case "open":

            isCorrect =
                String(
                    studentAnswer
                )
                    .trim()
                    .toLowerCase() ===
                String(
                    question.correctAnswer ??
                    ""
                )
                    .trim()
                    .toLowerCase();

            break;

        case "multiselect":

            isCorrect =
                arraysEqual(
                    studentAnswer,
                    question.correctAnswers ||
                    []
                );

            break;

        case "matching":

            isCorrect =
                matchingEqual(
                    studentAnswer,
                    question.correctMatches
                );

            break;

        default:

            isCorrect =
                false;
    }

    return {
        isAnswered:
            true,

        isCorrect
    };
};