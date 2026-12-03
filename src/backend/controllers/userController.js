import bcrypt from "bcryptjs";
import User from "../models/User.js";

// =========================
// CONSTANTS
// =========================

const ALLOWED_ROLES = [
    "admin",
    "student"
];

const ALLOWED_STATUSES = [
    "active",
    "inactive"
];

const ALLOWED_VERIFICATION_STATUSES = [
    "pending",
    "verified",
    "rejected"
];


// =========================
// CREATE STUDENT
// Admin tərəfindən yaradılan tələbə
// =========================

export const createStudent = async (req, res) => {
    try {
        const {
            name,
            surname,
            email,
            password,
            student
        } = req.body;

        // =========================
        // ƏSAS MƏLUMATLAR
        // =========================

        if (
            !name ||
            !surname ||
            !email ||
            !password
        ) {
            return res.status(400).json({
                message:
                    "Ad, soyad, email və şifrə doldurulmalıdır."
            });
        }

        // =========================
        // STUDENT OBJECT
        // =========================

        if (
            !student ||
            typeof student !== "object"
        ) {
            return res.status(400).json({
                message:
                    "Tələbə məlumatları göndərilməyib."
            });
        }

        const {
            phone,
            university,
            specialization,
            course,
            isGraduated
        } = student;

        // =========================
        // MƏCBURİ SAHƏLƏR
        // =========================

        if (
            !phone ||
            !university ||
            !specialization ||
            course === undefined
        ) {
            return res.status(400).json({
                message:
                    "Tələbə üçün bütün xanalar doldurulmalıdır."
            });
        }

        // =========================
        // COURSE
        // =========================

        const numericCourse = Number(course);

        if (
            !Number.isInteger(numericCourse) ||
            numericCourse < 1 ||
            numericCourse > 6
        ) {
            return res.status(400).json({
                message:
                    "Kurs 1 ilə 6 arasında olmalıdır."
            });
        }

        // =========================
        // EMAIL
        // =========================

        const normalizedEmail =
            email.trim().toLowerCase();

        const existingUser =
            await User.findOne({
                email: normalizedEmail
            });

        if (existingUser) {
            return res.status(409).json({
                message:
                    "Bu email artıq istifadə olunur."
            });
        }

        // =========================
        // PASSWORD
        // =========================

        if (password.length < 6) {
            return res.status(400).json({
                message:
                    "Şifrə ən azı 6 simvoldan ibarət olmalıdır."
            });
        }

        const hashedPassword =
            await bcrypt.hash(password, 12);

        // =========================
        // CREATE
        // =========================

        const newStudent =
            await User.create({
                name: name.trim(),
                surname: surname.trim(),
                email: normalizedEmail,
                password: hashedPassword,

                role: "student",

                status: "active",

                verificationStatus: "pending",

                student: {
                    phone: phone.trim(),
                    university: university.trim(),
                    specialization:
                        specialization.trim(),
                    course: numericCourse,
                    isGraduated:
                        Boolean(isGraduated)
                }
            });

        return res.status(201).json({
            message:
                "Tələbə uğurla yaradıldı. Təsdiq gözləyir.",

            user: {
                id: newStudent._id,
                name: newStudent.name,
                surname: newStudent.surname,
                email: newStudent.email,
                role: newStudent.role,
                status: newStudent.status,
                verificationStatus:
                    newStudent.verificationStatus,
                student: newStudent.student
            }
        });

    } catch (error) {
        console.error(
            "Create student error:",
            error
        );

        return res.status(500).json({
            message:
                "Server xətası."
        });
    }
};


// =========================
// GET USERS
// =========================

