import React, {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import axios from "axios";

import {
    CAlert,
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CFormTextarea,
    CSpinner,
} from "@coreui/react";

import CIcon from "@coreui/icons-react";

import {
    cilArrowLeft,
    cilCheck,
    cilCloudUpload,
    cilImage,
    cilPlus,
    cilTrash,
} from "@coreui/icons";
import { getExamById, getQuestionById } from "../../../services/base";

const QUESTION_TYPES = [
    {
        value: "closed",
        label: "Qapalı sual",
        description:
            "Yalnız bir düzgün cavab",
    },
    {
        value: "multiselect",
        label: "Çoxseçimli",
        description:
            "Bir neçə düzgün cavab",
    },
    {
        value: "open",
        label: "Açıq sual",
        description:
            "Mətn cavabı",
    },
    {
        value: "matching",
        label: "Uyğunlaşdırma",
        description:
            "Sol və sağ elementləri uyğunlaşdır",
    },
];

const MIN_VARIANT_COUNT = 2;
const MAX_VARIANT_COUNT = 10;

const allowedImageTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

const EditQuestion = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const apiUrl =
        import.meta.env.VITE_API_URL;

    const token =
        localStorage.getItem("token");

    const axiosConfig = {
        headers: {
            Authorization:
                `Bearer ${token}`,
        },
    };

    const [question, setQuestion] =
        useState(null);

    const [exam, setExam] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [imageLoading, setImageLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    const [selectedFile, setSelectedFile] =
        useState(null);

    const [previewUrl, setPreviewUrl] =
        useState("");

    const [currentImageUrl, setCurrentImageUrl] =
        useState("");

    const [formData, setFormData] =
        useState({
            questionType: "closed",
            order: "",
            correctAnswer: "",
            variantCount: 5,
            correctAnswers: [],
        });

    const [matchingLeft, setMatchingLeft] =
        useState([]);

    const [matchingRight, setMatchingRight] =
        useState([]);

    const [correctMatches, setCorrectMatches] =
        useState({});

    // --------------------------------------------------
    // FETCH DATA
    // --------------------------------------------------

useEffect(() => {
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const questionResponse =
                await getQuestionById(
                    id,
                    token
                );

            const currentQuestion =
                questionResponse.question;

            setQuestion(
                currentQuestion
            );

            const examResponse =
                await getExamById(
                    currentQuestion.examId,
                    token
                );

            setExam(
                examResponse.exam
            );

            setFormData({
                questionType:
                    currentQuestion.questionType ||
                    "closed",

                order:
                    currentQuestion.order ||
                    "",

                correctAnswer:
                    currentQuestion.correctAnswer ||
                    "",

                variantCount:
                    currentQuestion.variantCount ||
                    5,

                correctAnswers:
                    currentQuestion.correctAnswers ||
                    [],
            });

            setMatchingLeft(
                currentQuestion.matchingLeft ||
                []
            );

            setMatchingRight(
                currentQuestion.matchingRight ||
                []
            );

            setCorrectMatches(
                currentQuestion.correctMatches ||
                {}
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Sual məlumatları yüklənmədi."
            );
        } finally {
            setLoading(false);
        }
    };

    fetchData();
}, [id, token]);

    // --------------------------------------------------
    // CURRENT IMAGE
    // --------------------------------------------------

    useEffect(() => {
        if (!question?.imageKey) {
            return;
        }

        const fetchImage = async () => {
            try {
                setImageLoading(true);

                const response =
                    await axios.get(
                        `${apiUrl}/questions/image-url`,
                        {
                            params: {
                                key:
                                    question.imageKey,
                            },
                            headers: {
                                Authorization:
                                    `Bearer ${token}`,
                            },
                        }
                    );

                setCurrentImageUrl(
                    response.data.url
                );
            } catch {
                setCurrentImageUrl("");
            } finally {
                setImageLoading(false);
            }
        };

        fetchImage();
    }, [
        question,
        apiUrl,
        token,
    ]);

    // --------------------------------------------------
    // CLEAN PREVIEW URL
    // --------------------------------------------------

    useEffect(() => {
        return () => {
            if (
                previewUrl
            ) {
                URL.revokeObjectURL(
                    previewUrl
                );
            }
        };
    }, [previewUrl]);

    // --------------------------------------------------
    // TOTAL QUESTIONS
    // --------------------------------------------------

    const totalQuestions =
        useMemo(() => {
            if (
                !exam?.sections?.length
            ) {
                return 0;
            }

            return exam.sections.reduce(
                (
                    total,
                    section
                ) =>
                    total +
                    Number(
                        section.endQuestion
                    ) -
                    Number(
                        section.startQuestion
                    ) +
                    1,
                0
            );
        }, [exam]);

    // --------------------------------------------------
    // SELECTED SECTION
    // --------------------------------------------------

    const selectedOrder =
        Number(
            formData.order
        );

    const selectedSection =
        useMemo(() => {
            if (
                !exam?.sections?.length ||
                !selectedOrder
            ) {
                return null;
            }

            return exam.sections.find(
                (section) =>
                    selectedOrder >=
                        Number(
                            section.startQuestion
                        ) &&
                    selectedOrder <=
                        Number(
                            section.endQuestion
                        )
            );
        }, [
            exam,
            selectedOrder,
        ]);

    // --------------------------------------------------
    // FORM CHANGE
    // --------------------------------------------------

    const handleChange = (
        event
    ) => {
        const {
            name,
            value,
        } = event.target;

        setFormData(
            (prev) => ({
                ...prev,
                [name]: value,
            })
        );
    };

    // --------------------------------------------------
    // QUESTION TYPE
    // --------------------------------------------------

    const handleQuestionTypeChange = (
        event
    ) => {
        setFormData(
            (prev) => ({
                ...prev,
                questionType:
                    event.target.value,
            })
        );
    };

    // --------------------------------------------------
    // IMAGE
    // --------------------------------------------------

    const handleFileChange = (
        event
    ) => {
        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }

        setError("");
        setSuccess("");

        if (
            !allowedImageTypes.includes(
                file.type
            )
        ) {
            setError(
                "Yalnız JPG, PNG və WEBP formatında şəkil seçilə bilər."
            );

            event.target.value = "";

            return;
        }

        if (
            file.size >
            10 * 1024 * 1024
        ) {
            setError(
                "Şəkil ölçüsü maksimum 10 MB ola bilər."
            );

            event.target.value = "";

            return;
        }

        if (previewUrl) {
            URL.revokeObjectURL(
                previewUrl
            );
        }

        const newPreviewUrl =
            URL.createObjectURL(
                file
            );

        setSelectedFile(file);
        setPreviewUrl(
            newPreviewUrl
        );
    };

    // --------------------------------------------------
    // MULTISELECT
    // --------------------------------------------------

    const handleVariantCountChange = (
        event
    ) => {
        const count =
            Number(
                event.target.value
            );

        setFormData(
            (prev) => ({
                ...prev,
                variantCount:
                    count,
                correctAnswers:
                    prev.correctAnswers.filter(
                        (answer) =>
                            Number(
                                answer
                            ) <= count
                    ),
            })
        );
    };

    const toggleCorrectAnswer = (
        answer
    ) => {
        setFormData(
            (prev) => {
                const exists =
                    prev.correctAnswers.includes(
                        answer
                    );

                return {
                    ...prev,
                    correctAnswers:
                        exists
                            ? prev.correctAnswers.filter(
                                (
                                    item
                                ) =>
                                    item !==
                                    answer
                            )
                            : [
                                ...prev.correctAnswers,
                                answer,
                            ],
                };
            }
        );
    };

    // --------------------------------------------------
    // MATCHING
    // --------------------------------------------------

    const addMatchingLeft = () => {
        setMatchingLeft(
            (prev) => [
                ...prev,
                {
                    id:
                        `left-${Date.now()}-${Math.random()
                            .toString(36)
                            .slice(2, 8)}`,
                    text: "",
                },
            ]
        );
    };

    const addMatchingRight = () => {
        setMatchingRight(
            (prev) => [
                ...prev,
                {
                    id:
                        `right-${Date.now()}-${Math.random()
                            .toString(36)
                            .slice(2, 8)}`,
                    text: "",
                },
            ]
        );
    };

    const updateMatchingLeft = (
        id,
        text
    ) => {
        setMatchingLeft(
            (prev) =>
                prev.map(
                    (item) =>
                        item.id === id
                            ? {
                                ...item,
                                text,
                            }
                            : item
                )
        );
    };

    const updateMatchingRight = (
        id,
        text
    ) => {
        setMatchingRight(
            (prev) =>
                prev.map(
                    (item) =>
                        item.id === id
                            ? {
                                ...item,
                                text,
                            }
                            : item
                )
        );
    };

    const removeMatchingLeft = (
        id
    ) => {
        setMatchingLeft(
            (prev) =>
                prev.filter(
                    (item) =>
                        item.id !== id
                )
        );

        setCorrectMatches(
            (prev) => {
                const next = {
                    ...prev,
                };

                delete next[id];

                return next;
            }
        );
    };

    const removeMatchingRight = (
        id
    ) => {
        setMatchingRight(
            (prev) =>
                prev.filter(
                    (item) =>
                        item.id !== id
                )
        );

        setCorrectMatches(
            (prev) => {
                const next = {
                    ...prev,
                };

                Object.keys(
                    next
                ).forEach(
                    (leftId) => {
                        next[leftId] =
                            (
                                next[
                                    leftId
                                ] || []
                            ).filter(
                                (
                                    rightId
                                ) =>
                                    rightId !==
                                    id
                            );
                    }
                );

                return next;
            }
        );
    };

    const toggleMatching = (
        leftId,
        rightId
    ) => {
        setCorrectMatches(
            (prev) => {
                const current =
                    prev[leftId] ||
                    [];

                const exists =
                    current.includes(
                        rightId
                    );

                if (exists) {
                    return {
                        ...prev,
                        [leftId]:
                            current.filter(
                                (
                                    item
                                ) =>
                                    item !==
                                    rightId
                            ),
                    };
                }

                return {
                    ...prev,
                    [leftId]: [
                        ...current,
                        rightId,
                    ],
                };
            }
        );
    };

    // --------------------------------------------------
    // VALIDATION
    // --------------------------------------------------

    const validateForm = () => {
        setError("");

        if (
            !formData.order
        ) {
            return "Sual nömrəsi daxil edilməlidir.";
        }

        if (
            !Number.isInteger(
                selectedOrder
            ) ||
            selectedOrder < 1
        ) {
            return "Sual nömrəsi düzgün deyil.";
        }

        if (
            selectedOrder >
            totalQuestions
        ) {
            return `Sual nömrəsi 1-${totalQuestions} aralığında olmalıdır.`;
        }

        if (!selectedSection) {
            return "Sual nömrəsi heç bir fənn bölməsinə uyğun gəlmir.";
        }

        if (
            selectedOrder !==
            Number(question?.order)
        ) {
            const duplicate =
                false;

            if (duplicate) {
                return `${selectedOrder}-ci sual artıq mövcuddur.`;
            }
        }

        if (
            formData.questionType ===
            "closed"
        ) {
            if (
                ![
                    "A",
                    "B",
                    "C",
                    "D",
                    "E",
                ].includes(
                    formData.correctAnswer
                )
            ) {
                return "Qapalı sual üçün düzgün cavab A-E aralığında olmalıdır.";
            }
        }

        if (
            formData.questionType ===
            "multiselect"
        ) {
            const count =
                Number(
                    formData.variantCount
                );

            if (
                !Number.isInteger(
                    count
                ) ||
                count <
                    MIN_VARIANT_COUNT ||
                count >
                    MAX_VARIANT_COUNT
            ) {
                return `Çoxseçimli sual üçün variant sayı ${MIN_VARIANT_COUNT}-${MAX_VARIANT_COUNT} aralığında olmalıdır.`;
            }

            if (
                formData.correctAnswers
                    .length < 2
            ) {
                return "Çoxseçimli sual üçün ən azı 2 düzgün cavab seçilməlidir.";
            }
        }

        if (
            formData.questionType ===
            "open"
        ) {
            if (
                !formData.correctAnswer.trim()
            ) {
                return "Açıq sual üçün düzgün cavab daxil edilməlidir.";
            }
        }

        if (
            formData.questionType ===
            "matching"
        ) {
            if (
                matchingLeft.length <
                1
            ) {
                return "Matching üçün ən azı 1 sol element lazımdır.";
            }

            if (
                matchingRight.length <
                1
            ) {
                return "Matching üçün ən azı 1 sağ element lazımdır.";
            }

            for (
                const item of matchingLeft
            ) {
                if (
                    !item.text.trim()
                ) {
                    return "Sol elementlərin mətni boş ola bilməz.";
                }

                if (
                    !(
                        correctMatches[
                            item.id
                        ] || []
                    ).length
                ) {
                    return `"${item.text}" üçün düzgün uyğunluq seçilməyib.`;
                }
            }

            for (
                const item of matchingRight
            ) {
                if (
                    !item.text.trim()
                ) {
                    return "Sağ elementlərin mətni boş ola bilməz.";
                }
            }

            const usedRightIds =
                new Set();

            for (
                const item of matchingLeft
            ) {
                const matches =
                    correctMatches[
                        item.id
                    ] || [];

                for (
                    const rightId of matches
                ) {
                    if (
                        usedRightIds.has(
                            rightId
                        )
                    ) {
                        return "Bir sağ element yalnız bir dəfə istifadə oluna bilər.";
                    }

                    usedRightIds.add(
                        rightId
                    );
                }
            }
        }

        return null;
    };

    // --------------------------------------------------
    // SUBMIT
    // --------------------------------------------------

    const handleSubmit = async (
        event
    ) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const validationError =
            validateForm();

        if (validationError) {
            setError(
                validationError
            );

            return;
        }

        try {
            setSaving(true);

            const data =
                new FormData();

            data.append(
                "questionType",
                formData.questionType
            );

            data.append(
                "order",
                String(
                    selectedOrder
                )
            );

            if (
                selectedFile
            ) {
                data.append(
                    "image",
                    selectedFile
                );
            }

            if (
                formData.questionType ===
                "closed"
            ) {
                data.append(
                    "correctAnswer",
                    formData.correctAnswer
                );
            }

            if (
                formData.questionType ===
                "multiselect"
            ) {
                data.append(
                    "variantCount",
                    String(
                        formData.variantCount
                    )
                );

                data.append(
                    "correctAnswers",
                    JSON.stringify(
                        formData.correctAnswers
                    )
                );
            }

            if (
                formData.questionType ===
                "open"
            ) {
                data.append(
                    "correctAnswer",
                    formData.correctAnswer.trim()
                );
            }

            if (
                formData.questionType ===
                "matching"
            ) {
                data.append(
                    "matchingLeft",
                    JSON.stringify(
                        matchingLeft
                    )
                );

                data.append(
                    "matchingRight",
                    JSON.stringify(
                        matchingRight
                    )
                );

                data.append(
                    "correctMatches",
                    JSON.stringify(
                        correctMatches
                    )
                );
            }

            const response =
                await axios.patch(
                    `${apiUrl}/questions/${id}`,
                    data,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`,
                        },
                    }
                );

            setQuestion(
                response.data.question
            );

            setSelectedFile(
                null
            );

            if (
                previewUrl
            ) {
                URL.revokeObjectURL(
                    previewUrl
                );
            }

            setPreviewUrl("");

            setSuccess(
                "Sual uğurla yeniləndi."
            );

            setTimeout(() => {
                navigate(
                    `/admin/exams/${question.examId}/questions`
                );
            }, 800);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Sual yenilənərkən xəta baş verdi."
            );
        } finally {
            setSaving(false);
        }
    };

    // --------------------------------------------------
    // LOADING
    // --------------------------------------------------

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <CSpinner />
            </div>
        );
    }

    if (!question) {
        return (
            <div className="p-4">
                <CAlert color="danger">
                    {error ||
                        "Sual tapılmadı."}
                </CAlert>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-6xl p-4">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Sualı düzəliş et
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        {exam?.title ||
                            "Sınaq"}
                    </p>
                </div>

                <CButton
                    color="secondary"
                    variant="outline"
                    onClick={() =>
                        navigate(
                            `/admin/exams/${question.examId}/questions`
                        )
                    }
                >
                    <CIcon
                        icon={
                            cilArrowLeft
                        }
                        className="me-2"
                    />
                    Geri qayıt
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
                <CAlert color="success">
                    {success}
                </CAlert>
            )}

            <CCard>
                <CCardHeader>
                    <strong>
                        Sual məlumatları
                    </strong>
                </CCardHeader>

                <CCardBody>
                    <form
                        onSubmit={
                            handleSubmit
                        }
                        className="space-y-6"
                    >
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <CFormLabel>
                                    Sual nömrəsi
                                </CFormLabel>

                                <CFormInput
                                    type="number"
                                    name="order"
                                    min="1"
                                    max={
                                        totalQuestions
                                    }
                                    value={
                                        formData.order
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />

                                {selectedSection && (
                                    <div className="mt-2">
                                        <CBadge color="info">
                                            {
                                                selectedSection.subject
                                            }
                                        </CBadge>
                                    </div>
                                )}
                            </div>

                            <div>
                                <CFormLabel>
                                    Sual tipi
                                </CFormLabel>

                                <CFormSelect
                                    value={
                                        formData.questionType
                                    }
                                    onChange={
                                        handleQuestionTypeChange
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

                                <p className="mt-2 text-sm text-gray-500">
                                    {
                                        QUESTION_TYPES.find(
                                            (
                                                type
                                            ) =>
                                                type.value ===
                                                formData.questionType
                                        )?.description
                                    }
                                </p>
                            </div>
                        </div>

                        <div>
                            <CFormLabel>
                                Sual şəkli
                            </CFormLabel>

                            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                                <div className="rounded-xl border border-dashed border-gray-300 p-4">
                                    <div className="mb-3 flex items-center gap-2 text-gray-600">
                                        <CIcon
                                            icon={
                                                cilImage
                                            }
                                        />
                                        <span>
                                            Mövcud şəkil
                                        </span>
                                    </div>

                                    {imageLoading ? (
                                        <div className="flex h-64 items-center justify-center">
                                            <CSpinner />
                                        </div>
                                    ) : currentImageUrl ? (
                                        <img
                                            src={
                                                currentImageUrl
                                            }
                                            alt="Mövcud sual"
                                            className="max-h-72 w-full rounded-lg object-contain"
                                        />
                                    ) : (
                                        <div className="flex h-64 items-center justify-center text-sm text-gray-400">
                                            Şəkil yüklənmədi
                                        </div>
                                    )}
                                </div>

                                <div className="rounded-xl border border-dashed border-gray-300 p-4">
                                    <div className="mb-3 flex items-center gap-2 text-gray-600">
                                        <CIcon
                                            icon={
                                                cilCloudUpload
                                            }
                                        />
                                        <span>
                                            Yeni şəkil
                                        </span>
                                    </div>

                                    <CFormInput
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={
                                            handleFileChange
                                        }
                                    />

                                    <p className="mt-2 text-xs text-gray-500">
                                        JPG, PNG və WEBP.
                                        Maksimum 10 MB.
                                    </p>

                                    {previewUrl && (
                                        <img
                                            src={
                                                previewUrl
                                            }
                                            alt="Yeni şəkil"
                                            className="mt-4 max-h-72 w-full rounded-lg object-contain"
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        {formData.questionType ===
                            "closed" && (
                            <div>
                                <CFormLabel>
                                    Düzgün cavab
                                </CFormLabel>

                                <div className="grid grid-cols-5 gap-2">
                                    {[
                                        "A",
                                        "B",
                                        "C",
                                        "D",
                                        "E",
                                    ].map(
                                        (
                                            answer
                                        ) => (
                                            <button
                                                key={
                                                    answer
                                                }
                                                type="button"
                                                onClick={() =>
                                                    setFormData(
                                                        (
                                                            prev
                                                        ) => ({
                                                            ...prev,
                                                            correctAnswer:
                                                                answer,
                                                        })
                                                    )
                                                }
                                                className={`rounded-lg border px-4 py-3 font-semibold transition ${
                                                    formData.correctAnswer ===
                                                    answer
                                                        ? "border-green-500 bg-green-50 text-green-700"
                                                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                                                }`}
                                            >
                                                {
                                                    answer
                                                }
                                            </button>
                                        )
                                    )}
                                </div>
                            </div>
                        )}

                        {formData.questionType ===
                            "multiselect" && (
                            <div className="space-y-4">
                                <div>
                                    <CFormLabel>
                                        Variant sayı
                                    </CFormLabel>

                                    <CFormSelect
                                        value={
                                            formData.variantCount
                                        }
                                        onChange={
                                            handleVariantCountChange
                                        }
                                    >
                                        {Array.from(
                                            {
                                                length:
                                                    MAX_VARIANT_COUNT -
                                                    MIN_VARIANT_COUNT +
                                                    1,
                                            },
                                            (
                                                _,
                                                index
                                            ) =>
                                                index +
                                                MIN_VARIANT_COUNT
                                        ).map(
                                            (
                                                count
                                            ) => (
                                                <option
                                                    key={
                                                        count
                                                    }
                                                    value={
                                                        count
                                                    }
                                                >
                                                    {
                                                        count
                                                    }
                                                </option>
                                            )
                                        )}
                                    </CFormSelect>
                                </div>

                                <div>
                                    <CFormLabel>
                                        Düzgün cavablar
                                    </CFormLabel>

                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
                                        {Array.from(
                                            {
                                                length:
                                                    Number(
                                                        formData.variantCount
                                                    ),
                                            },
                                            (
                                                _,
                                                index
                                            ) =>
                                                index +
                                                1
                                        ).map(
                                            (
                                                number
                                            ) => {
                                                const value =
                                                    String(
                                                        number
                                                    );

                                                const selected =
                                                    formData.correctAnswers.includes(
                                                        value
                                                    );

                                                return (
                                                    <button
                                                        key={
                                                            value
                                                        }
                                                        type="button"
                                                        onClick={() =>
                                                            toggleCorrectAnswer(
                                                                value
                                                            )
                                                        }
                                                        className={`rounded-lg border px-4 py-3 font-semibold transition ${
                                                            selected
                                                                ? "border-green-500 bg-green-50 text-green-700"
                                                                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                                                        }`}
                                                    >
                                                        {
                                                            value
                                                        }
                                                    </button>
                                                );
                                            }
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {formData.questionType ===
                            "open" && (
                            <div>
                                <CFormLabel>
                                    Düzgün cavab
                                </CFormLabel>

                                <CFormTextarea
                                    rows={5}
                                    name="correctAnswer"
                                    value={
                                        formData.correctAnswer
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Düzgün cavabı daxil edin..."
                                />
                            </div>
                        )}

                        {formData.questionType ===
                            "matching" && (
                            <div className="space-y-6">
                                <div>
                                    <div className="mb-3 flex items-center justify-between">
                                        <CFormLabel className="mb-0">
                                            Sol elementlər
                                        </CFormLabel>

                                        <CButton
                                            type="button"
                                            color="primary"
                                            size="sm"
                                            onClick={
                                                addMatchingLeft
                                            }
                                        >
                                            <CIcon
                                                icon={
                                                    cilPlus
                                                }
                                                className="me-1"
                                            />
                                            Əlavə et
                                        </CButton>
                                    </div>

                                    <div className="space-y-3">
                                        {matchingLeft.map(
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
                                                            updateMatchingLeft(
                                                                item.id,
                                                                event
                                                                    .target
                                                                    .value
                                                            )
                                                        }
                                                        placeholder={`Sol ${index + 1}`}
                                                    />

                                                    {matchingLeft.length >
                                                        1 && (
                                                        <CButton
                                                            type="button"
                                                            color="danger"
                                                            variant="outline"
                                                            onClick={() =>
                                                                removeMatchingLeft(
                                                                    item.id
                                                                )
                                                            }
                                                        >
                                                            <CIcon
                                                                icon={
                                                                    cilTrash
                                                                }
                                                            />
                                                        </CButton>
                                                    )}
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <div className="mb-3 flex items-center justify-between">
                                        <CFormLabel className="mb-0">
                                            Sağ elementlər
                                        </CFormLabel>

                                        <CButton
                                            type="button"
                                            color="primary"
                                            size="sm"
                                            onClick={
                                                addMatchingRight
                                            }
                                        >
                                            <CIcon
                                                icon={
                                                    cilPlus
                                                }
                                                className="me-1"
                                            />
                                            Əlavə et
                                        </CButton>
                                    </div>

                                    <div className="space-y-3">
                                        {matchingRight.map(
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
                                                            updateMatchingRight(
                                                                item.id,
                                                                event
                                                                    .target
                                                                    .value
                                                            )
                                                        }
                                                        placeholder={`Sağ ${index + 1}`}
                                                    />

                                                    {matchingRight.length >
                                                        1 && (
                                                        <CButton
                                                            type="button"
                                                            color="danger"
                                                            variant="outline"
                                                            onClick={() =>
                                                                removeMatchingRight(
                                                                    item.id
                                                                )
                                                            }
                                                        >
                                                            <CIcon
                                                                icon={
                                                                    cilTrash
                                                                }
                                                            />
                                                        </CButton>
                                                    )}
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <CFormLabel>
                                        Düzgün uyğunluqlar
                                    </CFormLabel>

                                    <div className="space-y-4">
                                        {matchingLeft.map(
                                            (
                                                left
                                            ) => (
                                                <div
                                                    key={
                                                        left.id
                                                    }
                                                    className="rounded-xl border border-gray-200 p-4"
                                                >
                                                    <div className="mb-3 font-semibold text-gray-800">
                                                        {
                                                            left.text ||
                                                            "Sol element"
                                                        }
                                                    </div>

                                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                        {matchingRight.map(
                                                            (
                                                                right
                                                            ) => {
                                                                const selected =
                                                                    (
                                                                        correctMatches[
                                                                            left.id
                                                                        ] ||
                                                                        []
                                                                    ).includes(
                                                                        right.id
                                                                    );

                                                                return (
                                                                    <button
                                                                        key={
                                                                            right.id
                                                                        }
                                                                        type="button"
                                                                        onClick={() =>
                                                                            toggleMatching(
                                                                                left.id,
                                                                                right.id
                                                                            )
                                                                        }
                                                                        className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                                                                            selected
                                                                                ? "border-green-500 bg-green-50 text-green-700"
                                                                                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                                                                        }`}
                                                                    >
                                                                        {right.text ||
                                                                            "Sağ element"}
                                                                    </button>
                                                                );
                                                            }
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
                            <CButton
                                type="button"
                                color="secondary"
                                variant="outline"
                                disabled={
                                    saving
                                }
                                onClick={() =>
                                    navigate(
                                        `/admin/exams/${question.examId}/questions`
                                    )
                                }
                            >
                                Ləğv et
                            </CButton>

                            <CButton
                                type="submit"
                                color="success"
                                disabled={
                                    saving
                                }
                            >
                                {saving ? (
                                    <>
                                        <CSpinner
                                            size="sm"
                                            className="me-2"
                                        />
                                        Yadda saxlanılır...
                                    </>
                                ) : (
                                    <>
                                        <CIcon
                                            icon={
                                                cilCheck
                                            }
                                            className="me-2"
                                        />
                                        Dəyişiklikləri yadda saxla
                                    </>
                                )}
                            </CButton>
                        </div>
                    </form>
                </CCardBody>
            </CCard>
        </div>
    );
};

export default EditQuestion;