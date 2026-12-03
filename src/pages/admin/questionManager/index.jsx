import React, {
    useEffect,
    useMemo,
    useState
} from "react";

import {
    useNavigate,
    useParams
} from "react-router-dom";

import {
    CAlert,
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CFormCheck,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CRow,
    CSpinner
} from "@coreui/react";

import {
    cilArrowLeft,
    cilCloudUpload,
    cilPencil,
    cilTrash,
    cilX
} from "@coreui/icons";

import CIcon from "@coreui/icons-react";

import {
    FiChevronDown,
    FiChevronUp,
    FiGrid,
    FiImage,
    FiPlus,
    FiRefreshCw,
    FiUpload
} from "react-icons/fi";

import { Helmet } from "react-helmet-async";

import {
    getExamById,
    getQuestionsByExam,
    getQuestionImageUrl,
    uploadQuestion,
    uploadBulkQuestions,
    deleteQuestion,
    reorderQuestions
} from "../../../services/base";


const QUESTION_TYPES = [
    {
        value: "closed",
        label: "Qapalı"
    },
    {
        value: "multiselect",
        label: "Çoxseçimli"
    },
    {
        value: "open",
        label: "Açıq"
    },
    {
        value: "matching",
        label: "Uyğunlaşdırma"
    }
];

const CLOSED_ANSWERS = ["A", "B", "C", "D", "E"];

const normalizeAnswerSequence = (value) =>
    String(value ?? "").replace(/[^a-e]/gi, "").toUpperCase();

// Yalnız çoxlu əlavəetmədəki qapalı suallar, ekrandakı sıra ilə.
const applyClosedAnswerSequence = (questions, value) => {
    const sequence = normalizeAnswerSequence(value);
    const closedCount = questions.filter(
        (question) => question.questionType === "closed"
    ).length;

    if (closedCount === 0) {
        throw new Error("Cavab yerləşdirmək üçün qapalı sual yoxdur.");
    }
    if (sequence.length !== closedCount) {
        throw new Error(
            `${closedCount} qapalı sual üçün ${closedCount} hərf daxil edin. Hazırda ${sequence.length} hərf var.`
        );
    }

    let answerIndex = 0;
    return questions.map((question) =>
        question.questionType === "closed"
            ? { ...question, correctAnswer: sequence[answerIndex++] }
            : question
    );
};


const MIN_VARIANTS = 2;
const MAX_VARIANTS = 10;
const MAX_FILE_SIZE =
    10 * 1024 * 1024;
const MAX_BULK_FILES = 50;


const getToken = () => {
    return (
        localStorage.getItem(
            "accessToken"
        ) ||
        localStorage.getItem(
            "token"
        ) ||
        ""
    );
};


const getErrorMessage = (
    error,
    fallback
) => {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        fallback
    );
};


const createId = () => {
    return `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}`;
};


const createMatchingLeft = () => {
    return [
        {
            id: createId(),
            text: ""
        },
        {
            id: createId(),
            text: ""
        }
    ];
};


const createMatchingRight = () => {
    return [
        {
            id: createId(),
            text: ""
        },
        {
            id: createId(),
            text: ""
        }
    ];
};


const createEmptyQuestion = (
    order = 1
) => {
    return {
        order,
        questionType: "closed",
        variantCount: 0,
        correctAnswer: "",
        correctAnswers: [],
        matchingLeft:
            createMatchingLeft(),
        matchingRight:
            createMatchingRight(),
        correctMatches: {}
    };
};


const getQuestionTypeLabel = (
    type
) => {
    return (
        QUESTION_TYPES.find(
            (item) =>
                item.value === type
        )?.label ||
        type
    );
};


const QuestionImage = ({
    imageKey
}) => {
    const [
        imageUrl,
        setImageUrl
    ] = useState("");

    const [
        loading,
        setLoading
    ] = useState(true);

    const [
        error,
        setError
    ] = useState("");

    useEffect(() => {
        let mounted = true;

        const loadImage = async () => {
            try {
                setLoading(true);
                setError("");

                const token =
                    getToken();

                const data =
                    await getQuestionImageUrl(
                        imageKey,
                        token
                    );

                const url =
                    data?.url ||
                    data?.signedUrl ||
                    data;

                if (
                    mounted &&
                    url
                ) {
                    setImageUrl(
                        url
                    );
                }
            } catch (error) {
                if (mounted) {
                    setError(
                        "Şəkil yüklənmədi."
                    );
                }
            } finally {
                if (mounted) {
                    setLoading(
                        false
                    );
                }
            }
        };

        if (imageKey) {
            loadImage();
        } else {
            setLoading(false);
        }

        return () => {
            mounted = false;
        };
    }, [imageKey]);

    if (loading) {
        return (
            <div className="flex aspect-video items-center justify-center rounded-xl bg-gray-100">
                <CSpinner size="sm" />
            </div>
        );
    }

    if (
        error ||
        !imageUrl
    ) {
        return (
            <div className="flex aspect-video items-center justify-center rounded-xl bg-gray-100 text-sm text-gray-500">
                <FiImage className="mr-2" />
                {error ||
                    "Şəkil yoxdur"}
            </div>
        );
    }

    return (
        <img
            src={imageUrl}
            alt="Sual"
            className="aspect-video w-full rounded-xl object-contain bg-gray-100"
        />
    );
};