export const getUsers = async (req, res) => {
    try {
        const {
            role,
            status,
            verificationStatus,
            search
        } = req.query;

        const filter = {};

        // =========================
        // ROLE
        // =========================

        if (role) {
            if (
                !ALLOWED_ROLES.includes(role)
            ) {
                return res.status(400).json({
                    message:
                        "Role dəyəri yanlışdır."
                });
            }

            filter.role = role;
        }

        // =========================
        // STATUS
        // =========================

        if (status) {
            if (
                !ALLOWED_STATUSES.includes(status)
            ) {
                return res.status(400).json({
                    message:
                        "Status dəyəri yanlışdır."
                });
            }

            filter.status = status;
        }

        // =========================
        // VERIFICATION STATUS
        // =========================

        if (verificationStatus) {
            if (
                !ALLOWED_VERIFICATION_STATUSES.includes(
                    verificationStatus
                )
            ) {
                return res.status(400).json({
                    message:
                        "Verification status dəyəri yanlışdır."
                });
            }

            filter.verificationStatus =
                verificationStatus;
        }

        // =========================
        // SEARCH
        // =========================

        if (search) {
            const safeSearch =
                search.trim();

            if (safeSearch) {
                filter.$or = [
                    {
                        name: {
                            $regex: safeSearch,
                            $options: "i"
                        }
                    },
                    {
                        surname: {
                            $regex: safeSearch,
                            $options: "i"
                        }
                    },
                    {
                        email: {
                            $regex: safeSearch,
                            $options: "i"
                        }
                    },
                    {
                        "student.phone": {
                            $regex: safeSearch,
                            $options: "i"
                        }
                    },
                    {
                        "student.university": {
                            $regex: safeSearch,
                            $options: "i"
                        }
                    },
                    {
                        "student.specialization": {
                            $regex: safeSearch,
                            $options: "i"
                        }
                    }
                ];
            }
        }

        const users =
            await User.find(filter)
                .select("-password")
                .sort({
                    createdAt: -1
                });

        return res.status(200).json({
            count: users.length,
            users
        });

    } catch (error) {
        console.error(
            "Get users error:",
            error
        );

        return res.status(500).json({
            message:
                "Server xətası."
        });
    }
};


// =========================
// GET USER BY ID
// =========================

export const getUserById = async (
    req,
    res
) => {
    try {
        const { id } = req.params;

        const user =
            await User.findById(id)
                .select("-password");

        if (!user) {
            return res.status(404).json({
                message:
                    "İstifadəçi tapılmadı."
            });
        }

        return res.status(200).json({
            user
        });

    } catch (error) {
        console.error(
            "Get user by id error:",
            error
        );

        return res.status(500).json({
            message:
                "Server xətası."
        });
    }
};


// =========================
// GET PENDING VERIFICATIONS
// =========================

export const getPendingVerifications =
    async (req, res) => {
        try {
            const users =
                await User.find({
                    role: "student",
                    verificationStatus:
                        "pending"
                })
                    .select("-password")
                    .sort({
                        createdAt: 1
                    });

            return res.status(200).json({
                count: users.length,
                users
            });

        } catch (error) {
            console.error(
                "Get pending verifications error:",
                error
            );

            return res.status(500).json({
                message:
                    "Server xətası."
            });
        }
    };


// =========================
// UPDATE VERIFICATION STATUS
// =========================

export const updateVerificationStatus =
    async (req, res) => {
        try {
            const { id } = req.params;
            const {
                verificationStatus
            } = req.body;

            // =========================
            // VALIDATION
            // =========================

            if (
                !ALLOWED_VERIFICATION_STATUSES.includes(
                    verificationStatus
                )
            ) {
                return res.status(400).json({
                    message:
                        "Verification status dəyəri yanlışdır."
                });
            }

            // =========================
            // FIND USER
            // =========================

            const user =
                await User.findById(id);

            if (!user) {
                return res.status(404).json({
                    message:
                        "İstifadəçi tapılmadı."
                });
            }

            // =========================
            // ONLY STUDENT
            // =========================

            if (
                user.role !== "student"
            ) {
                return res.status(400).json({
                    message:
                        "Yalnız tələbə hesablarının verification statusu dəyişdirilə bilər."
                });
            }

            // =========================
            // UPDATE
            // =========================

            user.verificationStatus =
                verificationStatus;

            await user.save();

            return res.status(200).json({
                message:
                    verificationStatus ===
                        "verified"
                        ? "İstifadəçi uğurla təsdiqləndi."
                        : verificationStatus ===
                            "rejected"
                            ? "İstifadəçi rədd edildi."
                            : "İstifadəçi pending vəziyyətinə qaytarıldı.",

                user: {
                    id: user._id,
                    name: user.name,
                    surname: user.surname,
                    email: user.email,
                    role: user.role,
                    status: user.status,
                    verificationStatus:
                        user.verificationStatus,
                    student:
                        user.student || null
                }
            });

        } catch (error) {
            console.error(
                "Update verification status error:",
                error
            );

            return res.status(500).json({
                message:
                    "Verification status dəyişdirilərkən server xətası baş verdi."
            });
        }
    };


// =========================
// VERIFY USER
// Köhnə endpoint
// =========================

export const verifyUser = async (
    req,
    res
) => {
    try {
        const { id } = req.params;

        const user =
            await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message:
                    "İstifadəçi tapılmadı."
            });
        }

        if (
            user.role !== "student"
        ) {
            return res.status(400).json({
                message:
                    "Yalnız tələbə hesabları təsdiqlənə bilər."
            });
        }

        if (
            user.status !== "active"
        ) {
            return res.status(400).json({
                message:
                    "Deaktiv hesab təsdiqlənə bilməz."
            });
        }

        user.verificationStatus =
            "verified";

        await user.save();

        return res.status(200).json({
            message:
                "İstifadəçi uğurla təsdiqləndi.",

            user: {
                id: user._id,
                name: user.name,
                surname: user.surname,
                email: user.email,
                role: user.role,
                status: user.status,
                verificationStatus:
                    user.verificationStatus
            }
        });

    } catch (error) {
        console.error(
            "Verify user error:",
            error
        );

        return res.status(500).json({
            message:
                "Server xətası."
        });
    }
};


