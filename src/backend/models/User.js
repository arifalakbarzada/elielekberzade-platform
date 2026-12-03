import mongoose from "mongoose";


const studentSchema = new mongoose.Schema(
    {
        phone: {
            type: String,
            required: true,
            trim: true
        },

        university: {
            type: String,
            required: true,
            trim: true
        },

        specialization: {
            type: String,
            required: true,
            trim: true
        },

        course: {
            type: Number,
            default: null,

            required: function () {
                return this.isGraduated !== true;
            },

            min: 1,
            max: 6,

            validate: {
                validator(value) {
                    return (
                        value == null ||
                        Number.isInteger(value)
                    );
                },
                message: "Kurs tam ədəd olmalıdır."
            }
        },

        isGraduated: {
            type: Boolean,
            default: false
        }
    },
    {
        _id: false
    }
);


// Məzun istifadəçinin kursu saxlanılmır.
// Köhnə məzun hesabı save ediləndə də bu qayda tətbiq olunur.
studentSchema.pre("validate", function () {
    if (this.isGraduated === true) {
        this.course = null;
    }
});


const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        surname: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 6
        },

        profileImage: {
            type: String,
            default: null,
            trim: true
        },

        role: {
            type: String,
            enum: ["admin", "student"],
            default: "student",
            required: true
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
            required: true
        },

        verificationStatus: {
            type: String,
            enum: ["pending", "verified", "rejected"],

            default: function () {
                return this.role === "admin"
                    ? "verified"
                    : "pending";
            },

            required: true
        },

        emailVerifiedAt: {
            type: Date,
            default: null
        },

        authVersion: {
            type: Number,
            default: 0,
            min: 0
        },

        student: {
            type: studentSchema,

            required: function () {
                return this.role === "student";
            }
        }
    },
    {
        timestamps: true
    }
);


const User = mongoose.model("User", userSchema);

export default User;