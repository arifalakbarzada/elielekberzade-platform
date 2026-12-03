import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;


// =====================================
// AUTH
// =====================================

// =====================================
// LOGIN
// =====================================

export const login = async ({
    email,
    password,
}) => {
    try {
        const response = await axios.post(
            `${apiUrl}/auth/login`,
            {
                email,
                password,
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Login error:",
            error
        );

        throw error;
    }
};

export const requestPasswordResetOtp = async (email) => {
    const response = await axios.post(
        `${apiUrl}/auth/password-reset/request-otp`,
        { email }
    );

    return response.data;
};

export const verifyPasswordResetOtp = async ({
    email,
    challengeId,
    code
}) => {
    const response = await axios.post(
        `${apiUrl}/auth/password-reset/verify-otp`,
        {
            email,
            challengeId,
            code
        }
    );

    return response.data;
};

export const completePasswordReset = async ({
    email,
    resetToken,
    newPassword,
    confirmPassword
}) => {
    const response = await axios.post(
        `${apiUrl}/auth/password-reset/complete`,
        {
            email,
            resetToken,
            newPassword,
            confirmPassword
        }
    );

    return response.data;
};

// =====================================
// GET CURRENT USER
// =====================================

export const getMe = async (token) => {
    try {
        const response = await axios.get(
            `${apiUrl}/auth/me`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Error fetching user data:",
            error
        );

        throw error;
    }
};


// =====================================
// PUBLIC STUDENT REGISTRATION
// =====================================

export const registerStudent = async ({
    name,
    surname,
    email,
    password,
    phone,
    university,
    specialization,
    course,
    profileImage,
    registrationToken
}) => {
    const selection = String(course ?? "").trim();

    if (
        !/^[1-6]$/.test(selection) &&
        selection !== "graduated"
    ) {
        throw new Error(
            "Kurs və ya Məzunam seçimini edin."
        );
    }

    if (!registrationToken) {
        throw new Error(
            "Əvvəlcə email ünvanınızı təsdiqləyin."
        );
    }

    const formData = new FormData();

    formData.append("name", name);
    formData.append("surname", surname);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("phone", phone);
    formData.append("university", university);
    formData.append("specialization", specialization);
    formData.append("course", selection);

    if (profileImage) {
        formData.append("profileImage", profileImage);
    }

    const response = await axios.post(
        `${apiUrl}/auth/register`,
        formData,
        {
            headers: {
                Authorization: `Bearer ${registrationToken}`
            }
        }
    );

    return response.data;
};


// =====================================
// USERS
// =====================================

// =====================================
// GET USERS
// =====================================

export const getUsers = async ({
    search = "",
    role = "",
    status = "",
    token,
}) => {
    try {
        const response = await axios.get(
            `${apiUrl}/users`,
            {
                params: {
                    ...(search && {
                        search,
                    }),

                    ...(role && {
                        role,
                    }),

                    ...(status && {
                        status,
                    }),
                },

                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Users fetching error:",
            error
        );

        throw error;
    }
};


// =====================================
// UPDATE USER
// =====================================

export const updateUser = async (
    id,
    userData,
    token
) => {
    try {
        const response = await axios.patch(
            `${apiUrl}/users/${id}`,
            userData,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "User update error:",
            error
        );

        throw error;
    }
};


// =====================================
// DELETE / DEACTIVATE USER
// =====================================

export const deleteUser = async (
    id,
    token
) => {
    try {
        const response = await axios.delete(
            `${apiUrl}/users/${id}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "User delete error:",
            error
        );

        throw error;
    }
};

// =====================================
// UPDATE MY PROFILE
// =====================================

export const updateMyProfile = async ({
    name,
    surname,
    email,

    phone,
    university,
    specialization,
    course,
    isGraduated,

    profileImage,
    removeProfileImage
}) => {
    try {
        const token =
            localStorage.getItem(
                "token"
            );


        const formData =
            new FormData();


        // =====================================
        // BASIC
        // =====================================

        formData.append(
            "name",
            name
        );

        formData.append(
            "surname",
            surname
        );

        formData.append(
            "email",
            email
        );


        // =====================================
        // STUDENT
        // =====================================

        if (
            phone !== undefined
        ) {
            formData.append(
                "phone",
                phone
            );
        }


        if (
            university !== undefined
        ) {
            formData.append(
                "university",
                university
            );
        }


        if (
            specialization !== undefined
        ) {
            formData.append(
                "specialization",
                specialization
            );
        }


        if (
            course !== undefined &&
            course !== ""
        ) {
            formData.append(
                "course",
                String(course)
            );
        }


        if (
            isGraduated !== undefined
        ) {
            formData.append(
                "isGraduated",
                String(
                    isGraduated
                )
            );
        }


        // =====================================
        // IMAGE
        // =====================================

        if (profileImage) {
            formData.append(
                "profileImage",
                profileImage
            );
        }


        formData.append(
            "removeProfileImage",
            String(
                Boolean(
                    removeProfileImage
                )
            )
        );


        // =====================================
        // REQUEST
        // =====================================

        const response =
            await axios.patch(
                `${apiUrl}/auth/profile`,
                formData,
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );


        return response.data;

    } catch (error) {
        console.error(
            "Update profile error:",
            error
        );

        throw error;
    }
};


// =====================================
// CHANGE MY PASSWORD
// =====================================

export const changeMyPassword = async ({
    currentPassword,
    newPassword
}) => {
    try {
        const token =
            localStorage.getItem(
                "token"
            );


        const response =
            await axios.patch(
                `${apiUrl}/auth/password`,
                {
                    currentPassword,
                    newPassword
                },
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );


        return response.data;

    } catch (error) {
        console.error(
            "Change password error:",
            error
        );

        throw error;
    }
};


// =====================================
// SET ALL STUDENTS TO PENDING
// =====================================

export const setPendingAll = async (
    token
) => {
    try {
        const response = await axios.patch(
            `${apiUrl}/users/verification/pending-all`,
            {},
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Set pending all error:",
            error
        );

        throw error;
    }
};


// =====================================
// UPDATE VERIFICATION STATUS
// =====================================

export const updateVerificationStatus = async (
    id,
    verificationStatus,
    token
) => {
    try {
        const response = await axios.patch(
            `${apiUrl}/users/${id}/verification`,
            {
                verificationStatus,
            },
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Verification status update error:",
            error
        );

        throw error;
    }
};


// =====================================
// UPDATE ACCOUNT STATUS
// =====================================

export const updateAccountStatus = async (
    id,
    status,
    token
) => {
    try {
        const response = await axios.patch(
            `${apiUrl}/users/${id}/status`,
            {
                status,
            },
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Account status update error:",
            error
        );

        throw error;
    }
};


export const requestRegistrationOtp = async (email) => {
    const response = await axios.post(
        `${apiUrl}/auth/register/request-otp`,
        { email }
    );

    return response.data;
};


export const verifyRegistrationOtp = async ({
    email,
    challengeId,
    code
}) => {
    const response = await axios.post(
        `${apiUrl}/auth/register/verify-otp`,
        {
            email,
            challengeId,
            code
        }
    );

    return response.data;
};




// =====================================
// PDF / MATERIALS
// =====================================

// =====================================
// GET ALL PDFs
// =====================================

export const getPDFs = async (token) => {
    try {
        const response = await axios.get(
            `${apiUrl}/pdfs`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "PDF fetching error:",
            error
        );

        throw error;
    }
};


// =====================================
// UPLOAD PDF
// =====================================

export const uploadPdf = async ({
    title,
    description,
    category,
    subject,
    access,
    file,
    token,
}) => {
    try {
        const formData = new FormData();

        formData.append(
            "title",
            title
        );

        formData.append(
            "description",
            description
        );

        formData.append(
            "category",
            category
        );

        formData.append(
            "subject",
            subject
        );

        formData.append(
            "access",
            access
        );

        formData.append(
            "pdf",
            file
        );

        const response = await axios.post(
            `${apiUrl}/pdfs/upload`,
            formData,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "PDF upload error:",
            error
        );

        throw error;
    }
};

// =====================================
// UPDATE PDF
// =====================================

export const updatePdf = async (
    id,
    {
        title,
        description,
        category,
        subject,
        access,
        file,
        thumbnail,
    },
    token
) => {
    try {
        const formData = new FormData();

        if (title !== undefined) {
            formData.append(
                "title",
                title
            );
        }

        if (description !== undefined) {
            formData.append(
                "description",
                description
            );
        }

        if (category !== undefined) {
            formData.append(
                "category",
                category
            );
        }

        if (subject !== undefined) {
            formData.append(
                "subject",
                subject
            );
        }

        if (access !== undefined) {
            formData.append(
                "access",
                access
            );
        }

        if (file) {
            formData.append(
                "file",
                file
            );
        }

        if (thumbnail) {
            formData.append(
                "thumbnail",
                thumbnail
            );
        }

        const response = await axios.patch(
            `${apiUrl}/pdfs/${id}`,
            formData,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;

    } catch (error) {
        console.error(
            "PDF update error:",
            error
        );

        throw error;
    }
};

// =====================================
// DELETE PDF
// =====================================

export const deletePdf = async (
    id,
    token
) => {
    try {
        const response = await axios.delete(
            `${apiUrl}/pdfs/${id}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "PDF delete error:",
            error
        );

        throw error;
    }
};

export const reorderPdfs = async (
    token,
    items
) => {
    const response = await fetch(
        `${apiUrl}/pdfs/reorder`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                items
            })
        }
    );

    const data =
        await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            "PDF sıralaması yenilənmədi."
        );
    }

    return data;
};