// =========================
// REJECT USER
// Köhnə endpoint
// =========================

export const rejectUser = async (
    req,
    res
) => {
    try {
        const { id } = req.params;

        const user =
            await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message:
                    "İstifadəçi tapılmadı."
            });
        }

        if (
            user.role !== "student"
        ) {
            return res.status(400).json({
                message:
                    "Yalnız tələbə hesablarının təsdiq statusu dəyişdirilə bilər."
            });
        }

        user.verificationStatus =
            "rejected";

        await user.save();

        return res.status(200).json({
            message:
                "İstifadəçi rədd edildi.",

            user: {
                id: user._id,
                name: user.name,
                surname: user.surname,
                email: user.email,
                role: user.role,
                status: user.status,
                verificationStatus:
                    user.verificationStatus
            }
        });

    } catch (error) {
        console.error(
            "Reject user error:",
            error
        );

        return res.status(500).json({
            message:
                "Server xətası."
        });
    }
};


// =========================
// UPDATE ACCOUNT STATUS
// =========================

export const updateAccountStatus =
    async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            // =========================
            // VALIDATION
            // =========================

            if (
                !ALLOWED_STATUSES.includes(
                    status
                )
            ) {
                return res.status(400).json({
                    message:
                        "Status dəyəri yanlışdır."
                });
            }

            // =========================
            // FIND USER
            // =========================

            const user =
                await User.findById(id);

            if (!user) {
                return res.status(404).json({
                    message:
                        "İstifadəçi tapılmadı."
                });
            }

            // =========================
            // ADMIN SELF PROTECTION
            // =========================

            if (
                req.user.userId ===
                user._id.toString()
            ) {
                return res.status(400).json({
                    message:
                        "Öz admin hesabınızı dəyişə bilməzsiniz."
                });
            }

            // =========================
            // UPDATE
            // =========================

            user.status = status;

            await user.save();

            return res.status(200).json({
                message:
                    status === "active"
                        ? "İstifadəçi uğurla aktivləşdirildi."
                        : "İstifadəçi uğurla deaktiv edildi.",

                user: {
                    id: user._id,
                    name: user.name,
                    surname: user.surname,
                    email: user.email,
                    role: user.role,
                    status: user.status,
                    verificationStatus:
                        user.verificationStatus,
                    student:
                        user.student || null
                }
            });

        } catch (error) {
            console.error(
                "Update account status error:",
                error
            );

            return res.status(500).json({
                message:
                    "Hesab statusu dəyişdirilərkən server xətası baş verdi."
            });
        }
    };


// =========================
// UPDATE USER
// Personal məlumatlar
// =========================