const QuestionManager = () => {
    const {
        examId
    } = useParams();

    const navigate =
        useNavigate();

    const [
        exam,
        setExam
    ] = useState(null);

    const [
        questions,
        setQuestions
    ] = useState([]);

    const [
        loading,
        setLoading
    ] = useState(true);

    const [
        error,
        setError
    ] = useState("");

    const [
        success,
        setSuccess
    ] = useState("");

    const [
        mode,
        setMode
    ] = useState("single");

    const [
        submitting,
        setSubmitting
    ] = useState(false);

    const [
        deletingId,
        setDeletingId
    ] = useState(null);

    const [
        reordering,
        setReordering
    ] = useState(false);

    const [
        draggedQuestionId,
        setDraggedQuestionId
    ] = useState(null);

    const [
        dragOverQuestionId,
        setDragOverQuestionId
    ] = useState(null);

    const [
        singleForm,
        setSingleForm
    ] = useState(
        createEmptyQuestion(
            1
        )
    );

    const [
        singleImage,
        setSingleImage
    ] = useState(null);

    const [
        singlePreviewUrl,
        setSinglePreviewUrl
    ] = useState("");

    const [
        bulkQuestions,
        setBulkQuestions
    ] = useState([]);

    const [answerSequence, setAnswerSequence] = useState("");
    const [answerSequenceFeedback, setAnswerSequenceFeedback] = useState(null);

    const closedBulkCount = bulkQuestions.filter(
        (question) => question.questionType === "closed"
    ).length;

    const handleAnswerSequenceChange = (event) => {
        const rawValue = event.target.value;
        setAnswerSequence(normalizeAnswerSequence(rawValue));
        setAnswerSequenceFeedback(
            /[^a-e]/i.test(rawValue)
                ? { color: "warning", message: "Yalnız A, B, C, D, E qəbul edilir. Digər simvollar çıxarıldı." }
                : null
        );
    };

    const handleApplyAnswerSequence = () => {
        if (submitting) return;
        try {
            const nextQuestions = applyClosedAnswerSequence(bulkQuestions, answerSequence);
            setBulkQuestions(nextQuestions);
            setAnswerSequenceFeedback({
                color: "success",
                message: `${closedBulkCount} qapalı sualın cavabı sıra ilə yerləşdirildi.`
            });
        } catch (error) {
            setAnswerSequenceFeedback({ color: "danger", message: error.message });
        }
    };


    const [
        numberingMode,
        setNumberingMode
    ] = useState("auto");

    const [
        autoStartNumber,
        setAutoStartNumber
    ] = useState("");

    const [
        bulkInputKey,
        setBulkInputKey
    ] = useState(0);


    const totalQuestions =
        useMemo(() => {
            if (
                !exam?.sections ||
                !Array.isArray(
                    exam.sections
                )
            ) {
                return questions.length;
            }

            return exam.sections.reduce(
                (
                    total,
                    section
                ) => {
                    const from =
                        Number(
                            section.from ??
                                section.start ??
                                section.min ??
                                0
                        );

                    const to =
                        Number(
                            section.to ??
                                section.end ??
                                section.max ??
                                0
                        );

                    if (
                        from > 0 &&
                        to >= from
                    ) {
                        return (
                            total +
                            (to - from + 1)
                        );
                    }

                    return total;
                },
                0
            );
        }, [
            exam,
            questions.length
        ]);


    const maxExistingOrder =
        useMemo(() => {
            if (
                questions.length ===
                0
            ) {
                return 0;
            }

            return Math.max(
                ...questions.map(
                    (
                        question
                    ) =>
                        Number(
                            question.order
                        ) || 0
                )
            );
        }, [questions]);


    const loadData =
        async () => {
            try {
                setLoading(true);
                setError("");

                const token =
                    getToken();

                const [
                    examResponse,
                    questionsResponse
                ] =
                    await Promise.all([
                        getExamById(
                            examId,
                            token
                        ),
                        getQuestionsByExam(
                            examId,
                            token
                        )
                    ]);

                setExam(
                    examResponse?.exam ||
                        examResponse
                );

                const loadedQuestions =
                    questionsResponse?.questions ||
                    questionsResponse ||
                    [];

                setQuestions(
                    [...loadedQuestions].sort(
                        (
                            a,
                            b
                        ) =>
                            Number(
                                a.order
                            ) -
                            Number(
                                b.order
                            )
                    )
                );
            } catch (error) {
                setError(
                    getErrorMessage(
                        error,
                        "Məlumatlar yüklənərkən xəta baş verdi."
                    )
                );
            } finally {
                setLoading(false);
            }
        };


    useEffect(() => {
        if (examId) {
            loadData();
        }
    }, [examId]);


    useEffect(() => {
        return () => {
            if (
                singlePreviewUrl
            ) {
                URL.revokeObjectURL(
                    singlePreviewUrl
                );
            }

            bulkQuestions.forEach(
                (
                    question
                ) => {
                    if (
                        question.previewUrl
                    ) {
                        URL.revokeObjectURL(
                            question.previewUrl
                        );
                    }
                }
            );
        };
    }, [
        singlePreviewUrl,
        bulkQuestions
    ]);


    const handleSingleFormChange =
        (
            field,
            value
        ) => {
            setSingleForm(
                (
                    previous
                ) => ({
                    ...previous,
                    [field]:
                        value
                })
            );
        };


    const handleSingleTypeChange =
        (type) => {
            setSingleForm(
                (
                    previous
                ) => ({
                    ...previous,
                    questionType:
                        type,
                    correctAnswer:
                        "",
                    correctAnswers:
                        [],
                    variantCount:
                        type ===
                        "multiselect"
                            ? Math.max(
                                  Number(
                                      previous.variantCount
                                  ) ||
                                      MIN_VARIANTS,
                                  MIN_VARIANTS
                              )
                            : 0,
                    matchingLeft:
                        type ===
                        "matching"
                            ? previous
                                  .matchingLeft
                                  ?.length
                                ? previous.matchingLeft
                                : createMatchingLeft()
                            : [],
                    matchingRight:
                        type ===
                        "matching"
                            ? previous
                                  .matchingRight
                                  ?.length
                                ? previous.matchingRight
                                : createMatchingRight()
                            : [],
                    correctMatches:
                        {}
                })
            );
        };


    const handleSingleImageChange =
        (event) => {
            const file =
                event.target
                    .files?.[0];

            if (!file) {
                return;
            }

            if (
                file.size >
                MAX_FILE_SIZE
            ) {
                setError(
                    "Şəklin ölçüsü maksimum 10 MB ola bilər."
                );

                event.target.value =
                    "";

                return;
            }

            if (
                singlePreviewUrl
            ) {
                URL.revokeObjectURL(
                    singlePreviewUrl
                );
            }

            setSingleImage(
                file
            );

            setSinglePreviewUrl(
                URL.createObjectURL(
                    file
                )
            );

            setError("");
        };


    const clearSingleImage =
        () => {
            if (
                singlePreviewUrl
            ) {
                URL.revokeObjectURL(
                    singlePreviewUrl
                );
            }

            setSingleImage(
                null
            );

            setSinglePreviewUrl(
                ""
            );
        };


    const updateMatchingItem =
        (
            formType,
            side,
            id,
            field,
            value
        ) => {
            if (
                formType ===
                "single"
            ) {
                setSingleForm(
                    (
                        previous
                    ) => ({
                        ...previous,
                        [side]:
                            previous[
                                side
                            ].map(
                                (
                                    item
                                ) =>
                                    item.id ===
                                    id
                                        ? {
                                              ...item,
                                              [field]:
                                                  value
                                          }
                                        : item
                            )
                    })
                );

                return;
            }
        };


    const addMatchingItem =
        (
            formType,
            side
        ) => {
            if (
                formType ===
                "single"
            ) {
                setSingleForm(
                    (
                        previous
                    ) => ({
                        ...previous,
                        [side]: [
                            ...previous[
                                side
                            ],
                            {
                                id: createId(),
                                text: ""
                            }
                        ]
                    })
                );
            }
        };


    const removeMatchingItem =
        (
            formType,
            side,
            id
        ) => {
            if (
                formType ===
                "single"
            ) {
                setSingleForm(
                    (
                        previous
                    ) => ({
                        ...previous,
                        [side]:
                            previous[
                                side
                            ].filter(
                                (
                                    item
                                ) =>
                                    item.id !==
                                    id
                            ),
                        correctMatches:
                            Object.fromEntries(
                                Object.entries(
                                    previous.correctMatches ||
                                        {}
                                ).filter(
                                    (
                                        [
                                            key
                                        ]
                                    ) =>
                                        key !==
                                        id
                                )
                            )
                    })
                );
            }
        };


    const updateSingleCorrectMatch =
        (
            leftId,
            rightId
        ) => {
            setSingleForm(
                (
                    previous
                ) => {
                    const nextMatches =
                        {
                            ...previous.correctMatches
                        };

                    if (
                        rightId
                    ) {
                        nextMatches[
                            leftId
                        ] = [
                            rightId
                        ];
                    } else {
                        delete nextMatches[
                            leftId
                        ];
                    }

                    return {
                        ...previous,
                        correctMatches:
                            nextMatches
                    };
                }
            );
        };


    const validateOrder =
        (
            order,
            ignoredId = null,
            usedOrders = []
        ) => {
            const number =
                Number(order);

            if (
                !Number.isInteger(
                    number
                ) ||
                number < 1
            ) {
                return "Sual nömrəsi düzgün deyil.";
            }

            if (
                totalQuestions >
                    0 &&
                number >
                    totalQuestions
            ) {
                return `Sual nömrəsi maksimum ${totalQuestions} ola bilər.`;
            }

            const existingOrders =
                new Set(
                    questions
                        .filter(
                            (
                                question
                            ) =>
                                question._id !==
                                ignoredId
                        )
                        .map(
                            (
                                question
                            ) =>
                                Number(
                                    question.order
                                )
                        )
                );

            if (
                existingOrders.has(
                    number
                ) &&
                !usedOrders.includes(
                    number
                )
            ) {
                return `Sual №${number} artıq mövcuddur.`;
            }

            if (
                usedOrders.includes(
                    number
                )
            ) {
                return `Sual №${number} bu siyahıda təkrarlanır.`;
            }

            return "";
        };


    const validateQuestion =
        (
            question
        ) => {
            const orderError =
                validateOrder(
                    question.order
                );

            if (
                orderError
            ) {
                return orderError;
            }

            if (
                !question.questionType
            ) {
                return "Sual tipi seçilməlidir.";
            }

            if (
                !question.file &&
                !question.image
            ) {
                return "Sual şəkli seçilməlidir.";
            }

            if (
                question.questionType ===
                "closed"
            ) {
                if (
                    !question.correctAnswer
                ) {
                    return "Düzgün cavab seçilməlidir.";
                }
            }

            if (
                question.questionType ===
                "multiselect"
            ) {
                const count =
                    Number(
                        question.variantCount
                    );

                if (
                    count <
                        MIN_VARIANTS ||
                    count >
                        MAX_VARIANTS
                ) {
                    return `Variant sayı ${MIN_VARIANTS}-${MAX_VARIANTS} aralığında olmalıdır.`;
                }

                if (
                    !Array.isArray(
                        question.correctAnswers
                    ) ||
                    question.correctAnswers.length ===
                        0
                ) {
                    return "Ən azı bir düzgün cavab seçilməlidir.";
                }

                const invalidAnswer =
                    question.correctAnswers.some(
                        (
                            answer
                        ) => {
                            const code =
                                String(
                                    answer
                                ).toUpperCase();

                            const index =
                                code.charCodeAt(
                                    0
                                ) -
                                65;

                            return (
                                index < 0 ||
                                index >=
                                    count
                            );
                        }
                    );

                if (
                    invalidAnswer
                ) {
                    return "Çoxseçimli sualın düzgün cavabları variant sayına uyğun deyil.";
                }
            }

            if (
                question.questionType ===
                "open"
            ) {
                if (
                    !String(
                        question.correctAnswer ||
                            ""
                    ).trim()
                ) {
                    return "Düzgün cavab yazılmalıdır.";
                }
            }

            if (
                question.questionType ===
                "matching"
            ) {
                const left =
                    question.matchingLeft ||
                    [];

                const right =
                    question.matchingRight ||
                    [];

                if (
                    left.length <
                        2 ||
                    right.length <
                        2
                ) {
                    return "Uyğunlaşdırma üçün ən azı 2 sol və 2 sağ variant olmalıdır.";
                }

                if (
                    left.some(
                        (
                            item
                        ) =>
                            !String(
                                item.text ||
                                    ""
                            ).trim()
                    ) ||
                    right.some(
                        (
                            item
                        ) =>
                            !String(
                                item.text ||
                                    ""
                            ).trim()
                    )
                ) {
                    return "Uyğunlaşdırma variantlarının hamısı doldurulmalıdır.";
                }

                const missingMatch =
                    left.some(
                        (
                            item
                        ) =>
                            !question
                                .correctMatches?.[
                                item.id
                            ]?.length
                    );

                if (
                    missingMatch
                ) {
                    return "Bütün sol variantlar üçün düzgün uyğunluq seçilməlidir.";
                }
            }

            return "";
        };


    const handleSingleSubmit =
        async (
            event
        ) => {
            event.preventDefault();

            setError("");
            setSuccess("");

            if (!singleImage) {
                setError(
                    "Sual şəkli seçilməlidir."
                );

                return;
            }

            const validationError =
                validateQuestion({
                    ...singleForm,
                    file: singleImage
                });

            if (
                validationError
            ) {
                setError(
                    validationError
                );

                return;
            }

            try {
                setSubmitting(
                    true
                );

                const token =
                    getToken();

                await uploadQuestion({
                    examId,
                    order: Number(
                        singleForm.order
                    ),
                    questionType:
                        singleForm.questionType,
                    correctAnswer:
                        singleForm.correctAnswer ||
                        "",
                    correctAnswers:
                        singleForm.correctAnswers ||
                        [],
                    variantCount:
                        Number(
                            singleForm.variantCount
                        ) || 0,
                    matchingLeft:
                        singleForm.matchingLeft ||
                        [],
                    matchingRight:
                        singleForm.matchingRight ||
                        [],
                    correctMatches:
                        singleForm.correctMatches ||
                        {},
                    image:
                        singleImage,
                    token
                });

                setSuccess(
                    "Sual uğurla əlavə edildi."
                );

                clearSingleImage();

                setSingleForm(
                    createEmptyQuestion(
                        maxExistingOrder +
                            1
                    )
                );

                await loadData();
            } catch (error) {
                setError(
                    getErrorMessage(
                        error,
                        "Sual əlavə edilərkən xəta baş verdi."
                    )
                );
            } finally {
                setSubmitting(
                    false
                );
            }
        };


    const getDefaultStartNumber =
        () => {
            if (
                autoStartNumber !==
                ""
            ) {
                const number =
                    Number(
                        autoStartNumber
                    );

                if (
                    Number.isInteger(
                        number
                    ) &&
                    number > 0
                ) {
                    return number;
                }
            }

            return (
                maxExistingOrder +
                1
            );
        };


    const handleBulkFilesChange =
        (
            event
        ) => {
            const files =
                Array.from(
                    event.target
                        .files || []
                );

            if (
                files.length ===
                0
            ) {
                return;
            }

            if (
                files.length >
                MAX_BULK_FILES
            ) {
                setError(
                    `Bir dəfəyə maksimum ${MAX_BULK_FILES} şəkil seçə bilərsiniz.`
                );

                setBulkInputKey(
                    (
                        previous
                    ) =>
                        previous + 1
                );

                return;
            }

            const invalidFile =
                files.find(
                    (
                        file
                    ) =>
                        file.size >
                        MAX_FILE_SIZE
                );

            if (
                invalidFile
            ) {
                setError(
                    `"${invalidFile.name}" faylının ölçüsü 10 MB-dan böyükdür.`
                );

                setBulkInputKey(
                    (
                        previous
                    ) =>
                        previous + 1
                );

                return;
            }

            const startNumber =
                getDefaultStartNumber();

            const newQuestions =
                files.map(
                    (
                        file,
                        index
                    ) => {
                        const question =
                            createEmptyQuestion(
                                startNumber +
                                    index
                            );

                        return {
                            ...question,
                            id: createId(),
                            file,
                            previewUrl:
                                URL.createObjectURL(
                                    file
                                )
                        };
                    }
                );

            setBulkQuestions(
                newQuestions
            );
            setAnswerSequence("");
            setAnswerSequenceFeedback(null);

            setError("");
            setSuccess("");

            setBulkInputKey(
                (
                    previous
                ) =>
                    previous + 1
            );
        };


    const updateBulkQuestion =
        (
            id,
            field,
            value
        ) => {
            setAnswerSequenceFeedback(null);
            setBulkQuestions(
                (
                    previous
                ) =>
                    previous.map(
                        (
                            question
                        ) =>
                            question.id ===
                            id
                                ? {
                                      ...question,
                                      [field]:
                                          value
                                  }
                                : question
                    )
            );
        };


    const handleBulkQuestionType =
        (
            id,
            type
        ) => {
            setAnswerSequenceFeedback(null);
            setBulkQuestions(
                (
                    previous
                ) =>
                    previous.map(
                        (
                            question
                        ) => {
                            if (
                                question.id !==
                                id
                            ) {
                                return question;
                            }

                            return {
                                ...question,
                                questionType:
                                    type,
                                correctAnswer:
                                    "",
                                correctAnswers:
                                    [],
                                variantCount:
                                    type ===
                                    "multiselect"
                                        ? Math.max(
                                              Number(
                                                  question.variantCount
                                              ) ||
                                                  MIN_VARIANTS,
                                              MIN_VARIANTS
                                          )
                                        : 0,
                                matchingLeft:
                                    type ===
                                    "matching"
                                        ? question
                                              .matchingLeft
                                              ?.length
                                            ? question.matchingLeft
                                            : createMatchingLeft()
                                        : [],
                                matchingRight:
                                    type ===
                                    "matching"
                                        ? question
                                              .matchingRight
                                              ?.length
                                            ? question.matchingRight
                                            : createMatchingRight()
                                        : [],
                                correctMatches:
                                    {}
                            };
                        }
                    )
            );
        };


    const removeBulkQuestion =
        (id) => {
            setAnswerSequenceFeedback(null);
            setBulkQuestions(
                (
                    previous
                ) => {
                    const target =
                        previous.find(
                            (
                                question
                            ) =>
                                question.id ===
                                id
                        );

                    if (
                        target?.previewUrl
                    ) {
                        URL.revokeObjectURL(
                            target.previewUrl
                        );
                    }

                    return previous.filter(
                        (
                            question
                        ) =>
                            question.id !==
                            id
                    );
                }
            );
        };


    const handleBulkNumberingMode =
        (
            value
        ) => {
            setNumberingMode(
                value
            );

            if (
                value ===
                "auto"
            ) {
                const start =
                    getDefaultStartNumber();

                setBulkQuestions(
                    (
                        previous
                    ) =>
                        previous.map(
                            (
                                question,
                                index
                            ) => ({
                                ...question,
                                order:
                                    start +
                                    index
                            })
                        )
                );
            }
        };


    const handleAutoStartNumberChange =
        (
            value
        ) => {
            setAutoStartNumber(
                value
            );

            if (
                numberingMode !==
                "auto"
            ) {
                return;
            }

            const start =
                Number(value);

            if (
                !Number.isInteger(
                    start
                ) ||
                start < 1
            ) {
                return;
            }

            setBulkQuestions(
                (
                    previous
                ) =>
                    previous.map(
                        (
                            question,
                            index
                        ) => ({
                            ...question,
                            order:
                                start +
                                index
                        })
                    )
            );
        };


    const updateBulkMatchingItem =
        (
            questionId,
            side,
            itemId,
            value
        ) => {
            setBulkQuestions(
                (
                    previous
                ) =>
                    previous.map(
                        (
                            question
                        ) => {
                            if (
                                question.id !==
                                questionId
                            ) {
                                return question;
                            }

                            return {
                                ...question,
                                [side]:
                                    question[
                                        side
                                    ].map(
                                        (
                                            item
                                        ) =>
                                            item.id ===
                                            itemId
                                                ? {
                                                      ...item,
                                                      text:
                                                          value
                                                  }
                                                : item
                                    )
                            };
                        }
                    )
            );
        };


    const addBulkMatchingItem =
        (
            questionId,
            side
        ) => {
            setBulkQuestions(
                (
                    previous
                ) =>
                    previous.map(
                        (
                            question
                        ) =>
                            question.id ===
                            questionId
                                ? {
                                      ...question,
                                      [side]: [
                                          ...question[
                                              side
                                          ],
                                          {
                                              id: createId(),
                                              text: ""
                                          }
                                      ]
                                  }
                                : question
                    )
            );
        };


    const removeBulkMatchingItem =
        (
            questionId,
            side,
            itemId
        ) => {
            setBulkQuestions(
                (
                    previous
                ) =>
                    previous.map(
                        (
                            question
                        ) => {
                            if (
                                question.id !==
                                questionId
                            ) {
                                return question;
                            }

                            const nextMatches =
                                Object.fromEntries(
                                    Object.entries(
                                        question.correctMatches ||
                                            {}
                                    ).filter(
                                        (
                                            [
                                                key
                                            ]
                                        ) =>
                                            key !==
                                            itemId
                                    )
                                );

                            return {
                                ...question,
                                [side]:
                                    question[
                                        side
                                    ].filter(
                                        (
                                            item
                                        ) =>
                                            item.id !==
                                            itemId
                                    ),
                                correctMatches:
                                    nextMatches
                            };
                        }
                    )
            );
        };


    const updateBulkCorrectMatch =
        (
            questionId,
            leftId,
            rightId
        ) => {
            setBulkQuestions(
                (
                    previous
                ) =>
                    previous.map(
                        (
                            question
                        ) => {
                            if (
                                question.id !==
                                questionId
                            ) {
                                return question;
                            }

                            const nextMatches =
                                {
                                    ...question.correctMatches
                                };

                            if (
                                rightId
                            ) {
                                nextMatches[
                                    leftId
                                ] = [
                                    rightId
                                ];
                            } else {
                                delete nextMatches[
                                    leftId
                                ];
                            }

                            return {
                                ...question,
                                correctMatches:
                                    nextMatches
                            };
                        }
                    )
            );
        };


    const validateBulkQuestions =
        () => {
            if (
                bulkQuestions.length ===
                0
            ) {
                return "Ən azı bir şəkil seçilməlidir.";
            }

            const usedOrders =
                [];

            for (
                const question of bulkQuestions
            ) {
                const order =
                    Number(
                        question.order
                    );

                if (
                    !Number.isInteger(
                        order
                    ) ||
                    order < 1
                ) {
                    return "Bütün sual nömrələri düzgün olmalıdır.";
                }

                if (
                    totalQuestions >
                        0 &&
                    order >
                        totalQuestions
                ) {
                    return `Sual nömrəsi maksimum ${totalQuestions} ola bilər.`;
                }

                if (
                    usedOrders.includes(
                        order
                    )
                ) {
                    return `Sual №${order} təkrarlanır.`;
                }

                usedOrders.push(
                    order
                );

                const existing =
                    questions.find(
                        (
                            item
                        ) =>
                            Number(
                                item.order
                            ) ===
                                order
                    );

                if (
                    existing
                ) {
                    return `Sual №${order} artıq mövcuddur.`;
                }

                const questionError =
                    validateQuestion(
                        question
                    );

                if (
                    questionError
                ) {
                    return `№${order}: ${questionError}`;
                }
            }

            return "";
        };


    const handleBulkSubmit =
        async (
            event
        ) => {
            event.preventDefault();

            setError("");
            setSuccess("");

            const validationError =
                validateBulkQuestions();

            if (
                validationError
            ) {
                setError(
                    validationError
                );

                return;
            }

            try {
                setSubmitting(
                    true
                );

                const token =
                    getToken();

                const metadata =
                    bulkQuestions.map(
                        (
                            question
                        ) => ({
                            order:
                                Number(
                                    question.order
                                ),
                            questionType:
                                question.questionType,
                            variantCount:
                                question.questionType ===
                                "multiselect"
                                    ? Number(
                                          question.variantCount
                                      )
                                    : 0,
                            correctAnswer:
                                question.correctAnswer ||
                                "",
                            correctAnswers:
                                Array.isArray(
                                    question.correctAnswers
                                )
                                    ? question.correctAnswers
                                    : [],
                            matchingLeft:
                                question.questionType ===
                                "matching"
                                    ? question.matchingLeft
                                    : [],
                            matchingRight:
                                question.questionType ===
                                "matching"
                                    ? question.matchingRight
                                    : [],
                            correctMatches:
                                question.questionType ===
                                "matching"
                                    ? question.correctMatches
                                    : {}
                        })
                    );

                const images =
                    bulkQuestions.map(
                        (
                            question
                        ) =>
                            question.file
                    );

                await uploadBulkQuestions(
                    examId,
                    metadata,
                    images,
                    token
                );

                bulkQuestions.forEach(
                    (
                        question
                    ) => {
                        if (
                            question.previewUrl
                        ) {
                            URL.revokeObjectURL(
                                question.previewUrl
                            );
                        }
                    }
                );

                setBulkQuestions(
                    []
                );
                setAnswerSequence("");
                setAnswerSequenceFeedback(null);

                setSuccess(
                    `${images.length} sual uğurla əlavə edildi.`
                );

                await loadData();
            } catch (error) {
                setError(
                    getErrorMessage(
                        error,
                        "Çoxlu suallar əlavə edilərkən xəta baş verdi."
                    )
                );
            } finally {
                setSubmitting(
                    false
                );
            }
        };


    const handleDelete =
        async (
            id
        ) => {
            const confirmed =
                window.confirm(
                    "Bu sualı silmək istədiyinizə əminsiniz?"
                );

            if (
                !confirmed
            ) {
                return;
            }

            try {
                setDeletingId(
                    id
                );

                setError("");
                setSuccess("");

                const token =
                    getToken();

                await deleteQuestion(
                    id,
                    token
                );

                setQuestions(
                    (
                        previous
                    ) =>
                        previous.filter(
                            (
                                question
                            ) =>
                                question._id !==
                                id
                        )
                );

                setSuccess(
                    "Sual uğurla silindi."
                );
            } catch (error) {
                setError(
                    getErrorMessage(
                        error,
                        "Sual silinərkən xəta baş verdi."
                    )
                );
            } finally {
                setDeletingId(
                    null
                );
            }
        };


    const handleDragStart =
        (
            event,
            questionId
        ) => {
            if (
                reordering
            ) {
                return;
            }

            setDraggedQuestionId(
                questionId
            );

            event.dataTransfer.effectAllowed =
                "move";

            event.dataTransfer.setData(
                "text/plain",
                questionId
            );
        };


    const handleDragOver =
        (
            event,
            questionId
        ) => {
            if (
                reordering
            ) {
                return;
            }

            event.preventDefault();

            event.dataTransfer.dropEffect =
                "move";

            if (
                questionId !==
                draggedQuestionId
            ) {
                setDragOverQuestionId(
                    questionId
                );
            }
        };


    const handleDragLeave =
        () => {
            setDragOverQuestionId(
                null
            );
        };


    const handleDrop =
        async (
            event,
            targetQuestionId
        ) => {
            event.preventDefault();

            if (
                reordering
            ) {
                return;
            }

            const sourceQuestionId =
                draggedQuestionId ||
                event.dataTransfer.getData(
                    "text/plain"
                );

            setDragOverQuestionId(
                null
            );

            if (
                !sourceQuestionId ||
                sourceQuestionId ===
                    targetQuestionId
            ) {
                setDraggedQuestionId(
                    null
                );

                return;
            }

            const sourceIndex =
                questions.findIndex(
                    (
                        question
                    ) =>
                        question._id ===
                        sourceQuestionId
                );

            const targetIndex =
                questions.findIndex(
                    (
                        question
                    ) =>
                        question._id ===
                        targetQuestionId
                );

            if (
                sourceIndex ===
                    -1 ||
                targetIndex ===
                    -1
            ) {
                setDraggedQuestionId(
                    null
                );

                return;
            }

            const reorderedQuestions =
                [
                    ...questions
                ];

            const [
                movedQuestion
            ] =
                reorderedQuestions.splice(
                    sourceIndex,
                    1
                );

            reorderedQuestions.splice(
                targetIndex,
                0,
                movedQuestion
            );

            const updatedQuestions =
                reorderedQuestions.map(
                    (
                        question,
                        index
                    ) => ({
                        ...question,
                        order:
                            index + 1
                    })
                );

            const items =
                updatedQuestions.map(
                    (
                        question
                    ) => ({
                        id:
                            question._id,
                        order:
                            Number(
                                question.order
                            )
                    })
                );

            try {
                setReordering(
                    true
                );

                setError("");
                setSuccess("");

                setQuestions(
                    updatedQuestions
                );

                const token =
                    getToken();

                await reorderQuestions(
                    examId,
                    items,
                    token
                );

                setSuccess(
                    "Sualların sıralaması uğurla yeniləndi."
                );
            } catch (error) {
                setError(
                    getErrorMessage(
                        error,
                        "Sualların sıralaması yenilənərkən xəta baş verdi."
                    )
                );

                await loadData();
            } finally {
                setReordering(
                    false
                );

                setDraggedQuestionId(
                    null
                );

                setDragOverQuestionId(
                    null
                );
            }
        };


    const handleDragEnd =
        () => {
            setDraggedQuestionId(
                null
            );

            setDragOverQuestionId(
                null
            );
        };


    const renderQuestionTypeFields =
        (
            question,
            isBulk = false
        ) => {
            const update =
                (
                    field,
                    value
                ) => {
                    if (
                        isBulk
                    ) {
                        updateBulkQuestion(
                            question.id,
                            field,
                            value
                        );
                    } else {
                        handleSingleFormChange(
                            field,
                            value
                        );
                    }
                };

            if (
                question.questionType ===
                "closed"
            ) {
                return (
                    <div className="rounded-xl border bg-gray-50 p-4">
                        <CFormLabel>
                            Düzgün cavab
                        </CFormLabel>

                        {isBulk ? (
                            <div role="group" aria-label="Düzgün cavab" className="grid grid-cols-5 gap-2">
                                {CLOSED_ANSWERS.map((answer) => (
                                    <CButton
                                        key={answer}
                                        type="button"
                                        color="primary"
                                        variant={question.correctAnswer === answer ? undefined : "outline"}
                                        aria-pressed={question.correctAnswer === answer}
                                        disabled={submitting}
                                        onClick={() => update("correctAnswer", answer)}
                                        className="min-h-10 px-0 font-semibold"
                                    >
                                        {answer}
                                    </CButton>
                                ))}
                            </div>
                        ) : (
                        <CFormSelect
                            value={
                                question.correctAnswer ||
                                ""
                            }
                            onChange={(
                                event
                            ) =>
                                update(
                                    "correctAnswer",
                                    event.target
                                        .value
                                )
                            }
                        >
                            <option value="">
                                Cavab seçin
                            </option>

                            {[
                                "A",
                                "B",
                                "C",
                                "D",
                                "E",
                                "F",
                                "G",
                                "H",
                                "I",
                                "J"
                            ]
                                .slice(
                                    0,
                                    Math.max(
                                        Number(
                                            question.variantCount
                                        ) ||
                                            5,
                                        5
                                    )
                                )
                                .map(
                                    (
                                        answer
                                    ) => (
                                        <option
                                            key={
                                                answer
                                            }
                                            value={
                                                answer
                                            }
                                        >
                                            {
                                                answer
                                            }
                                        </option>
                                    )
                                )}
                        </CFormSelect>
                        )}
                    </div>
                );
            }

            if (
                question.questionType ===
                "multiselect"
            ) {
                const count =
                    Math.min(
                        Math.max(
                            Number(
                                question.variantCount
                            ) ||
                                MIN_VARIANTS,
                            MIN_VARIANTS
                        ),
                        MAX_VARIANTS
                    );

                const answers =
                    Array.isArray(
                        question.correctAnswers
                    )
                        ? question.correctAnswers
                        : [];

                return (
                    <div className="space-y-4 rounded-xl border bg-gray-50 p-4">
                        <div>
                            <CFormLabel>
                                Variant sayı
                            </CFormLabel>

                            <CFormInput
                                type="number"
                                min={
                                    MIN_VARIANTS
                                }
                                max={
                                    MAX_VARIANTS
                                }
                                value={
                                    question.variantCount ||
                                    MIN_VARIANTS
                                }
                                onChange={(
                                    event
                                ) => {
                                    const value =
                                        Math.min(
                                            Math.max(
                                                Number(
                                                    event
                                                        .target
                                                        .value
                                                ) ||
                                                    MIN_VARIANTS,
                                                MIN_VARIANTS
                                            ),
                                            MAX_VARIANTS
                                        );

                                    update(
                                        "variantCount",
                                        value
                                    );

                                    update(
                                        "correctAnswers",
                                        answers.filter(
                                            (
                                                answer
                                            ) => {
                                                const index =
                                                    answer.charCodeAt(
                                                        0
                                                    ) -
                                                    65;

                                                return (
                                                    index <
                                                    value
                                                );
                                            }
                                        )
                                    );
                                }}
                            />
                        </div>

                        <div>
                            <CFormLabel>
                                Düzgün cavablar
                            </CFormLabel>

                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                                {Array.from(
                                    {
                                        length:
                                            count
                                    },
                                    (
                                        _,
                                        index
                                    ) => {
                                        const answer =
                                            String.fromCharCode(
                                                65 +
                                                    index
                                            );

                                        return (
                                            <CFormCheck
                                                key={
                                                    answer
                                                }
                                                type="checkbox"
                                                label={
                                                    answer
                                                }
                                                checked={answers.includes(
                                                    answer
                                                )}
                                                onChange={() => {
                                                    const next =
                                                        answers.includes(
                                                            answer
                                                        )
                                                            ? answers.filter(
                                                                  (
                                                                      item
                                                                  ) =>
                                                                      item !==
                                                                      answer
                                                              )
                                                            : [
                                                                  ...answers,
                                                                  answer
                                                              ];

                                                    update(
                                                        "correctAnswers",
                                                        next
                                                    );
                                                }}
                                            />
                                        );
                                    }
                                )}
                            </div>
                        </div>
                    </div>
                );
            }

            if (
                question.questionType ===
                "open"
            ) {
                return (
                    <div className="rounded-xl border bg-gray-50 p-4">
                        <CFormLabel>
                            Düzgün cavab
                        </CFormLabel>

                        <CFormInput
                            value={
                                question.correctAnswer ||
                                ""
                            }
                            onChange={(
                                event
                            ) =>
                                update(
                                    "correctAnswer",
                                    event.target
                                        .value
                                )
                            }
                            placeholder="Düzgün cavabı yazın"
                        />
                    </div>
                );
            }

            if (
                question.questionType ===
                "matching"
            ) {
                const left =
                    question.matchingLeft ||
                    [];

                const right =
                    question.matchingRight ||
                    [];

                const matches =
                    question.correctMatches ||
                    {};

                return (
                    <div className="space-y-5 rounded-xl border bg-gray-50 p-4">
                        <div className="grid gap-5 lg:grid-cols-2">
                            <div>
                                <div className="mb-3 flex items-center justify-between">
                                    <CFormLabel className="mb-0">
                                        Sol tərəf
                                    </CFormLabel>

                                    <CButton
                                        color="light"
                                        size="sm"
                                        onClick={() =>
                                            isBulk
                                                ? addBulkMatchingItem(
                                                      question.id,
                                                      "matchingLeft"
                                                  )
                                                : addMatchingItem(
                                                      "single",
                                                      "matchingLeft"
                                                  )
                                        }
                                    >
                                        <FiPlus className="mr-1" />
                                        Əlavə et
                                    </CButton>
                                </div>

                                <div className="space-y-2">
                                    {left.map(
                                        (
                                            item,
                                            index
                                        ) => (
                                            <div
                                                key={
                                                    item.id
                                                }
                                                className="flex gap-2"
                                            >
                                                <CFormInput
                                                    value={
                                                        item.text
                                                    }
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        isBulk
                                                            ? updateBulkMatchingItem(
                                                                  question.id,
                                                                  "matchingLeft",
                                                                  item.id,
                                                                  event
                                                                      .target
                                                                      .value
                                                              )
                                                            : updateMatchingItem(
                                                                  "single",
                                                                  "matchingLeft",
                                                                  item.id,
                                                                  "text",
                                                                  event
                                                                      .target
                                                                      .value
                                                              )
                                                    }
                                                    placeholder={`Sol ${index + 1}`}
                                                />

                                                <CButton
                                                    color="danger"
                                                    variant="outline"
                                                    onClick={() =>
                                                        isBulk
                                                            ? removeBulkMatchingItem(
                                                                  question.id,
                                                                  "matchingLeft",
                                                                  item.id
                                                              )
                                                            : removeMatchingItem(
                                                                  "single",
                                                                  "matchingLeft",
                                                                  item.id
                                                              )
                                                    }
                                                >
                                                    <CIcon
                                                        icon={
                                                            cilX
                                                        }
                                                    />
                                                </CButton>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>

                            <div>
                                <div className="mb-3 flex items-center justify-between">
                                    <CFormLabel className="mb-0">
                                        Sağ tərəf
                                    </CFormLabel>

                                    <CButton
                                        color="light"
                                        size="sm"
                                        onClick={() =>
                                            isBulk
                                                ? addBulkMatchingItem(
                                                      question.id,
                                                      "matchingRight"
                                                  )
                                                : addMatchingItem(
                                                      "single",
                                                      "matchingRight"
                                                  )
                                        }
                                    >
                                        <FiPlus className="mr-1" />
                                        Əlavə et
                                    </CButton>
                                </div>

                                <div className="space-y-2">
                                    {right.map(
                                        (
                                            item,
                                            index
                                        ) => (
                                            <div
                                                key={
                                                    item.id
                                                }
                                                className="flex gap-2"
                                            >
                                                <CFormInput
                                                    value={
                                                        item.text
                                                    }
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        isBulk
                                                            ? updateBulkMatchingItem(
                                                                  question.id,
                                                                  "matchingRight",
                                                                  item.id,
                                                                  event
                                                                      .target
                                                                      .value
                                                              )
                                                            : updateMatchingItem(
                                                                  "single",
                                                                  "matchingRight",
                                                                  item.id,
                                                                  "text",
                                                                  event
                                                                      .target
                                                                      .value
                                                              )
                                                    }
                                                    placeholder={`Sağ ${index + 1}`}
                                                />

                                                <CButton
                                                    color="danger"
                                                    variant="outline"
                                                    onClick={() =>
                                                        isBulk
                                                            ? removeBulkMatchingItem(
                                                                  question.id,
                                                                  "matchingRight",
                                                                  item.id
                                                              )
                                                            : removeMatchingItem(
                                                                  "single",
                                                                  "matchingRight",
                                                                  item.id
                                                              )
                                                    }
                                                >
                                                    <CIcon
                                                        icon={
                                                            cilX
                                                        }
                                                    />
                                                </CButton>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <CFormLabel>
                                Düzgün uyğunluqlar
                            </CFormLabel>

                            <div className="space-y-2">
                                {left.map(
                                    (
                                        item
                                    ) => {
                                        const selected =
                                            matches[
                                                item.id
                                            ]?.[0] ||
                                            "";

                                        return (
                                            <div
                                                key={
                                                    item.id
                                                }
                                                className="grid gap-2 rounded-lg border bg-white p-3 sm:grid-cols-2"
                                            >
                                                <div className="flex items-center text-sm font-medium">
                                                    {
                                                        item.text ||
                                                        "Sol variant"
                                                    }
                                                </div>

                                                <CFormSelect
                                                    value={
                                                        selected
                                                    }
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        isBulk
                                                            ? updateBulkCorrectMatch(
                                                                  question.id,
                                                                  item.id,
                                                                  event
                                                                      .target
                                                                      .value
                                                              )
                                                            : updateSingleCorrectMatch(
                                                                  item.id,
                                                                  event
                                                                      .target
                                                                      .value
                                                              )
                                                    }
                                                >
                                                    <option value="">
                                                        Uyğun variant seçin
                                                    </option>

                                                    {right.map(
                                                        (
                                                            rightItem
                                                        ) => (
                                                            <option
                                                                key={
                                                                    rightItem.id
                                                                }
                                                                value={
                                                                    rightItem.id
                                                                }
                                                            >
                                                                {
                                                                    rightItem.text
                                                                }
                                                            </option>
                                                        )
                                                    )}
                                                </CFormSelect>
                                            </div>
                                        );
                                    }
                                )}
                            </div>
                        </div>
                    </div>
                );
            }

            return null;
        };


    if (
        loading
    ) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <CSpinner />
            </div>
        );
    }


    return (
        <>
            <Helmet>
                <title>
                    Sualların idarə edilməsi
                    
                </title>
            </Helmet>

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="mb-1 text-2xl font-bold text-gray-900">
                            Sualların idarə edilməsi
                        </h1>

                        <p className="mb-0 text-sm text-gray-500">
                            {exam?.title ||
                                exam?.name ||
                                "İmtahan"}
                        </p>
                    </div>

                    <CButton
                        color="light"
                        onClick={() =>
                            navigate(
                                `/admin/exams`
                            )
                        }
                    >
                        <CIcon
                            icon={
                                cilArrowLeft
                            }
                            className="me-2"
                        />
                        Geri
                    </CButton>
                </div>

                {error && (
                    <CAlert
                        color="danger"
                        dismissible
                        onClose={() =>
                            setError("")
                        }
                    >
                        {error}
                    </CAlert>
                )}

                {success && (
                    <CAlert
                        color="success"
                        dismissible
                        onClose={() =>
                            setSuccess("")
                        }
                    >
                        {success}
                    </CAlert>
                )}

                <CCard>
                    <CCardHeader>
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <div>
                                <h2 className="mb-1 text-lg font-semibold">
                                    Sual əlavə et
                                </h2>

                                <p className="mb-0 text-sm text-gray-500">
                                    Tək və ya çoxlu sual əlavə edə bilərsiniz.
                                </p>
                            </div>

                            <div className="flex rounded-xl bg-gray-100 p-1">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setMode(
                                            "single"
                                        )
                                    }
                                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                        mode ===
                                        "single"
                                            ? "bg-white text-primary shadow-sm"
                                            : "text-gray-600"
                                    }`}
                                >
                                    Tək sual
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setMode(
                                            "bulk"
                                        )
                                    }
                                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                        mode ===
                                        "bulk"
                                            ? "bg-white text-primary shadow-sm"
                                            : "text-gray-600"
                                    }`}
                                >
                                    Çoxlu sual
                                </button>
                            </div>
                        </div>
                    </CCardHeader>

                    <CCardBody>
                        {mode ===
                            "single" && (
                            <form
                                onSubmit={
                                    handleSingleSubmit
                                }
                                className="space-y-6"
                            >
                                <CRow className="g-4">
                                    <CCol
                                        md={
                                            4
                                        }
                                    >
                                        <CFormLabel>
                                            Sual nömrəsi
                                        </CFormLabel>

                                        <CFormInput
                                            type="number"
                                            min="1"
                                            value={
                                                singleForm.order
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                handleSingleFormChange(
                                                    "order",
                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                        />
                                    </CCol>

                                    <CCol
                                        md={
                                            8
                                        }
                                    >
                                        <CFormLabel>
                                            Sual tipi
                                        </CFormLabel>

                                        <CFormSelect
                                            value={
                                                singleForm.questionType
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                handleSingleTypeChange(
                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                        >
                                            {QUESTION_TYPES.map(
                                                (
                                                    type
                                                ) => (
                                                    <option
                                                        key={
                                                            type.value
                                                        }
                                                        value={
                                                            type.value
                                                        }
                                                    >
                                                        {
                                                            type.label
                                                        }
                                                    </option>
                                                )
                                            )}
                                        </CFormSelect>
                                    </CCol>
                                </CRow>

                                <div>
                                    <CFormLabel>
                                        Sual şəkli
                                    </CFormLabel>

                                    <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center transition hover:border-primary hover:bg-gray-100">
                                        <FiUpload className="mb-2 text-2xl text-gray-500" />

                                        <span className="text-sm font-medium text-gray-700">
                                            Şəkil seçin
                                        </span>

                                        <span className="mt-1 text-xs text-gray-500">
                                            JPG, PNG və WEBP · maksimum 10 MB
                                        </span>

                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={
                                                handleSingleImageChange
                                            }
                                        />
                                    </label>

                                    {singleImage && (
                                        <div className="mt-4 rounded-xl border p-3">
                                            <div className="mb-3 flex items-center justify-between">
                                                <span className="truncate text-sm font-medium">
                                                    {
                                                        singleImage.name
                                                    }
                                                </span>

                                                <CButton
                                                    color="danger"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={
                                                        clearSingleImage
                                                    }
                                                >
                                                    <CIcon
                                                        icon={
                                                            cilX
                                                        }
                                                    />
                                                </CButton>
                                            </div>

                                            {singlePreviewUrl && (
                                                <img
                                                    src={
                                                        singlePreviewUrl
                                                    }
                                                    alt="Sual önizləməsi"
                                                    className="max-h-[400px] w-full rounded-xl object-contain bg-gray-50"
                                                />
                                            )}
                                        </div>
                                    )}
                                </div>

                                {renderQuestionTypeFields(
                                    singleForm
                                )}

                                <div className="flex justify-end">
                                    <CButton
                                        color="primary"
                                        type="submit"
                                        disabled={
                                            submitting
                                        }
                                    >
                                        {submitting ? (
                                            <>
                                                <CSpinner
                                                    size="sm"
                                                    className="me-2"
                                                />
                                                Əlavə edilir...
                                            </>
                                        ) : (
                                            <>
                                                <FiPlus className="mr-2" />
                                                Sual əlavə et
                                            </>
                                        )}
                                    </CButton>
                                </div>
                            </form>
                        )}

                        {mode ===
                            "bulk" && (
                            <form
                                onSubmit={
                                    handleBulkSubmit
                                }
                                className="space-y-6"
                            >
                                <div>
                                    <CFormLabel>
                                        Sual şəkilləri
                                    </CFormLabel>

                                    <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center transition hover:border-primary hover:bg-gray-100">
                                        <CIcon
                                            icon={
                                                cilCloudUpload
                                            }
                                            size="xl"
                                            className="mb-2 text-gray-500"
                                        />

                                        <span className="text-sm font-semibold text-gray-700">
                                            Çoxlu şəkil seçin
                                        </span>

                                        <span className="mt-1 text-xs text-gray-500">
                                            Maksimum{" "}
                                            {
                                                MAX_BULK_FILES
                                            }{" "}
                                            şəkil · hər biri maksimum 10 MB
                                        </span>

                                        <input
                                            key={
                                                bulkInputKey
                                            }
                                            type="file"
                                            multiple
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={
                                                handleBulkFilesChange
                                            }
                                        />
                                    </label>
                                </div>

                                <div className="rounded-2xl border bg-gray-50 p-4">
                                    <div className="mb-4">
                                        <CFormLabel className="mb-2">
                                            Nömrələmə
                                        </CFormLabel>

                                        <div className="flex flex-wrap gap-5">
                                            <CFormCheck
                                                id="bulk-auto"
                                                type="radio"
                                                name="bulk-numbering"
                                                label="Auto"
                                                checked={
                                                    numberingMode ===
                                                    "auto"
                                                }
                                                onChange={() =>
                                                    handleBulkNumberingMode(
                                                        "auto"
                                                    )
                                                }
                                            />

                                            <CFormCheck
                                                id="bulk-manual"
                                                type="radio"
                                                name="bulk-numbering"
                                                label="Manual"
                                                checked={
                                                    numberingMode ===
                                                    "manual"
                                                }
                                                onChange={() =>
                                                    handleBulkNumberingMode(
                                                        "manual"
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>

                                    {numberingMode ===
                                        "auto" && (
                                        <div className="max-w-xs">
                                            <CFormLabel>
                                                Başlanğıc nömrəsi
                                            </CFormLabel>

                                            <CFormInput
                                                type="number"
                                                min="1"
                                                value={
                                                    autoStartNumber
                                                }
                                                placeholder={String(
                                                    maxExistingOrder +
                                                        1
                                                )}
                                                onChange={(
                                                    event
                                                ) =>
                                                    handleAutoStartNumberChange(
                                                        event
                                                            .target
                                                            .value
                                                    )
                                                }
                                            />
                                        </div>
                                    )}
                                </div>

                                {bulkQuestions.length >
                                    0 && (
                                    <div className="flex items-center justify-between rounded-xl bg-primary/5 px-4 py-3">
                                        <span className="text-sm font-medium text-gray-700">
                                            Seçilmiş
                                            suallar
                                        </span>

                                        <CBadge color="primary">
                                            {
                                                bulkQuestions.length
                                            }
                                        </CBadge>
                                    </div>
                                )}

                                {closedBulkCount > 0 && (
                                    <div className="rounded-xl border bg-gray-50 p-4">
                                        <CFormLabel htmlFor="bulk-answer-sequence">
                                            Qapalı sualların cavab ardıcıllığı
                                        </CFormLabel>

                                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                                            <CFormInput
                                                id="bulk-answer-sequence"
                                                type="text"
                                                value={answerSequence}
                                                onChange={handleAnswerSequenceChange}
                                                onKeyDown={(event) => {
                                                    if (event.key === "Enter") {
                                                        event.preventDefault();
                                                        handleApplyAnswerSequence();
                                                    }
                                                }}
                                                placeholder="Məsələn: ABCADCE"
                                                autoComplete="off"
                                                autoCapitalize="characters"
                                                spellCheck={false}
                                                pattern="[ABCDE]*"
                                                disabled={submitting}
                                                aria-describedby="bulk-answer-sequence-help bulk-answer-sequence-count"
                                                className="min-w-0 flex-1 font-mono tracking-wider"
                                            />
                                            <CButton
                                                type="button"
                                                color="primary"
                                                disabled={submitting || answerSequence.length === 0}
                                                onClick={handleApplyAnswerSequence}
                                                className="shrink-0"
                                            >
                                                Cavabları yerləşdir
                                            </CButton>
                                        </div>

                                        <p id="bulk-answer-sequence-help" className="mb-0 mt-2 text-xs leading-5 text-gray-500">
                                            Hər hərf ekrandakı növbəti qapalı suala aiddir.
                                            Digər sual tipləri ötürülür. Yerləşdirmə mövcud qapalı
                                            cavabları əvəz edir; sonra düymələrlə dəyişə bilərsiniz.
                                        </p>
                                        <p id="bulk-answer-sequence-count" className="mb-0 mt-1 text-xs text-gray-500" aria-live="polite">
                                            {answerSequence.length} hərf / {closedBulkCount} qapalı sual
                                        </p>

                                        {answerSequenceFeedback && (
                                            <CAlert
                                                color={answerSequenceFeedback.color}
                                                role={answerSequenceFeedback.color === "danger" ? "alert" : "status"}
                                                className="mb-0 mt-3 py-2 text-sm"
                                            >
                                                {answerSequenceFeedback.message}
                                            </CAlert>
                                        )}
                                    </div>
                                )}

                                {bulkQuestions.length >
                                    0 && (
                                    <div className="space-y-5">
                                        {bulkQuestions.map(
                                            (
                                                question,
                                                index
                                            ) => (
                                                <div
                                                    key={
                                                        question.id
                                                    }
                                                    className="rounded-2xl border bg-white p-4 shadow-sm"
                                                >
                                                    <div className="mb-4 flex items-center justify-between gap-3">
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            <CBadge color="primary">
                                                                #
                                                                {
                                                                    index +
                                                                        1
                                                                }
                                                            </CBadge>

                                                            <span className="truncate text-sm font-semibold">
                                                                {
                                                                    question
                                                                        .file
                                                                        ?.name
                                                                }
                                                            </span>
                                                        </div>

                                                        <CButton
                                                            color="danger"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() =>
                                                                removeBulkQuestion(
                                                                    question.id
                                                                )
                                                            }
                                                        >
                                                            <CIcon
                                                                icon={
                                                                    cilX
                                                                }
                                                            />
                                                        </CButton>
                                                    </div>

                                                    <CRow className="g-4">
                                                        <CCol
                                                            md={
                                                                5
                                                            }
                                                        >
                                                            {question.previewUrl && (
                                                                <img
                                                                    src={
                                                                        question.previewUrl
                                                                    }
                                                                    alt={
                                                                        question
                                                                            .file
                                                                            ?.name
                                                                    }
                                                                    className="max-h-[300px] w-full rounded-xl bg-gray-50 object-contain"
                                                                />
                                                            )}
                                                        </CCol>

                                                        <CCol
                                                            md={
                                                                7
                                                            }
                                                        >
                                                            <div className="space-y-4">
                                                                <div>
                                                                    <CFormLabel>
                                                                        Sual nömrəsi
                                                                    </CFormLabel>

                                                                    <CFormInput
                                                                        type="number"
                                                                        min="1"
                                                                        value={
                                                                            question.order
                                                                        }
                                                                        disabled={
                                                                            numberingMode ===
                                                                            "auto"
                                                                        }
                                                                        onChange={(
                                                                            event
                                                                        ) =>
                                                                            updateBulkQuestion(
                                                                                question.id,
                                                                                "order",
                                                                                event
                                                                                    .target
                                                                                    .value
                                                                            )
                                                                        }
                                                                    />
                                                                </div>

                                                                <div>
                                                                    <CFormLabel>
                                                                        Sual tipi
                                                                    </CFormLabel>

                                                                    <CFormSelect
                                                                        value={
                                                                            question.questionType
                                                                        }
                                                                        onChange={(
                                                                            event
                                                                        ) =>
                                                                            handleBulkQuestionType(
                                                                                question.id,
                                                                                event
                                                                                    .target
                                                                                    .value
                                                                            )
                                                                        }
                                                                    >
                                                                        {QUESTION_TYPES.map(
                                                                            (
                                                                                type
                                                                            ) => (
                                                                                <option
                                                                                    key={
                                                                                        type.value
                                                                                    }
                                                                                    value={
                                                                                        type.value
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        type.label
                                                                                    }
                                                                                </option>
                                                                            )
                                                                        )}
                                                                    </CFormSelect>
                                                                </div>

                                                                {renderQuestionTypeFields(
                                                                    question,
                                                                    true
                                                                )}
                                                            </div>
                                                        </CCol>
                                                    </CRow>
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}

                                <div className="flex justify-end">
                                    <CButton
                                        color="primary"
                                        type="submit"
                                        disabled={
                                            submitting ||
                                            bulkQuestions.length ===
                                                0
                                        }
                                    >
                                        {submitting ? (
                                            <>
                                                <CSpinner
                                                    size="sm"
                                                    className="me-2"
                                                />
                                                Yüklənir...
                                            </>
                                        ) : (
                                            <>
                                                <FiUpload className="mr-2" />
                                                {
                                                    bulkQuestions.length
                                                }{" "}
                                                sualı əlavə et
                                            </>
                                        )}
                                    </CButton>
                                </div>
                            </form>
                        )}
                    </CCardBody>
                </CCard>

                <CCard>
                    <CCardHeader>
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                            <div>
                                <h2 className="mb-1 text-lg font-semibold">
                                    Mövcud suallar
                                </h2>

                                <p className="mb-0 text-sm text-gray-500">
                                    Sualları sürüşdürərək sıralamasını dəyişə bilərsiniz.
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <CBadge color="primary">
                                    {
                                        questions.length
                                    }{" "}
                                    sual
                                </CBadge>

                                <CButton
                                    color="light"
                                    size="sm"
                                    disabled={
                                        loading ||
                                        reordering
                                    }
                                    onClick={
                                        loadData
                                    }
                                >
                                    <FiRefreshCw
                                        className={
                                            loading
                                                ? "animate-spin"
                                                : ""
                                        }
                                    />
                                </CButton>
                            </div>
                        </div>
                    </CCardHeader>

                    <CCardBody>
                        {questions.length ===
                        0 ? (
                            <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl bg-gray-50 text-center">
                                <FiImage className="mb-3 text-4xl text-gray-400" />

                                <h3 className="mb-1 text-base font-semibold text-gray-700">
                                    Hələ sual yoxdur
                                </h3>

                                <p className="mb-0 text-sm text-gray-500">
                                    Yuxarıdakı formadan sual əlavə edə bilərsiniz.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {reordering && (
                                    <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-700">
                                        <CSpinner
                                            size="sm"
                                        />
                                        Sual sıralaması yenilənir...
                                    </div>
                                )}

                                {questions.map(
                                    (
                                        question
                                    ) => (
                                        <div
                                            key={
                                                question._id
                                            }
                                            draggable={
                                                !reordering
                                            }
                                            onDragStart={(
                                                event
                                            ) =>
                                                handleDragStart(
                                                    event,
                                                    question._id
                                                )
                                            }
                                            onDragOver={(
                                                event
                                            ) =>
                                                handleDragOver(
                                                    event,
                                                    question._id
                                                )
                                            }
                                            onDragLeave={
                                                handleDragLeave
                                            }
                                            onDrop={(
                                                event
                                            ) =>
                                                handleDrop(
                                                    event,
                                                    question._id
                                                )
                                            }
                                            onDragEnd={
                                                handleDragEnd
                                            }
                                            className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 ${
                                                draggedQuestionId ===
                                                question._id
                                                    ? "scale-[0.98] opacity-50"
                                                    : ""
                                            } ${
                                                dragOverQuestionId ===
                                                question._id
                                                    ? "border-primary ring-2 ring-primary/20"
                                                    : ""
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 border-b bg-gray-50 px-4 py-3">
                                                <div
                                                    className="cursor-grab touch-none text-gray-400 active:cursor-grabbing"
                                                    title="Sıralamaq üçün sürüşdür"
                                                >
                                                    <FiGrid className="text-xl" />
                                                </div>

                                                <CBadge
                                                    color="primary"
                                                    className="px-3 py-2"
                                                >
                                                    №{" "}
                                                    {
                                                        question.order
                                                    }
                                                </CBadge>

                                                <div className="min-w-0 flex-1">
                                                    <div className="truncate text-sm font-semibold text-gray-800">
                                                        {
                                                            question.imageName
                                                        }
                                                    </div>

                                                    <div className="text-xs text-gray-500">
                                                        {
                                                            getQuestionTypeLabel(
                                                                question.questionType
                                                            )
                                                        }
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid gap-5 p-4 lg:grid-cols-[260px_1fr]">
                                                <QuestionImage
                                                    imageKey={
                                                        question.imageKey
                                                    }
                                                />

                                                <div className="flex flex-col justify-between gap-4">
                                                    <div>
                                                        <div className="mb-3 flex flex-wrap gap-2">
                                                            <CBadge color="light">
                                                                {
                                                                    getQuestionTypeLabel(
                                                                        question.questionType
                                                                    )
                                                                }
                                                            </CBadge>

                                                            <CBadge color="light">
                                                                Sual
                                                                №{" "}
                                                                {
                                                                    question.order
                                                                }
                                                            </CBadge>
                                                        </div>

                                                        <p className="mb-0 text-sm text-gray-500">
                                                            Sıralamaq üçün sualı mouse ilə tutub başqa sualın üzərinə sürüşdürün.
                                                        </p>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        <CButton
                                                            color="light"
                                                            disabled={
                                                                reordering
                                                            }
                                                            onClick={() =>
                                                                navigate(
                                                                    `/admin/questions/${question._id}/edit`
                                                                )
                                                            }
                                                        >
                                                            <CIcon
                                                                icon={
                                                                    cilPencil
                                                                }
                                                                className="me-2"
                                                            />
                                                            Düzəliş et
                                                        </CButton>

                                                        <CButton
                                                            color="danger"
                                                            variant="outline"
                                                            disabled={
                                                                reordering ||
                                                                deletingId ===
                                                                    question._id
                                                            }
                                                            onClick={() =>
                                                                handleDelete(
                                                                    question._id
                                                                )
                                                            }
                                                        >
                                                            {deletingId ===
                                                            question._id ? (
                                                                <CSpinner
                                                                    size="sm"
                                                                />
                                                            ) : (
                                                                <CIcon
                                                                    icon={
                                                                        cilTrash
                                                                    }
                                                                />
                                                            )}
                                                        </CButton>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>
                        )}
                    </CCardBody>
                </CCard>
            </div>
        </>
    );
};

export default QuestionManager;