// =====================================
// GET PUBLIC PDF URL
// =====================================

export const getPublicPDFUrl = async (
    id
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/pdfs/${id}/public-url`
        );

        return response.data;
    } catch (error) {
        console.error(
            "Public PDF URL error:",
            error
        );

        throw error;
    }
};

export const getAdminVideos = async (
    token
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/videos`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );

        return response.data?.videos ||
            response.data ||
            [];

    } catch (error) {
        console.error(
            "Admin videos fetching error:",
            error?.response?.data || error
        );

        throw error;
    }
};



export const getStudentVideos = async (token) => {
    try {
        const response = await axios.get(
            `${apiUrl}/videos`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );

        return response.data?.videos ||
            response.data ||
            [];

    }
    catch (error) {
        console.error(
            "Student videos fetching error:",
            error?.response?.data || error
        );

        throw error;
    }
};

export const getPublicVideos = async () => {
    try {
        const response = await axios.get(
            `${apiUrl}/videos`
        );

        return response.data?.videos ||
            response.data ||
            [];

    } catch (error) {
        console.error(
            "Public videos fetching error:",
            error?.response?.data || error
        );

        throw error;
    }
};




// =====================================
// GET PRIVATE PDF URL
// =====================================

export const getPrivatePDFUrl = async (
    id,
    token
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/pdfs/${id}/url`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Private PDF URL error:",
            error
        );

        throw error;
    }
};


// =====================================
// GET PUBLIC PDFs
// =====================================

export const getPublicPDFs = async () => {
    try {
        const response = await axios.get(
            `${apiUrl}/pdfs/public`
        );

        return response.data;
    } catch (error) {
        console.error(
            "Get public PDFs error:",
            error
        );

        throw error;
    }
};


// =====================================
// GET STUDENT MATERIALS
//
// VERIFIED + ACTIVE
// → PUBLIC + PRIVATE
//
// PENDING / REJECTED
// → PUBLIC ONLY
// =====================================

export const getStudentPDFs = async (
    token
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/pdfs/student`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Student PDFs fetching error:",
            error
        );

        throw error;
    }
};