export const updateUser = async (
    req,
    res
) => {
    try {
        const { id } = req.params;

        const user =
            await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message:
                    "İstifadəçi tapılmadı."
            });
        }

        const {
            name,
            surname,
            email,
            password,
            student
        } = req.body;

        // =========================
        // NAME
        // =========================

        if (name !== undefined) {
            if (
                typeof name !== "string" ||
                !name.trim()
            ) {
                return res.status(400).json({
                    message:
                        "Ad boş ola bilməz."
                });
            }

            user.name = name.trim();
        }

        // =========================
        // SURNAME
        // =========================

        if (surname !== undefined) {
            if (
                typeof surname !== "string" ||
                !surname.trim()
            ) {
                return res.status(400).json({
                    message:
                        "Soyad boş ola bilməz."
                });
            }

            user.surname =
                surname.trim();
        }

        // =========================
        // EMAIL
        // =========================

        if (email !== undefined) {
            if (
                typeof email !== "string" ||
                !email.trim()
            ) {
                return res.status(400).json({
                    message:
                        "Email boş ola bilməz."
                });
            }

            const normalizedEmail =
                email.trim().toLowerCase();

            const existingUser =
                await User.findOne({
                    email:
                        normalizedEmail,
                    _id: {
                        $ne: id
                    }
                });

            if (existingUser) {
                return res.status(409).json({
                    message:
                        "Bu email artıq istifadə olunur."
                });
            }

            user.email =
                normalizedEmail;
        }

        // =========================
        // PASSWORD
        // =========================

        if (
            password !== undefined &&
            password !== ""
        ) {
            if (
                typeof password !==
                "string" ||
                password.length < 6
            ) {
                return res.status(400).json({
                    message:
                        "Şifrə ən azı 6 simvoldan ibarət olmalıdır."
                });
            }

            user.password =
                await bcrypt.hash(
                    password,
                    12
                );
        }

        // =========================
        // STUDENT
        // =========================

        if (
            user.role === "student" &&
            student !== undefined
        ) {
            if (
                !student ||
                typeof student !== "object"
            ) {
                return res.status(400).json({
                    message:
                        "Tələbə məlumatları düzgün göndərilməyib."
                });
            }

            const {
                phone,
                university,
                specialization,
                course,
                isGraduated
            } = student;

            // =========================
            // REQUIRED FIELDS
            // =========================

            if (
                phone === undefined ||
                university === undefined ||
                specialization === undefined ||
                course === undefined
            ) {
                return res.status(400).json({
                    message:
                        "Tələbə üçün bütün məlumatlar göndərilməlidir."
                });
            }

            // =========================
            // PHONE
            // =========================

            if (
                typeof phone !== "string" ||
                !phone.trim()
            ) {
                return res.status(400).json({
                    message:
                        "Telefon nömrəsi doldurulmalıdır."
                });
            }

            // =========================
            // UNIVERSITY
            // =========================

            if (
                typeof university !==
                "string" ||
                !university.trim()
            ) {
                return res.status(400).json({
                    message:
                        "Universitet doldurulmalıdır."
                });
            }

            // =========================
            // SPECIALIZATION
            // =========================

            if (
                typeof specialization !==
                "string" ||
                !specialization.trim()
            ) {
                return res.status(400).json({
                    message:
                        "İxtisas doldurulmalıdır."
                });
            }

            // =========================
            // COURSE
            // =========================

            const numericCourse =
                Number(course);

            if (
                !Number.isInteger(
                    numericCourse
                ) ||
                numericCourse < 1 ||
                numericCourse > 6
            ) {
                return res.status(400).json({
                    message:
                        "Kurs 1 ilə 6 arasında olmalıdır."
                });
            }

            // =========================
            // UPDATE STUDENT
            // =========================

            user.student.phone =
                phone.trim();

            user.student.university =
                university.trim();

            user.student.specialization =
                specialization.trim();

            user.student.course =
                numericCourse;

            user.student.isGraduated =
                Boolean(isGraduated);
        }

        await user.save();

        return res.status(200).json({
            message:
                "İstifadəçi uğurla yeniləndi.",

            user: {
                id: user._id,
                name: user.name,
                surname: user.surname,
                email: user.email,
                role: user.role,
                status: user.status,
                verificationStatus:
                    user.verificationStatus,
                student:
                    user.student || null
            }
        });

    } catch (error) {
        console.error(
            "Update user error:",
            error
        );

        return res.status(500).json({
            message:
                "Server xətası."
        });
    }
};


// =========================
// DEACTIVATE USER
// Faktiki delete yox
// =========================

export const deleteUser = async (
    req,
    res
) => {
    try {
        const { id } = req.params;

        const user =
            await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message:
                    "İstifadəçi tapılmadı."
            });
        }

        // =========================
        // ADMIN SELF PROTECTION
        // =========================

        if (
            req.user.userId ===
            user._id.toString()
        ) {
            return res.status(400).json({
                message:
                    "Öz admin hesabınızı deaktiv edə bilməzsiniz."
            });
        }

        if (
            user.status === "inactive"
        ) {
            return res.status(400).json({
                message:
                    "Bu istifadəçi artıq deaktivdir."
            });
        }

        user.status = "inactive";

        await user.save();

        return res.status(200).json({
            message:
                "İstifadəçi uğurla deaktiv edildi."
        });

    } catch (error) {
        console.error(
            "Delete user error:",
            error
        );

        return res.status(500).json({
            message:
                "Server xətası."
        });
    }
};


// =========================
// SET ALL STUDENTS PENDING
// =========================

export const setPendingAll = async (
    req,
    res
) => {
    try {
        const result =
            await User.updateMany(
                {
                    role: "student",
                    verificationStatus: {
                        $ne: "pending"
                    }
                },
                {
                    $set: {
                        verificationStatus:
                            "pending"
                    }
                }
            );

        return res.status(200).json({
            message:
                "Bütün tələbələrin təsdiq statusu pending edildi.",

            modifiedCount:
                result.modifiedCount
        });

    } catch (error) {
        console.error(
            "Set pending all error:",
            error
        );

        return res.status(500).json({
            message:
                "Statuslar dəyişdirilərkən server xətası baş verdi."
        });
    }
};