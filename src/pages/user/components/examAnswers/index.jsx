import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const apiUrl =
    import.meta.env.VITE_API_URL;

// Yadda saxlanmış cavabları yalnız bu sınağın sualları üçün bərpa edir.
const readSavedAnswers = (
    storageKey,
    questions
) => {
    if (!storageKey) {
        return {};
    }

    try {
        const saved =
            JSON.parse(
                localStorage.getItem(
                    storageKey
                ) || "{}"
            );

        if (
            !saved ||
            typeof saved !== "object" ||
            Array.isArray(saved)
        ) {
            return {};
        }

        const validIds =
            new Set(
                questions.map(
                    (question) =>
                        String(question._id)
                )
            );

        return Object.fromEntries(
            Object.entries(saved).filter(
                ([questionId]) =>
                    validIds.has(questionId)
            )
        );
    } catch {
        return {};
    }
};

const ExamAnswers = () => {
    const {
        token
    } = useParams();

    const navigate =
        useNavigate();

    const [
        exam,
        setExam
    ] = useState(null);

    const [
        session,
        setSession
    ] = useState(null);

    const [
        questions,
        setQuestions
    ] = useState([]);

    const [
        answers,
        setAnswers
    ] = useState({});

    const [
        currentIndex,
        setCurrentIndex
    ] = useState(0);

    const [
        loading,
        setLoading
    ] = useState(true);

    const [
        submitting,
        setSubmitting
    ] = useState(false);

    const [
        error,
        setError
    ] = useState("");

    const [
        showQuestionList,
        setShowQuestionList
    ] = useState(false);

    const [
        remainingSeconds,
        setRemainingSeconds
    ] = useState(null);

    const questionMenuRef = useRef(null);
    const questionMenuButtonRef = useRef(null);

    useEffect(() => {
        if (!showQuestionList) return;

        const handleOutsideClick = (event) => {
            if (!questionMenuRef.current?.contains(event.target)) {
                setShowQuestionList(false);
            }
        };
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setShowQuestionList(false);
                questionMenuButtonRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("pointerdown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [showQuestionList]);

    const autoSubmittedRef =
        useRef(false);

    // Server ilə cihaz saatı arasındakı fərq (ms).
    // Taymer server vaxtına görə hesablanır.
    const clockOffsetRef =
        useRef(0);

    const answersStorageKey =
        token
            ? `examAnswers_${token}`
            : null;

    const authToken =
        localStorage.getItem(
            "accessToken"
        ) ||
        localStorage.getItem(
            "token"
        );

    const axiosConfig =
        useMemo(
            () => ({
                headers: {
                    Authorization:
                        `Bearer ${authToken}`
                }
            }),
            [
                authToken
            ]
        );

    const loadExam =
        useCallback(
            async () => {
                if (
                    !token ||
                    !authToken
                ) {
                    setError(
                        !token
                            ? "Keçici sınaq linki tapılmadı."
                            : "İstifadəçi sessiyası tapılmadı."
                    );

                    setLoading(false);

                    return;
                }

                try {
                    setLoading(true);
                    setError("");

                    const response =
                        await axios.get(
                            `${apiUrl}/exam-sessions/${token}/questions`,
                            axiosConfig
                        );

                    const data =
                        response.data;

                    if (
                        !data?.exam ||
                        !data?.session
                    ) {
                        throw new Error(
                            "Sınaq sessiyası düzgün yüklənmədi."
                        );
                    }

                    const loadedQuestions =
                        Array.isArray(
                            data.questions
                        )
                            ? data.questions
                            : [];

                    setExam(
                        data.exam
                    );

                    setSession(
                        data.session
                    );

                    const serverNow =
                        new Date(
                            data.session.serverNow
                        ).getTime();

                    clockOffsetRef.current =
                        Number.isNaN(
                            serverNow
                        )
                            ? 0
                            : serverNow -
                            Date.now();

                    setQuestions(
                        loadedQuestions
                    );

                    setAnswers(
                        readSavedAnswers(
                            answersStorageKey,
                            loadedQuestions
                        )
                    );

                    setCurrentIndex(
                        0
                    );

                    setShowQuestionList(
                        false
                    );

                    autoSubmittedRef.current =
                        false;

                    if (
                        data.exam?.id &&
                        token
                    ) {
                        localStorage.setItem(
                            `examSessionToken_${data.exam.id}`,
                            token
                        );
                    }
                } catch (err) {
                    console.error(
                        "Load exam error:",
                        err
                    );

                    setError(
                        err.response?.data
                            ?.message ||
                        err.message ||
                        "Sınaq yüklənə bilmədi."
                    );
                } finally {
                    setLoading(false);
                }
            },
            [
                token,
                authToken,
                axiosConfig,
                answersStorageKey
            ]
        );

    // Cavabları yadda saxlayırıq ki, səhifə yenilənəndə itməsin.
    useEffect(() => {
        if (
            !answersStorageKey ||
            questions.length === 0
        ) {
            return;
        }

        try {
            localStorage.setItem(
                answersStorageKey,
                JSON.stringify(
                    answers
                )
            );
        } catch {
            // Yaddaş dolu və ya bloklanıbsa sınaq davam edir.
        }
    }, [
        answers,
        answersStorageKey,
        questions.length
    ]);

    useEffect(() => {
        if (!token) {
            setError(
                "Keçici sınaq linki tapılmadı."
            );

            setLoading(false);

            return;
        }

        loadExam();
    }, [
        token,
        loadExam
    ]);

    const currentQuestion =
        questions[
        currentIndex
        ];

    const getQuestionSubject = (
        questionOrder
    ) => {
        if (
            !Array.isArray(
                exam?.sections
            )
        ) {
            return "";
        }

        const section =
            exam.sections.find(
                (
                    item
                ) =>
                    questionOrder >=
                    Number(
                        item.startQuestion
                    ) &&
                    questionOrder <=
                    Number(
                        item.endQuestion
                    )
            );

        return (
            section?.subject ||
            ""
        );
    };

    const currentSubject =
        currentQuestion
            ? getQuestionSubject(
                currentQuestion.order
            )
            : "";

    const questionTypeLabels = {
        closed:
            "Qapalı",

        multiselect:
            "Çox seçimli",

        open:
            "Açıq sual",

        matching:
            "Uyğunluq"
    };

    const getQuestionTypeLabel = (
        type
    ) => {
        return (
            questionTypeLabels[
            type
            ] ||
            "Sual"
        );
    };

    const isAnswered = (
        question
    ) => {
        const answer =
            answers[
            question._id
            ];

        if (
            answer ===
            undefined ||
            answer ===
            null
        ) {
            return false;
        }

        if (
            typeof answer ===
            "string"
        ) {
            return (
                answer
                    .trim()
                    .length >
                0
            );
        }

        if (
            Array.isArray(
                answer
            )
        ) {
            return (
                answer.length >
                0
            );
        }

        if (
            typeof answer ===
            "object" &&
            !Array.isArray(
                answer
            )
        ) {
            return Object.values(
                answer
            ).some(
                (
                    value
                ) =>
                    Array.isArray(
                        value
                    ) &&
                    value.length >
                    0
            );
        }

        return false;
    };

    const answeredCount =
        questions.filter(
            isAnswered
        ).length;

    const progress =
        questions.length >
            0
            ? Math.round(
                (
                    answeredCount /
                    questions.length
                ) *
                100
            )
            : 0;

    useEffect(() => {
        if (
            !session?.expiresAt
        ) {
            setRemainingSeconds(
                null
            );

            return;
        }

        const updateTimer =
            () => {
                const now =
                    Date.now() +
                    clockOffsetRef.current;

                const expiresAt =
                    new Date(
                        session.expiresAt
                    ).getTime();

                if (
                    Number.isNaN(
                        expiresAt
                    )
                ) {
                    setRemainingSeconds(
                        null
                    );

                    return;
                }

                const difference =
                    Math.max(
                        0,
                        Math.floor(
                            (
                                expiresAt -
                                now
                            ) /
                            1000
                        )
                    );

                setRemainingSeconds(
                    difference
                );
            };

        updateTimer();

        const interval =
            setInterval(
                updateTimer,
                1000
            );

        return () =>
            clearInterval(
                interval
            );
    }, [
        session?.expiresAt
    ]);

    const formatTime = (
        totalSeconds
    ) => {
        if (
            totalSeconds ===
            null ||
            totalSeconds ===
            undefined
        ) {
            return "Müddətsiz";
        }

        const hours =
            Math.floor(
                totalSeconds /
                3600
            );

        const minutes =
            Math.floor(
                (
                    totalSeconds %
                    3600
                ) /
                60
            );

        const seconds =
            totalSeconds %
            60;

        return [
            hours,
            minutes,
            seconds
        ]
            .map(
                (
                    value
                ) =>
                    String(
                        value
                    ).padStart(
                        2,
                        "0"
                    )
            )
            .join(":");
    };

    const isTimeLow =
        remainingSeconds !==
        null &&
        remainingSeconds <=
        10 * 60;

    const setClosedAnswer = (
        option
    ) => {
        if (
            !currentQuestion ||
            submitting
        ) {
            return;
        }

        setAnswers(
            (
                previous
            ) => ({
                ...previous,

                [currentQuestion._id]:
                    option
            })
        );
    };

    const toggleMultiSelect = (
        option
    ) => {
        if (
            !currentQuestion ||
            submitting
        ) {
            return;
        }

        const questionId =
            currentQuestion._id;

        const current =
            Array.isArray(
                answers[
                questionId
                ]
            )
                ? answers[
                questionId
                ]
                : [];

        const exists =
            current.includes(
                option
            );

        const updated =
            exists
                ? current.filter(
                    (
                        item
                    ) =>
                        item !==
                        option
                )
                : [
                    ...current,
                    option
                ];

        setAnswers(
            (
                previous
            ) => ({
                ...previous,

                [questionId]:
                    updated
            })
        );
    };

    const setOpenAnswer = (
        value
    ) => {
        if (
            !currentQuestion ||
            submitting
        ) {
            return;
        }

        setAnswers(
            (
                previous
            ) => ({
                ...previous,

                [currentQuestion._id]:
                    value
            })
        );
    };

    const toggleMatching = (
        leftId,
        rightId
    ) => {
        if (
            !currentQuestion ||
            submitting
        ) {
            return;
        }

        const questionId =
            currentQuestion._id;

        const storedAnswer =
            answers[
            questionId
            ];

        const current =
            storedAnswer &&
                typeof storedAnswer ===
                "object" &&
                !Array.isArray(
                    storedAnswer
                )
                ? storedAnswer
                : {};

        const leftAnswers =
            Array.isArray(
                current[
                leftId
                ]
            )
                ? current[
                leftId
                ]
                : [];

        const alreadySelected =
            leftAnswers.includes(
                rightId
            );

        if (
            alreadySelected
        ) {
            const updatedLeftAnswers =
                leftAnswers.filter(
                    (
                        item
                    ) =>
                        item !==
                        rightId
                );

            const updatedAnswer = {
                ...current
            };

            if (
                updatedLeftAnswers.length ===
                0
            ) {
                delete updatedAnswer[
                    leftId
                ];
            } else {
                updatedAnswer[
                    leftId
                ] =
                    updatedLeftAnswers;
            }

            setAnswers(
                (
                    previous
                ) => ({
                    ...previous,

                    [questionId]:
                        updatedAnswer
                })
            );

            return;
        }

        const alreadyUsed =
            Object.entries(
                current
            ).some(
                ([
                    existingLeft,
                    rightIds
                ]) =>
                    existingLeft !==
                    leftId &&
                    Array.isArray(
                        rightIds
                    ) &&
                    rightIds.includes(
                        rightId
                    )
            );

        if (
            alreadyUsed
        ) {
            return;
        }

        setAnswers(
            (
                previous
            ) => ({
                ...previous,

                [questionId]: {
                    ...current,

                    [leftId]: [
                        ...leftAnswers,
                        rightId
                    ]
                }
            })
        );
    };

    const goToQuestion = (
        index
    ) => {
        if (
            index < 0 ||
            index >=
            questions.length ||
            submitting
        ) {
            return;
        }

        setCurrentIndex(
            index
        );

        setShowQuestionList(
            false
        );

        window.scrollTo({
            top: 0,
            behavior:
                "smooth"
        });
    };

    const goPrevious = () => {
        goToQuestion(
            currentIndex - 1
        );
    };

    const goNext = () => {
        goToQuestion(
            currentIndex + 1
        );
    };

    const normalizeAnswer = (
        question,
        answer
    ) => {
        if (
            answer ===
            undefined ||
            answer ===
            null
        ) {
            return null;
        }

        if (
            typeof answer ===
            "string"
        ) {
            const trimmed =
                answer.trim();

            return trimmed
                ? trimmed
                : null;
        }

        if (
            Array.isArray(
                answer
            )
        ) {
            return answer.length >
                0
                ? answer
                : null;
        }

        if (
            question.questionType ===
            "matching" &&
            typeof answer ===
            "object" &&
            !Array.isArray(
                answer
            )
        ) {
            const cleaned = {};

            Object.entries(
                answer
            ).forEach(
                ([
                    leftId,
                    rightIds
                ]) => {
                    if (
                        Array.isArray(
                            rightIds
                        ) &&
                        rightIds.length >
                        0
                    ) {
                        cleaned[
                            leftId
                        ] =
                            rightIds;
                    }
                }
            );

            return Object.keys(
                cleaned
            ).length >
                0
                ? cleaned
                : null;
        }

        return answer;
    };

    const clearSessionToken =
        useCallback(() => {
            if (
                exam?.id
            ) {
                localStorage.removeItem(
                    `examSessionToken_${exam.id}`
                );
            }

            if (
                answersStorageKey
            ) {
                localStorage.removeItem(
                    answersStorageKey
                );
            }
        }, [
            exam,
            answersStorageKey
        ]);

    const submitExam =
        useCallback(
            async (
                automatic = false
            ) => {
                if (
                    submitting
                ) {
                    return;
                }

                if (
                    automatic &&
                    autoSubmittedRef.current
                ) {
                    return;
                }

                if (
                    !token ||
                    !authToken
                ) {
                    setError(
                        "Sınaq sessiyası tapılmadı."
                    );

                    return;
                }

                if (
                    !automatic
                ) {
                    const confirmed =
                        window.confirm(
                            "Sınağı tamamladıqdan sonra cavabları dəyişmək mümkün olmayacaq. Davam etmək istəyirsiniz?"
                        );

                    if (
                        !confirmed
                    ) {
                        return;
                    }
                }

                try {
                    setSubmitting(
                        true
                    );

                    if (
                        automatic
                    ) {
                        autoSubmittedRef.current =
                            true;
                    }

                    setError("");

                    const formattedAnswers =
                        questions.map(
                            (
                                question
                            ) => ({
                                questionId:
                                    question._id,

                                answer:
                                    normalizeAnswer(
                                        question,
                                        answers[
                                        question._id
                                        ]
                                    )
                            })
                        );

                    const response =
                        await axios.post(
                            `${apiUrl}/exam-sessions/${token}/submit`,
                            {
                                answers:
                                    formattedAnswers
                            },
                            axiosConfig
                        );

                    clearSessionToken();

                    const result =
                        response.data
                            ?.result;

                    if (
                        result
                    ) {
                        sessionStorage.setItem(
                            "lastExamResult",
                            JSON.stringify(
                                result
                            )
                        );

                        const resultId =
                            result._id ||
                            result.id;

                        if (
                            resultId
                        ) {
                            navigate(
                                `/exam-result/${resultId}`
                            );

                            return;
                        }
                    }

                    navigate(
                        "/exam-results"
                    );
                } catch (err) {
                    console.error(
                        "Submit exam error:",
                        err
                    );

                    const code =
                        err.response
                            ?.data
                            ?.code;

                    const message =
                        err.response
                            ?.data
                            ?.message ||
                        "Sınaq göndərilərkən xəta baş verdi.";

                    if (
                        automatic &&
                        [
                            "EXAM_SESSION_EXPIRED",
                            "EXAM_DEADLINE_PASSED",
                            "EXAM_ALREADY_SUBMITTED"
                        ].includes(
                            code
                        )
                    ) {
                        clearSessionToken();

                        navigate(
                            "/exam-results"
                        );

                        return;
                    }

                    setError(
                        message
                    );

                    setSubmitting(
                        false
                    );
                }
            },
            [
                submitting,
                questions,
                answers,
                token,
                authToken,
                axiosConfig,
                clearSessionToken,
                navigate
            ]
        );

    useEffect(() => {
        if (
            remainingSeconds ===
            null ||
            remainingSeconds ===
            undefined ||
            remainingSeconds >
            1 ||
            !session?.expiresAt ||
            autoSubmittedRef.current
        ) {
            return;
        }

        submitExam(
            true
        );
    }, [
        remainingSeconds,
        session?.expiresAt,
        submitExam
    ]);

    useEffect(() => {
        const handleKeyboard = (
            event
        ) => {
            if (
                submitting
            ) {
                return;
            }

            const tagName =
                event.target
                    ?.tagName;

            if (
                tagName ===
                "TEXTAREA" ||
                tagName ===
                "INPUT" ||
                tagName ===
                "SELECT"
            ) {
                return;
            }

            if (
                event.key ===
                "ArrowLeft"
            ) {
                goPrevious();
            }

            if (
                event.key ===
                "ArrowRight"
            ) {
                goNext();
            }
        };

        window.addEventListener(
            "keydown",
            handleKeyboard
        );

        return () =>
            window.removeEventListener(
                "keydown",
                handleKeyboard
            );
    }, [
        currentIndex,
        questions.length,
        submitting
    ]);

    if (loading) {
        return <ExamState title="Sınaq yüklənir..." loading />;
    }

    if (error && !exam) {
        return <ExamState title="Sınaq yüklənə bilmədi" message={error} error onBack={() => navigate("/exams")} />;
    }

    if (!currentQuestion) {
        return <ExamState title="Sual yoxdur" message="Bu sınaqda hazırda cavablandırılacaq sual yoxdur." onBack={() => navigate("/exams")} />;
    }

    const currentAnswer =
        answers[
        currentQuestion._id
        ];

    const closedOptions = [
        "A",
        "B",
        "C",
        "D",
        "E"
    ];

    const getMultiSelectOptions = (
        variantCount
    ) => {
        const count =
            Number(
                variantCount
            );

        if (
            !Number.isInteger(
                count
            ) ||
            count < 1
        ) {
            return [];
        }

        return Array.from(
            {
                length:
                    count
            },
            (
                _,
                index
            ) =>
                index + 1
        );
    };

    const renderQuestionButtons = (mobile = false) => questions.map((question, index) => {
        const answered = isAnswered(question);
        const active = index === currentIndex;
        return (
            <button
                key={question._id}
                type="button"
                disabled={submitting}
                aria-current={active ? "step" : undefined}
                aria-label={`Sual ${question.order}${active ? ", aktiv" : ""}, ${answered ? "cavablandırılıb" : "cavablandırılmayıb"}`}
                onClick={() => {
                    goToQuestion(index);
                    if (mobile) questionMenuButtonRef.current?.focus({ preventScroll: true });
                }}
                className={`ea-map-button${active ? " is-active" : answered ? " is-answered" : ""}`}
            >
                <span>{question.order}</span>
                {answered && !active && <ExamIcon name="check-circle" className="ea-map-check" />}
            </button>
        );
    });

    return (
        <main className="ea-exam">
            <style>{EXAM_ANSWERS_STYLES}</style>
            <div className="ea-shell">
                <header className="ea-toolbar">
                    <button type="button" className="ea-btn ea-btn-outline ea-back" onClick={() => navigate("/exams")}>
                        <ExamIcon name="arrow-left" />
                        <span className="ea-back-long">Geri qayıt</span>
                        <span className="ea-back-short">Geri</span>
                    </button>
                    <div className="ea-heading">
                        <h1>{exam.title}</h1>
                        <p className="ea-subtitle">
                            {currentSubject && <><span>{currentSubject}</span><span aria-hidden="true">·</span></>}
                            <span>Sual {currentIndex + 1} / {questions.length}</span>
                        </p>
                    </div>
                    <div className={`ea-timer${isTimeLow ? " is-low" : ""}`} aria-label={`Qalan vaxt: ${formatTime(remainingSeconds)}`} role="timer">
                        <ExamIcon name="clock" />
                        <div className="ea-timer-copy">
                            <small>Qalan vaxt</small>
                            <strong>{formatTime(remainingSeconds)}</strong>
                        </div>
                    </div>
                    <div className="ea-mobile-progress">
                        <div className="ea-progress-caption">
                            <span>Cavablandırılıb: {answeredCount} / {questions.length}</span>
                            <strong>{progress}%</strong>
                        </div>
                        <ExamProgress progress={progress} answeredCount={answeredCount} total={questions.length} />
                    </div>
                </header>

                <div className="ea-mobile-menu" ref={questionMenuRef}>
                    <button
                        ref={questionMenuButtonRef}
                        type="button"
                        id="question-menu-toggle"
                        aria-expanded={showQuestionList}
                        aria-controls="mobile-question-menu"
                        disabled={submitting}
                        onClick={() => setShowQuestionList((previous) => !previous)}
                        className="ea-menu-toggle"
                    >
                        <span className="ea-menu-title"><ExamIcon name="list" /><span>Suallar arası keçid</span></span>
                        <span className="ea-menu-meta"><span>{currentIndex + 1} / {questions.length}</span><ExamIcon name="chevron-down" className={showQuestionList ? "is-open" : ""} /></span>
                    </button>
                    {showQuestionList && (
                        <div id="mobile-question-menu" role="region" aria-labelledby="question-menu-toggle" className="ea-mobile-popover">
                            <div className="ea-question-grid">{renderQuestionButtons(true)}</div>
                            <ExamLegend />
                        </div>
                    )}
                </div>

                <div className="ea-layout">
                    <section className="ea-question-card" aria-labelledby="ea-question-title">
                        <header className="ea-question-heading">
                            <div className="ea-question-title">
                                <span className="ea-question-number" aria-hidden="true">{String(currentQuestion.order).padStart(2, "0")}</span>
                                <h2 id="ea-question-title">Sual №{currentQuestion.order}</h2>
                            </div>
                            <div className="ea-question-meta">
                                <span className="ea-question-position">{currentIndex + 1} / {questions.length}</span>
                                <span className="ea-type-badge">{getQuestionTypeLabel(currentQuestion.questionType)}</span>
                            </div>
                        </header>

                        <div className="ea-question-body">
                            {currentQuestion.imageUrl && (
                                <div className="ea-question-image-box">
                                    <img src={currentQuestion.imageUrl} alt={currentQuestion.imageName || `Sual ${currentQuestion.order}`} className="ea-question-image" />
                                </div>
                            )}

                            {currentQuestion.questionType === "closed" && (
                                <div>
                                    <h3 className="ea-answer-title">Cavabınızı seçin</h3>
                                    <div className="ea-answer-options" role="group" aria-label="Cavab variantları">
                                        {closedOptions.map((option) => {
                                            const selected = currentAnswer === option;
                                            return (
                                                <button key={option} type="button" aria-pressed={selected} disabled={submitting} onClick={() => setClosedAnswer(option)} className={`ea-answer-button${selected ? " is-selected" : ""}`}>
                                                    <span>{option}</span>
                                                    {selected && <ExamIcon name="check" className="ea-option-check" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {currentQuestion.questionType === "multiselect" && (
                                <div>
                                    <h3 className="ea-answer-title">Cavablarınızı seçin</h3>
                                    <div className="ea-multiselect-options" role="group" aria-label="Çox seçimli cavab variantları">
                                        {getMultiSelectOptions(currentQuestion.variantCount).map((variantNumber) => {
                                            const answer = String(variantNumber);
                                            const selected = Array.isArray(currentAnswer) && currentAnswer.includes(answer);
                                            return (
                                                <button key={variantNumber} type="button" aria-pressed={selected} disabled={submitting} onClick={() => toggleMultiSelect(answer)} className={`ea-multi-button${selected ? " is-selected" : ""}`}>
                                                    <span className="ea-checkbox" aria-hidden="true">{selected && <ExamIcon name="check" />}</span>
                                                    <span>Variant {variantNumber}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {currentQuestion.questionType === "open" && (
                                <div>
                                    <h3 className="ea-answer-title"><label htmlFor="ea-open-answer">Cavabınızı yazın</label></h3>
                                    <input
                                        id="ea-open-answer"
                                        type="number"
                                        disabled={submitting}
                                        value={typeof currentAnswer === "string" ? currentAnswer : ""}
                                        onChange={(event) => setOpenAnswer(event.target.value)}
                                        className="ea-open-input"
                                        placeholder="Cavabınızı buraya yazın..."
                                    />
                                </div>
                            )}

                            {currentQuestion.questionType === "matching" && (
                                <div>
                                    <h3 className="ea-answer-title">Uyğunlaşdırma</h3>
                                    <p className="ea-answer-hint">Sol tərəfdəki element üçün uyğun sağ elementləri seçin.</p>
                                    <div className="ea-matching-list">
                                        {currentQuestion.matchingLeft?.map((left) => {
                                            const selected = currentAnswer?.[left.id] || [];
                                            return (
                                                <div key={left.id} className="ea-matching-row">
                                                    <p className="ea-matching-label">{left.text}</p>
                                                    <div className="ea-matching-options" role="group" aria-label={left.text}>
                                                        {currentQuestion.matchingRight?.map((right) => {
                                                            const isSelected = selected.includes(right.id);
                                                            const usedElsewhere = Object.entries(currentAnswer || {}).some(([otherLeft, rightIds]) => otherLeft !== left.id && Array.isArray(rightIds) && rightIds.includes(right.id));
                                                            return (
                                                                <button key={right.id} type="button" aria-pressed={isSelected} disabled={submitting || (!isSelected && usedElsewhere)} onClick={() => toggleMatching(left.id, right.id)} className={`ea-match-button${isSelected ? " is-selected" : usedElsewhere ? " is-used" : ""}`}>
                                                                    {isSelected && <ExamIcon name="check" />}
                                                                    <span>{right.text}</span>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        <footer className="ea-question-footer">
                            <button type="button" className="ea-btn ea-btn-outline ea-prev" disabled={currentIndex === 0 || submitting} onClick={goPrevious}>
                                <ExamIcon name="arrow-left" /><span>Əvvəlki</span>
                            </button>
                            <p className="ea-footer-count"><strong>{answeredCount} / {questions.length}</strong><span>cavablandırılıb</span></p>
                            {currentIndex < questions.length - 1 ? (
                                <button type="button" className="ea-btn ea-btn-primary ea-next" disabled={submitting} onClick={goNext}><span>Növbəti</span><ExamIcon name="arrow-right" /></button>
                            ) : (
                                <button type="button" className="ea-btn ea-btn-primary ea-submit" disabled={submitting} onClick={() => submitExam(false)}>
                                    {submitting ? <span className="ea-spinner ea-spinner-small" aria-hidden="true" /> : <ExamIcon name="send" />}
                                    <span>{submitting ? "Göndərilir..." : "Sınağı tamamla"}</span>
                                </button>
                            )}
                        </footer>
                    </section>

                    <aside className="ea-sidebar" aria-labelledby="ea-map-heading">
                        <div className="ea-sidebar-heading"><h2 id="ea-map-heading">Sual xəritəsi</h2><span>{answeredCount} / {questions.length}</span></div>
                        <div className="ea-progress">
                            <div className="ea-progress-caption"><span>İrəliləyiş</span><strong>{progress}%</strong></div>
                            <ExamProgress progress={progress} answeredCount={answeredCount} total={questions.length} />
                        </div>
                        <div className="ea-question-grid">{renderQuestionButtons()}</div>
                        <ExamLegend />
                    </aside>
                </div>

                {error && (
                    <div className="ea-inline-error" role="alert">
                        <span>{error}</span>
                        <button type="button" aria-label="Xəta bildirişini bağla" onClick={() => setError("")}><ExamIcon name="close" /></button>
                    </div>
                )}
            </div>
        </main>
    );
};

export default ExamAnswers;

function ExamProgress({ progress, answeredCount, total }) {
    return <div className="ea-progress-track" role="progressbar" aria-label="Sınaq üzrə irəliləyiş" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-valuetext={`${total} sualdan ${answeredCount} sual cavablandırılıb`}><span style={{ width: `${progress}%` }} /></div>;
}

function ExamLegend() {
    return <div className="ea-legend"><span><i className="is-active" aria-hidden="true" />Aktiv</span><span><i className="is-answered" aria-hidden="true" />Cavablandırılıb</span><span><i aria-hidden="true" />Cavablandırılmayıb</span></div>;
}

function ExamState({ title, message, loading, error, onBack }) {
    return <main className="ea-exam"><style>{EXAM_ANSWERS_STYLES}</style><div className="ea-state"><section className="ea-state-card" role={error ? "alert" : "status"}>
        {loading ? <span className="ea-spinner" aria-hidden="true" /> : <span className="ea-state-icon"><ExamIcon name={error ? "alert" : "list"} /></span>}
        <h1>{title}</h1>{message && <p>{message}</p>}
        {onBack && <button type="button" className="ea-btn ea-btn-primary" onClick={onBack}><ExamIcon name="arrow-left" />Sınaqlara qayıt</button>}
    </section></div></main>;
}

function ExamIcon({ name, className = "" }) {
    const paths = {
        "arrow-left": <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>,
        "arrow-right": <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
        "chevron-down": <path d="m6 9 6 6 6-6" />,
        clock: <><circle cx="12" cy="13" r="8.5" /><path d="M12 8v5l3 2M9 2h6M12 2v2M19 5l1 1" /></>,
        list: <><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3 6h.01M3 12h.01M3 18h.01" strokeWidth="3" /></>,
        check: <path d="m5 12 4 4L19 6" />,
        "check-circle": <><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none" /><path d="m7 12 3 3 7-7" stroke="white" /></>,
        send: <><path d="m22 2-7 20-4-9-9-4 20-7Z" /><path d="M22 2 11 13" /></>,
        close: <path d="m6 6 12 12M6 18 18 6" />,
        alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 17h.01" /></>,
    };
    return <svg className={`ea-icon ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name]}</svg>;
}


/* Embedded Inter font license:
Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

*/

const EXAM_ANSWERS_STYLES = String.raw`
@font-face { font-family: ExamAnswersInter; src: url(/fonts/inter-400.woff) format("woff"); font-weight: 400; font-style: normal; font-display: swap; }
@font-face { font-family: ExamAnswersInter; src: url(/fonts/inter-600.woff) format("woff"); font-weight: 600; font-style: normal; font-display: swap; }
@font-face { font-family: ExamAnswersInter; src: url(/fonts/inter-700.woff) format("woff"); font-weight: 700; font-style: normal; font-display: swap; }
@font-face { font-family: ExamAnswersInter; src: url(/fonts/inter-800.woff) format("woff"); font-weight: 800; font-style: normal; font-display: swap; }
.ea-exam {
  --ea-ink: #142d26;
  --ea-muted: #75879a;
  --ea-line: #dbe9e6;
  --ea-green: #008f70;
  --ea-mint: #e1f8ef;
  --ea-gradient: linear-gradient(145deg, #00b77e 0%, #00a778 38%, #00876c 76%, #008c70 100%);
  width: 100%;
  min-width: 0;
  min-height: 100dvh;
  color: var(--ea-ink);
  background: #eff9f5;
  font-family: ExamAnswersInter, Inter, Arial, sans-serif;
  font-size: 15px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  container-name: ea-exam;
  container-type: inline-size;
}
.ea-exam *, .ea-exam *::before, .ea-exam *::after { box-sizing: border-box; }
.ea-exam h1, .ea-exam h2, .ea-exam h3, .ea-exam p { margin: 0; }
.ea-exam button, .ea-exam input, .ea-exam select { font: inherit; }
.ea-exam button { -webkit-tap-highlight-color: transparent; }
.ea-exam button:not(:disabled) { cursor: pointer; }
.ea-exam button:disabled { cursor: not-allowed; opacity: .46; }
.ea-exam button:focus-visible, .ea-exam input:focus-visible, .ea-exam a:focus-visible {
  outline: 3px solid #00ac81;
  outline-offset: 3px;
}
.ea-exam .ea-shell { width: 100%; max-width: 1200px; min-width: 0; margin: 0 auto; padding: 20px; }
.ea-exam .ea-icon { display: block; flex: 0 0 auto; width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.ea-exam .ea-toolbar {
  position: sticky;
  top: 12px;
  z-index: 40;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
  padding: 12px 18px;
  background: #fff;
  border: 1px solid #d8ebe5;
  border-radius: 12px;
  box-shadow: 0 3px 13px rgb(32 89 66 / 3%);
}
.ea-exam .ea-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 48px;
  padding: 11px 23px;
  border: 1px solid transparent;
  border-radius: 9px;
  color: #fff;
  background: var(--ea-gradient);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
  text-decoration: none;
  white-space: nowrap;
  transition: box-shadow .18s ease, border-color .18s ease, background-color .18s ease;
}
.ea-exam .ea-btn-outline, .ea-exam .ea-back, .ea-exam .ea-prev {
  color: var(--ea-ink);
  background: #fff;
  border-color: #a7cec4;
}
.ea-exam .ea-back { padding: 11px 17px; min-height: 44px; }
.ea-exam .ea-back-short { display: none; }
.ea-exam .ea-heading { min-width: 0; }
.ea-exam .ea-heading h1 { color: #101915; font-size: clamp(23px, 2.2cqi, 29px); font-weight: 800; line-height: 1.22; letter-spacing: -.65px; overflow-wrap: anywhere; }
.ea-exam .ea-subtitle { display: flex; flex-wrap: wrap; gap: 0 7px; margin-top: 5px; color: #8c9aad; font-size: 15px; line-height: 1.45; overflow-wrap: anywhere; }
.ea-exam .ea-timer { display: flex; align-items: center; justify-content: center; gap: 11px; padding: 9px 14px; border: 1px solid #d8f0e6; border-radius: 10px; color: #124c3e; background: #effaf5; font-variant-numeric: tabular-nums; }
.ea-exam .ea-timer > .ea-icon { width: 29px; height: 29px; stroke-width: 1.8; }
.ea-exam .ea-timer-copy { display: flex; flex-direction: column; gap: 1px; }
.ea-exam .ea-timer-copy small { font-size: 12px; font-weight: 500; line-height: 1.35; }
.ea-exam .ea-timer-copy strong { color: #101915; font-size: 23px; font-weight: 800; line-height: 1.2; letter-spacing: -.5px; }
.ea-exam .ea-timer.is-low { border-color: #f7ccc7; color: #b64239; background: #fff2ef; }
.ea-exam .ea-timer.is-low strong { color: #b12e27; }
.ea-exam .ea-mobile-progress, .ea-exam .ea-mobile-menu { display: none; }
.ea-exam .ea-progress-caption { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; color: var(--ea-muted); font-size: 15px; }
.ea-exam .ea-progress-caption strong { flex-shrink: 0; color: #047351; font-weight: 700; }
.ea-exam .ea-progress-track { height: 10px; overflow: hidden; background: #e4efec; border-radius: 20px; }
.ea-exam .ea-progress-track > span { display: block; height: 100%; max-width: 100%; background: var(--ea-gradient); border-radius: inherit; transition: width .22s ease; }
.ea-exam .ea-layout { display: grid; grid-template-columns: minmax(0, 1fr) 280px; align-items: start; gap: 18px; }
.ea-exam .ea-question-card { min-width: 0; overflow: hidden; border: 1px solid #d9eae4; border-radius: 12px; background: #fff; box-shadow: 0 3px 14px rgb(32 89 66 / 3%); }
.ea-exam .ea-question-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 18px; padding: 17px 0; border-bottom: 1px solid #e2eae7; }
.ea-exam .ea-question-title { display: flex; align-items: center; gap: 14px; min-width: 0; }
.ea-exam .ea-question-number { display: flex; align-items: center; justify-content: center; flex: 0 0 44px; width: 44px; height: 44px; border-radius: 8px; color: #fff; background: linear-gradient(145deg, #006b54, #003e32 68%, #005642); box-shadow: inset 0 1px 0 rgb(255 255 255 / 15%); font-size: 19px; font-weight: 700; font-variant-numeric: tabular-nums; }
.ea-exam .ea-question-title h2 { color: #133a31; font-size: 23px; font-weight: 800; line-height: 1.25; letter-spacing: -.45px; }
.ea-exam .ea-question-meta { display: flex; align-items: center; justify-content: flex-end; gap: 18px; flex-shrink: 0; }
.ea-exam .ea-question-position { color: var(--ea-muted); font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.ea-exam .ea-type-badge { display: inline-flex; align-items: center; justify-content: center; min-height: 34px; padding: 7px 17px; border-radius: 20px; color: #09563f; background: #e3f9f0; font-size: 12px; font-weight: 700; line-height: 1.3; text-align: center; }
.ea-exam .ea-question-body { min-width: 0; padding: 14px 18px 26px; }
.ea-exam .ea-question-image-box { display: flex; align-items: center; justify-content: center; width: 100%; min-width: 0; margin-bottom: 18px; padding: 8px; overflow: hidden; border: 1px solid #dfe6ec; border-radius: 7px; background: #fff; }
.ea-exam .ea-question-image { display: block; width: auto; max-width: 100%; height: auto; max-height: 65vh; object-fit: contain; margin: 0 auto; }
.ea-exam .ea-answer-title { margin: 0 0 12px; color: #163b32; font-size: 17px; font-weight: 800; line-height: 1.35; letter-spacing: -.3px; }
.ea-exam .ea-answer-options { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; }
.ea-exam .ea-answer-button { position: relative; display: inline-flex; align-items: center; justify-content: center; min-width: 0; min-height: 60px; padding: 11px 28px; border: 1px solid #9fc9be; border-radius: 9px; color: #163d32; background: #fff; font-size: 21px; font-weight: 800; line-height: 1.25; transition: background-color .18s ease, border-color .18s ease, box-shadow .18s ease; }
.ea-exam .ea-answer-button.is-selected, .ea-exam .ea-multi-button.is-selected, .ea-exam .ea-match-button.is-selected { border-color: #00a778; color: #fff; background: var(--ea-gradient); box-shadow: 0 2px 6px rgb(0 137 99 / 8%); }
.ea-exam .ea-option-check { position: absolute; right: 11px; top: 50%; width: 20px; height: 20px; transform: translateY(-50%); color: currentColor; }
.ea-exam .ea-option-check .ea-icon { width: 100%; height: 100%; stroke-width: 2.4; }
.ea-exam .ea-multiselect-options { display: flex; flex-wrap: wrap; gap: 10px; }
.ea-exam .ea-multi-button { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-width: 72px; min-height: 48px; padding: 10px 15px; border: 1px solid #b6d3cb; border-radius: 9px; color: var(--ea-ink); background: #fff; font-size: 17px; font-weight: 700; }
.ea-exam .ea-checkbox { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 19px; width: 19px; height: 19px; border: 1.5px solid #92b6aa; border-radius: 5px; }
.ea-exam .ea-checkbox .ea-icon { width: 15px; height: 15px; }
.ea-exam .is-selected .ea-checkbox { border-color: rgb(255 255 255 / 75%); background: rgb(255 255 255 / 12%); }
.ea-exam .ea-answer-hint { margin: 0 0 13px; color: var(--ea-muted); font-size: 13px; line-height: 1.55; }
.ea-exam .ea-open-input { display: block; width: 100%; min-width: 0; min-height: 48px; padding: 11px 14px; border: 1px solid #a9cfc2; border-radius: 9px; color: var(--ea-ink); background: #fff; font-size: 17px; line-height: 1.4; }
.ea-exam .ea-open-input::placeholder { color: #8a9d95; }
.ea-exam .ea-matching-list { display: grid; gap: 10px; }
.ea-exam .ea-matching-row { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: 12px; padding: 12px; border: 1px solid #e0ebe5; border-radius: 9px; background: #f8fcfa; }
.ea-exam .ea-matching-label { min-width: 0; color: #164635; font-size: 17px; font-weight: 800; text-align: left; overflow-wrap: anywhere; }
.ea-exam .ea-matching-options { display: flex; flex-wrap: wrap; gap: 8px; min-width: 0; }
.ea-exam .ea-match-button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 44px; max-width: 100%; min-height: 44px; padding: 8px 12px; border: 1px solid #afcfc1; border-radius: 8px; color: var(--ea-ink); background: #fff; font-size: 16px; font-weight: 700; white-space: normal; overflow-wrap: anywhere; }
.ea-exam .ea-match-button > span { min-width: 0; overflow-wrap: anywhere; }
.ea-exam .ea-match-button > .ea-icon { width: 16px; height: 16px; }
.ea-exam .ea-match-button.is-used:not(.is-selected) { opacity: .42; }
.ea-exam .ea-question-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 15px 18px; border-top: 1px solid #e4ebe8; background: #fff; }
.ea-exam .ea-prev, .ea-exam .ea-next, .ea-exam .ea-submit { min-width: 132px; }
.ea-exam .ea-footer-count { color: var(--ea-muted); font-size: 14px; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
.ea-exam .ea-footer-count strong { font-weight: 600; white-space: nowrap; }
.ea-exam .ea-footer-count span { margin-left: 5px; }
.ea-exam .ea-sidebar { padding: 18px; border: 1px solid #d9eae4; border-radius: 12px; background: #fff; box-shadow: 0 3px 14px rgb(32 89 66 / 3%); }
.ea-exam .ea-sidebar-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 18px; }
.ea-exam .ea-sidebar-heading h2 { color: #143b31; font-size: 21px; font-weight: 800; line-height: 1.3; letter-spacing: -.45px; }
.ea-exam .ea-sidebar-heading > span { color: var(--ea-muted); font-size: 15px; font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums; }
.ea-exam .ea-progress { margin-bottom: 23px; }
.ea-exam .ea-question-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; max-height: 55vh; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: #b7d8ca transparent; padding: 3px; margin: -3px; }
.ea-exam .ea-map-button { position: relative; display: grid; place-items: center; min-width: 0; min-height: 52px; padding: 11px 3px; border: 1px solid #d9e3e7; border-radius: 8px; color: #1e3029; background: #fff; font-size: 15px; font-weight: 500; line-height: 1; font-variant-numeric: tabular-nums; transition: border-color .15s ease, background-color .15s ease; }
.ea-exam .ea-map-button.is-answered { padding-bottom: 20px; color: #104c39; border-color: #dcf8eb; background: #def8ec; }
.ea-exam .ea-map-button.is-active { color: #fff; border-color: #fff; background: var(--ea-gradient); outline: 1.5px solid #00ac7c; outline-offset: 1px; font-weight: 700; }
.ea-exam .ea-map-check { position: absolute; bottom: 5px; right: 6px; display: grid; place-items: center; width: 13px; height: 13px; border-radius: 50%; color: #00b582; background: transparent; }
.ea-exam .ea-map-check .ea-icon { width: 10px; height: 10px; stroke-width: 2.8; }
.ea-exam .ea-map-button.is-active .ea-map-check { color: #007b5c; background: transparent; }
.ea-exam .ea-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 15px; margin-top: 24px; color: var(--ea-muted); font-size: 12px; line-height: 1.4; }
.ea-exam .ea-legend > span { display: inline-flex; align-items: center; gap: 6px; }
.ea-exam .ea-legend i { display: block; flex: 0 0 13px; width: 13px; height: 13px; border: 1px solid #8bb5a8; border-radius: 50%; background: #fff; }
.ea-exam .ea-legend i.is-active { border-color: #007355; background: #007355; }
.ea-exam .ea-legend i.is-answered { border-color: #daf8e9; background: #daf8e9; }
.ea-exam .ea-inline-error { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 16px; padding: 12px 15px; border: 1px solid #f0c6c0; border-radius: 10px; color: #a9362e; background: #fff3f0; font-size: 14px; }
.ea-exam .ea-inline-error button { display: grid; place-items: center; flex-shrink: 0; width: 30px; height: 30px; padding: 3px; margin: -4px -5px -4px 0; border: 0; border-radius: 6px; color: inherit; background: transparent; }
.ea-exam .ea-state { display: grid; place-items: center; min-height: 65dvh; padding: 20px; }
.ea-exam .ea-state-card { width: 100%; max-width: 470px; padding: 35px 25px; border: 1px solid #d9eae4; border-radius: 16px; background: #fff; text-align: center; box-shadow: 0 6px 26px rgb(32 89 66 / 4%); }
.ea-exam .ea-state-card h1, .ea-exam .ea-state-card h2 { margin-bottom: 10px; font-size: 24px; font-weight: 800; line-height: 1.3; letter-spacing: -.5px; }
.ea-exam .ea-state-card p { margin-bottom: 20px; color: var(--ea-muted); font-size: 15px; }
.ea-exam .ea-state-icon { display: grid; place-items: center; width: 58px; height: 58px; margin: 0 auto 18px; border-radius: 50%; color: #007956; background: #e3f8ee; }
.ea-exam .ea-state-icon .ea-icon { width: 27px; height: 27px; }
.ea-exam .ea-spinner, .ea-exam .ea-spinner-small { display: inline-block; width: 38px; height: 38px; border: 3px solid #d8eee4; border-top-color: #009b6b; border-radius: 50%; animation: ea-spin .75s linear infinite; }
.ea-exam .ea-state-card > .ea-spinner { margin-bottom: 20px; }
.ea-exam .ea-spinner-small { flex: 0 0 17px; width: 17px; height: 17px; border-width: 2px; border-color: rgb(255 255 255 / 35%); border-top-color: currentColor; }
@keyframes ea-spin { to { transform: rotate(360deg); } }
@media (hover: hover) {
  .ea-exam .ea-btn:not(:disabled):hover { box-shadow: 0 3px 10px rgb(0 112 78 / 13%); }
  .ea-exam .ea-btn-outline:not(:disabled):hover, .ea-exam .ea-prev:not(:disabled):hover, .ea-exam .ea-back:not(:disabled):hover { border-color: #60af95; background: #f2fbf6; }
  .ea-exam .ea-answer-button:not(:disabled):not(.is-selected):hover, .ea-exam .ea-multi-button:not(:disabled):not(.is-selected):hover, .ea-exam .ea-match-button:not(:disabled):not(.is-selected):hover { border-color: #00a475; background: #eefaf4; }
  .ea-exam .ea-map-button:not(:disabled):not(.is-active):hover { border-color: #75bea4; background: #edf9f3; }
}
@container ea-exam (max-width: 1050px) {
  .ea-exam .ea-layout { grid-template-columns: minmax(0, 1fr) 260px; gap: 15px; }
  .ea-exam .ea-sidebar { padding: 15px; }
  .ea-exam .ea-toolbar { gap: 15px; }
  .ea-exam .ea-answer-button { padding: 11px 20px; }
  .ea-exam .ea-option-check { width: 16px; height: 16px; right: 7px; }
  .ea-exam .ea-footer-count { max-width: 150px; }
}
@container ea-exam (max-width: 900px) {
  .ea-exam .ea-shell { max-width: 760px; padding: 16px; }
  .ea-exam .ea-toolbar { position: sticky; top: 8px; grid-template-columns: minmax(0, 1fr) auto; gap: 15px 12px; padding: 16px; margin-bottom: 14px; border-radius: 12px; }
  .ea-exam .ea-back { grid-column: 1; grid-row: 1; justify-self: start; gap: 9px; padding: 10px 13px; font-size: 14px; }
  .ea-exam .ea-back-long { display: none; }
  .ea-exam .ea-back-short { display: inline; }
  .ea-exam .ea-heading { grid-column: 1 / -1; grid-row: 2; }
  .ea-exam .ea-heading h1 { font-size: 27px; letter-spacing: -.7px; }
  .ea-exam .ea-subtitle { margin-top: 5px; font-size: 15px; }
  .ea-exam .ea-timer { grid-column: 2; grid-row: 1; justify-self: end; gap: 8px; min-height: 44px; padding: 9px 12px; }
  .ea-exam .ea-timer > .ea-icon { width: 23px; height: 23px; }
  .ea-exam .ea-timer-copy small { display: none; }
  .ea-exam .ea-timer-copy strong { font-size: 18px; letter-spacing: -.4px; }
  .ea-exam .ea-mobile-progress { display: block; grid-column: 1 / -1; grid-row: 3; }
  .ea-exam .ea-mobile-progress .ea-progress-caption { margin-bottom: 7px; }
  .ea-exam .ea-layout { display: block; }
  .ea-exam .ea-sidebar { display: none; }
  .ea-exam .ea-mobile-menu { position: relative; z-index: 45; display: block; margin-bottom: 14px; }
  .ea-exam .ea-menu-toggle { display: flex; align-items: center; width: 100%; min-width: 0; min-height: 48px; gap: 10px; padding: 11px 13px; border: 1px solid #cdded9; border-radius: 8px; color: var(--ea-ink); background: #fff; text-align: left; }
  .ea-exam .ea-menu-title { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; font-size: 14px; font-weight: 700; line-height: 1.35; }
  .ea-exam .ea-menu-meta { display: flex; align-items: center; gap: 12px; flex-shrink: 0; color: var(--ea-muted); font-size: 14px; font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .ea-exam .ea-menu-meta > .ea-icon { width: 18px; height: 18px; color: var(--ea-ink); transition: transform .18s ease; }
  .ea-exam .ea-menu-meta > .ea-icon.is-open { transform: rotate(180deg); }
  .ea-exam .ea-mobile-popover { position: absolute; left: 0; right: 0; top: calc(100% + 8px); z-index: 60; max-height: 55dvh; overflow-y: auto; overscroll-behavior: contain; padding: 16px; border: 1px solid #d6e7df; border-radius: 11px; background: #fff; box-shadow: 0 12px 32px rgb(21 64 46 / 15%); }
  .ea-exam .ea-mobile-popover .ea-question-grid { max-height: none; overflow: visible; }
  .ea-exam .ea-mobile-popover .ea-map-button { min-height: 46px; }
  .ea-exam .ea-mobile-popover .ea-legend { margin-top: 16px; }
  .ea-exam .ea-question-heading { margin: 0 16px; padding: 15px 0; }
  .ea-exam .ea-question-title { gap: 12px; }
  .ea-exam .ea-question-title h2 { font-size: 23px; }
  .ea-exam .ea-question-position { display: none; }
  .ea-exam .ea-question-body { padding: 14px 16px 23px; }
  .ea-exam .ea-question-image-box { margin-bottom: 18px; padding: 6px; }
  .ea-exam .ea-question-image { max-height: 65vh; }
  .ea-exam .ea-question-footer { padding: 13px 16px; }
  .ea-exam .ea-footer-count { max-width: none; }
  .ea-exam .ea-footer-count span { display: none; }
}
@container ea-exam (max-width: 540px) {
  .ea-exam .ea-shell { padding: 12px; }
  .ea-exam .ea-toolbar { padding: 14px; gap: 15px 10px; }
  .ea-exam .ea-heading h1 { font-size: 25px; letter-spacing: -.65px; }
  .ea-exam .ea-question-card { border-radius: 11px; }
  .ea-exam .ea-question-heading { margin: 0 12px; padding: 14px 0; gap: 8px; }
  .ea-exam .ea-question-title { gap: 11px; }
  .ea-exam .ea-question-title h2 { font-size: 21px; letter-spacing: -.5px; }
  .ea-exam .ea-question-number { width: 40px; height: 40px; flex-basis: 40px; border-radius: 7px; font-size: 17px; }
  .ea-exam .ea-type-badge { min-height: 32px; padding: 7px 12px; border-radius: 13px; font-size: 11px; max-width: 106px; }
  .ea-exam .ea-question-body { padding: 12px 12px 24px; }
  .ea-exam .ea-answer-title { font-size: 16px; margin-bottom: 11px; }
  .ea-exam .ea-answer-options { gap: 7px; }
  .ea-exam .ea-answer-button { min-height: 57px; padding: 11px 5px; border-radius: 8px; font-size: 20px; }
  .ea-exam .ea-option-check { top: auto; bottom: 4px; right: 5px; width: 13px; height: 13px; transform: none; }
  .ea-exam .ea-question-footer { gap: 8px; padding: 12px 10px; }
  .ea-exam .ea-question-footer .ea-btn { min-width: 0; min-height: 48px; gap: 8px; padding: 11px 14px; font-size: 14px; }
  .ea-exam .ea-question-footer .ea-submit { flex: 0 1 142px; white-space: normal; }
  .ea-exam .ea-question-footer .ea-icon { width: 19px; height: 19px; }
  .ea-exam .ea-footer-count { flex: 1; min-width: 37px; font-size: 13px; }
  .ea-exam .ea-matching-row { gap: 9px; padding: 10px; }
  .ea-exam .ea-matching-options { gap: 6px; }
  .ea-exam .ea-match-button { min-width: 44px; padding: 8px; }
  .ea-exam .ea-multi-button { min-width: 66px; gap: 8px; padding: 10px 12px; }
  .ea-exam .ea-state { padding: 12px; }
  .ea-exam .ea-state-card { padding: 28px 18px; }
}
@container ea-exam (max-width: 360px) {
  .ea-exam .ea-shell { padding: 10px; }
  .ea-exam .ea-toolbar { padding: 12px; }
  .ea-exam .ea-heading h1 { font-size: 23px; }
  .ea-exam .ea-subtitle, .ea-exam .ea-progress-caption { font-size: 14px; }
  .ea-exam .ea-question-title { gap: 8px; }
  .ea-exam .ea-question-title h2 { font-size: 19px; }
  .ea-exam .ea-type-badge { max-width: 90px; padding: 7px 10px; }
  .ea-exam .ea-answer-options { gap: 6px; }
  .ea-exam .ea-answer-button { min-height: 53px; font-size: 19px; }
  .ea-exam .ea-question-footer .ea-btn { padding: 11px 10px; gap: 6px; font-size: 13px; }
  .ea-exam .ea-menu-toggle { padding: 11px 10px; gap: 8px; }
  .ea-exam .ea-menu-title { font-size: 13px; }
  .ea-exam .ea-menu-meta { font-size: 13px; }
}
@media (prefers-reduced-motion: reduce) {
  .ea-exam *, .ea-exam *::before, .ea-exam *::after { scroll-behavior: auto !important; transition: none !important; }
  .ea-exam .ea-spinner, .ea-exam .ea-spinner-small { animation-duration: 1.5s; }
}

`;