// =====================================
// EXAMS
// =====================================

// =====================================
// GET ALL ADMIN EXAMS
// =====================================

export const getExams = async (
    token
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/exams`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Exams fetching error:",
            error
        );

        throw error;
    }
};


// =====================================
// GET PUBLISHED EXAMS
// =====================================

export const getPublishedExams = async (
    token = localStorage.getItem("token")
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/exams/published`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Published exams fetching error:",
            error
        );

        throw error;
    }
};


// =====================================
// GET SINGLE EXAM
// =====================================

export const getExamById = async (
    id,
    token
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/exams/${id}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Exam fetching error:",
            error
        );

        throw error;
    }
};

// =====================================
// CREATE EXAM — mövcud funksiyanı əvəz et
// =====================================

export const createExam = async (
    examData,
    token
) => {
    try {
        const formData = new FormData();

        formData.append("title", examData.title);
        formData.append(
            "description",
            examData.description || ""
        );

        formData.append("examType", examData.examType);

        formData.append(
            "subjects",
            JSON.stringify(examData.subjects)
        );

        formData.append(
            "sections",
            JSON.stringify(examData.sections)
        );

        formData.append(
            "duration",
            examData.duration ?? ""
        );

        formData.append(
            "deadline",
            examData.deadline ?? ""
        );

        formData.append(
            "attemptLimit",
            examData.attemptLimit ?? ""
        );

        formData.append(
            "visibility",
            examData.visibility
        );

        if (examData.thumbnail) {
            formData.append(
                "thumbnail",
                examData.thumbnail
            );
        }

        const response = await axios.post(
            `${apiUrl}/exams`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error("Exam creation error:", error);
        throw error;
    }
};


// =====================================
// UPDATE EXAM — mövcud funksiyanı əvəz et
// =====================================

export const updateExam = async (
    id,
    examData,
    token
) => {
    try {
        const formData = new FormData();

        const fields = [
            "title",
            "description",
            "examType",
            "duration",
            "deadline",
            "attemptLimit",
            "visibility"
        ];

        for (const field of fields) {
            if (examData[field] !== undefined) {
                formData.append(
                    field,
                    examData[field] ?? ""
                );
            }
        }

        if (examData.subjects !== undefined) {
            formData.append(
                "subjects",
                JSON.stringify(examData.subjects)
            );
        }

        if (examData.sections !== undefined) {
            formData.append(
                "sections",
                JSON.stringify(examData.sections)
            );
        }

        if (examData.thumbnail) {
            formData.append(
                "thumbnail",
                examData.thumbnail
            );
        }

        const response = await axios.patch(
            `${apiUrl}/exams/${id}`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error("Exam update error:", error);
        throw error;
    }
};


// =====================================
// REORDER EXAMS — yeni funksiya əlavə et
// =====================================



export const reorderExams = async (
    examIds,
    token = localStorage.getItem("token")
) => {
    try {
        const response = await axios.patch(
            `${apiUrl}/exams/reorder`,
            { examIds },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error("Exam reorder error:", error);
        throw error;
    }
};

export const getAdminExams = async (token) => {
    const response = await axios.get(
        `${apiUrl}/exams`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};


export const updateExamPin = async (examId, isPinned, token) => {
    const response = await axios.patch(
        `${apiUrl}/exams/${examId}/pin`,
        { isPinned },
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};


export const setExamPublished = async (examId, published, token) => {
    const action = published ? "publish" : "unpublish";

    const response = await axios.patch(
        `${apiUrl}/exams/${examId}/${action}`,
        {},
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};


export const deleteAdminExam = async (examId, token) => {
    const response = await axios.delete(
        `${apiUrl}/exams/${examId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};

// =====================================
// PUBLISH EXAM
// =====================================

export const publishExam = async (
    id,
    token
) => {
    try {
        const response = await axios.patch(
            `${apiUrl}/exams/${id}/publish`,
            {},
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Exam publish error:",
            error
        );

        throw error;
    }
};


// =====================================
// UNPUBLISH EXAM
// =====================================

export const unpublishExam = async (
    id,
    token
) => {
    try {
        const response = await axios.patch(
            `${apiUrl}/exams/${id}/unpublish`,
            {},
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Exam unpublish error:",
            error
        );

        throw error;
    }
};


// =====================================
// DELETE EXAM
// =====================================

export const deleteExam = async (
    id,
    token
) => {
    try {
        const response = await axios.delete(
            `${apiUrl}/exams/${id}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Exam delete error:",
            error
        );

        throw error;
    }
};


// =====================================
// EXAM SESSIONS
// =====================================

// =====================================
// START EXAM SESSION
// =====================================

export const startExamSession = async (
    examId,
    token = localStorage.getItem("token")
) => {
    try {
        const response = await axios.post(
            `${apiUrl}/exam-sessions/start`,
            {
                examId,
            },
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Start exam session error:",
            error
        );

        throw error;
    }
};


// =====================================
// GET EXAM SESSION
// =====================================

export const getExamSession = async (
    token
) => {
    try {
        const authToken =
            localStorage.getItem(
                "token"
            );

        const response = await axios.get(
            `${apiUrl}/exam-sessions/${token}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${authToken}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Get exam session error:",
            error
        );

        throw error;
    }
};


// =====================================
// GET EXAM QUESTIONS
// =====================================

export const getExamQuestions = async (
    sessionToken
) => {
    try {
        const authToken =
            localStorage.getItem(
                "token"
            );

        const response = await axios.get(
            `${apiUrl}/exam-sessions/${sessionToken}/questions`,
            {
                headers: {
                    Authorization:
                        `Bearer ${authToken}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Get exam questions error:",
            error
        );

        throw error;
    }
};


// =====================================
// COMPLETE EXAM SESSION
// =====================================

export const completeExamSession = async (
    sessionToken
) => {
    try {
        const authToken =
            localStorage.getItem(
                "token"
            );

        const response = await axios.post(
            `${apiUrl}/exam-sessions/${sessionToken}/complete`,
            {},
            {
                headers: {
                    Authorization:
                        `Bearer ${authToken}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Complete exam session error:",
            error
        );

        throw error;
    }
};


// =====================================
// SUBMIT EXAM
// =====================================

export const submitExam = async (
    sessionToken,
    answers
) => {
    try {
        const authToken =
            localStorage.getItem(
                "token"
            );

        const response = await axios.post(
            `${apiUrl}/exam-sessions/${sessionToken}/submit`,
            {
                answers,
            },
            {
                headers: {
                    Authorization:
                        `Bearer ${authToken}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Submit exam error:",
            error
        );

        throw error;
    }
};


// =====================================
// ADMIN — REACTIVATE EXAM SESSION
// =====================================

export const reactivateExamSession = async (
    sessionId,
    token
) => {
    try {
        const response = await axios.post(
            `${apiUrl}/exam-sessions/${sessionId}/reactivate`,
            {},
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Reactivate exam session error:",
            error
        );

        throw error;
    }
};


// =====================================
// QUESTIONS
// =====================================

// =====================================
// GET QUESTION BY ID
// =====================================

export const getQuestionById = async (
    id,
    token
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/questions/${id}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Question fetching error:",
            error
        );

        throw error;
    }
};



// =====================================
// GET QUESTIONS BY EXAM
// =====================================

export const getQuestionsByExam = async (
    examId,
    token
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/questions/exam/${examId}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Questions fetching error:",
            error
        );

        throw error;
    }
};


// =====================================
// GET QUESTION IMAGE URL
// =====================================

export const getQuestionImageUrl = async (key, token) => {
    const response = await axios.get(`${apiUrl}/questions/image-url`, {
        params: { key },
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return response.data;
};

// =====================================
// UPLOAD QUESTION
// =====================================

export const uploadQuestion = async ({
    examId,
    order,
    questionType,
    correctAnswer,
    correctAnswers,
    variantCount,
    image,
    token,
}) => {
    try {
        const formData = new FormData();

        formData.append(
            "examId",
            examId
        );

        formData.append(
            "order",
            order
        );

        formData.append(
            "questionType",
            questionType
        );

        if (
            correctAnswer !==
            undefined
        ) {
            formData.append(
                "correctAnswer",
                correctAnswer
            );
        }

        if (
            Array.isArray(
                correctAnswers
            )
        ) {
            formData.append(
                "correctAnswers",
                JSON.stringify(
                    correctAnswers
                )
            );
        }

        if (
            variantCount !==
            undefined
        ) {
            formData.append(
                "variantCount",
                variantCount
            );
        }

        formData.append(
            "image",
            image
        );

        const response = await axios.post(
            `${apiUrl}/questions`,
            formData,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Question upload error:",
            error
        );

        throw error;
    }
};

// =====================================
// BULK UPLOAD QUESTIONS
// =====================================

export const uploadBulkQuestions = async (
    examId,
    questions,
    images,
    token
) => {
    try {
        const formData = new FormData();

        formData.append(
            "examId",
            examId
        );

        formData.append(
            "questions",
            JSON.stringify(
                questions
            )
        );

        images.forEach((image) => {
            formData.append(
                "images",
                image
            );
        });

        const response = await axios.post(
            `${apiUrl}/questions/bulk`,
            formData,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Bulk questions upload error:",
            error
        );

        throw error;
    }
};

// =====================================
// REORDER QUESTIONS
// =====================================

export const reorderQuestions = async (
    examId,
    items,
    token
) => {
    try {
        const response = await axios.patch(
            `${apiUrl}/questions/reorder`,
            {
                examId,
                items
            },
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Question reorder error:",
            error
        );

        throw error;
    }
};


// =====================================
// UPDATE QUESTION
// =====================================

export const updateQuestion = async (
    id,
    {
        examId,
        order,
        questionType,
        correctAnswer,
        correctAnswers,
        variantCount,
        matchingLeft,
        matchingRight,
        correctMatches,
        image,
    },
    token
) => {
    try {
        const formData = new FormData();

        if (examId !== undefined) {
            formData.append(
                "examId",
                examId
            );
        }

        if (order !== undefined) {
            formData.append(
                "order",
                order
            );
        }

        if (questionType !== undefined) {
            formData.append(
                "questionType",
                questionType
            );
        }

        if (correctAnswer !== undefined) {
            formData.append(
                "correctAnswer",
                correctAnswer
            );
        }

        if (Array.isArray(correctAnswers)) {
            formData.append(
                "correctAnswers",
                JSON.stringify(
                    correctAnswers
                )
            );
        }

        if (variantCount !== undefined) {
            formData.append(
                "variantCount",
                variantCount
            );
        }

        if (Array.isArray(matchingLeft)) {
            formData.append(
                "matchingLeft",
                JSON.stringify(
                    matchingLeft
                )
            );
        }

        if (Array.isArray(matchingRight)) {
            formData.append(
                "matchingRight",
                JSON.stringify(
                    matchingRight
                )
            );
        }

        if (correctMatches !== undefined) {
            formData.append(
                "correctMatches",
                JSON.stringify(
                    correctMatches
                )
            );
        }

        if (image) {
            formData.append(
                "image",
                image
            );
        }

        const response = await axios.patch(
            `${apiUrl}/questions/${id}`,
            formData,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Question update error:",
            error
        );

        throw error;
    }
};

// =====================================
// DELETE QUESTION
// =====================================

export const deleteQuestion = async (
    id,
    token
) => {
    try {
        const response = await axios.delete(
            `${apiUrl}/questions/${id}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Question delete error:",
            error
        );

        throw error;
    }
};


// =====================================
// EXAM RESULTS
// =====================================

// =====================================
// GET MY EXAM RESULTS
// =====================================

export const getMyExamResults = async (
    token = localStorage.getItem("token")
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/exam-results`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Exam results fetching error:",
            error
        );

        throw error;
    }
};


// =====================================
// GET SINGLE EXAM RESULT
// =====================================

export const getExamResult = async (
    resultId,
    token = localStorage.getItem("token")
) => {
    try {
        const response = await axios.get(
            `${apiUrl}/exam-results/${resultId}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Exam result fetching error:",
            error
        );

        throw error;
    }
};

export const getVideos = async () => {
    try {
        const response = await axios.get(
            `${apiUrl}/videos`
        );

        return response.data;
    } catch (error) {
        console.error(
            "Error fetching videos:",
            error
        );

        throw error;
    }
};

export const getVideoById = async (id, token) => {
    const response = await axios.get(
        `${apiUrl}/videos/${id}`,
        {
            headers: token
                ? {
                    Authorization: `Bearer ${token}`
                }
                : {}
        }
    );

    return response.data;
};

export const createVideo = async (
    formData,
    token
) => {
    try {
        const response = await axios.post(
            `${apiUrl}/videos`,
            formData,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Error creating video:",
            error
        );

        throw error;
    }
};

export const updateVideo = async (
    id,
    formData,
    token
) => {
    try {
        const response = await axios.patch(
            `${apiUrl}/videos/${id}`,
            formData,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Error updating video:",
            error
        );

        throw error;
    }
};

export const deleteVideo = async (
    id,
    token
) => {
    try {
        const response = await axios.delete(
            `${apiUrl}/videos/${id}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Error deleting video:",
            error
        );

        throw error;
    }
};

export const getVideoThumbnail = async (
    id,
    token
) => {
    try {
        const config = token
            ? {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
            : {};

        const response = await axios.get(
            `${apiUrl}/videos/${id}/thumbnail`,
            config
        );

        return response.data;
    } catch (error) {
        console.error(
            "Error fetching video thumbnail:",
            error
        );

        throw error;
    }
};

export const reorderVideos = async (
    videoIds,
    token
) => {
    try {
        const response = await axios.patch(
            `${apiUrl}/videos/reorder`,
            {
                videoIds
            },
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Error reordering videos:",
            error
        );

        throw error;
    }
};

const videoEngagementUrl =
    `${apiUrl}/video-engagement`;


const videoEngagementConfig = (token) => ({
    headers: {
        Authorization: `Bearer ${token}`
    }
});


export const getVideoEngagement = async (
    videoId,
    token,
    signal
) => {
    const { data } = await axios.get(
        `${videoEngagementUrl}/${videoId}`,
        {
            ...videoEngagementConfig(token),
            signal
        }
    );

    return data;
};


export const setVideoLike = async (
    videoId,
    liked,
    token
) => {
    const { data } = await axios.put(
        `${videoEngagementUrl}/${videoId}/like`,
        {
            liked
        },
        videoEngagementConfig(token)
    );

    return data;
};


export const getVideoComments = async (
    videoId,
    token,
    before = null
) => {
    const { data } = await axios.get(
        `${videoEngagementUrl}/${videoId}/comments`,
        {
            ...videoEngagementConfig(token),

            params: before
                ? { before }
                : {}
        }
    );

    return data;
};


export const addVideoComment = async (
    videoId,
    text,
    token,
    parentCommentId = null
) => {
    const { data } = await axios.post(
        `${videoEngagementUrl}/${videoId}/comments`,
        {
            text,
            parentCommentId
        },
        videoEngagementConfig(token)
    );

    return data;
};


export const editVideoComment = async (
    videoId,
    commentId,
    text,
    token
) => {
    const { data } = await axios.patch(
        `${videoEngagementUrl}/${videoId}/comments/${commentId}`,
        {
            text
        },
        videoEngagementConfig(token)
    );

    return data;
};


export const deleteVideoComment = async (
    videoId,
    commentId,
    token
) => {
    const { data } = await axios.delete(
        `${videoEngagementUrl}/${videoId}/comments/${commentId}`,
        videoEngagementConfig(token)
    );

    return data;
};

export const sendActivityHeartbeat = async (
    token
) => {
    const response =
        await axios.post(
            `${apiUrl}/activity/heartbeat`,
            {},
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );


    return response.data;
};


export const endActivitySession = async (
    token
) => {
    const response =
        await axios.post(
            `${apiUrl}/activity/end-session`,
            {},
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );


    return response.data;
};


export const getUserActivityStats = async (
    token
) => {
    const response =
        await axios.get(
            `${apiUrl}/activity/stats`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );


    return response.data;
};

export const getMyActivityStats = async (
    token
) => {
    const response =
        await axios.get(
            `${apiUrl}/activity/me`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );


    return response.data;
};


export const getActivityLeaderboard = async (
    token,
    period = "all",
    limit = 10
) => {
    const response =
        await axios.get(
            `${apiUrl}/activity/leaderboard`,
            {
                params: {
                    period,
                    limit
                },

                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );


    const buildProfileImageUrl = (
        profileImage
    ) => {
        if (!profileImage) {
            return null;
        }


        if (
            profileImage.startsWith("http://") ||
            profileImage.startsWith("https://")
        ) {
            return profileImage;
        }


        if (
            profileImage.startsWith("/")
        ) {
            return `${apiUrl.slice(0, -4)}${profileImage}`;
        }


        return `${apiUrl.slice(0, -4)}/uploads/profile-images/${profileImage}`;
    };


    const users =
        (
            response.data.users ||
            []
        ).map(
            (user) => ({
                ...user,

                profileImage:
                    buildProfileImageUrl(
                        user.profileImage
                    )
            })
        );


    const currentUser =
        response.data.currentUser
            ? {
                ...response.data.currentUser,

                profileImage:
                    buildProfileImageUrl(
                        response.data.currentUser.profileImage
                    )
            }
            : null;


    return {
        ...response.data,

        users,

        currentUser
    };
};

export const getStudentDashboard = async (token, signal) => {
    const response = await axios.get(`${apiUrl}/dashboard`, {
        signal,
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};
