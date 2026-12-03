import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import path from "path";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import pdfRoutes from "./routes/pdfRoutes.js";
import examRoutes from "./routes/examRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import examSessionRoutes from "./routes/examSessionRoutes.js";
import examResultRoutes from "./routes/examResultRoutes.js";
import videoRoutes from "./routes/videoRoutes.js";
import videoEngagementRoutes from "./routes/videoEngagementRoutes.js";
import activityRoutes from "./routes/userActivityRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

import User from "./models/User.js";
import EmailVerification from "./models/EmailVerification.js";
import AuthRateLimit from "./models/AuthRateLimit.js";
import PasswordReset from "./models/PasswordReset.js";
import Exam from "./models/Exam.js";


dotenv.config();


const app = express();


/*
|--------------------------------------------------------------------------
| Basic security
|--------------------------------------------------------------------------
*/

app.disable("x-powered-by");


/*
|--------------------------------------------------------------------------
| Reverse proxy
|--------------------------------------------------------------------------
|
| Nginx -> 127.0.0.1:5000
|
| "loopback" yalnız localhost proxy-yə güvənir.
|
*/

app.set(
    "trust proxy",
    "loopback"
);


/*
|--------------------------------------------------------------------------
| Helmet
|--------------------------------------------------------------------------
|
| Security header-ləri avtomatik əlavə edir.
|
*/

app.use(
    helmet({
        /*
         * API əsasən JSON qaytardığı üçün
         * CSP burada frontend qədər kritik deyil.
         *
         * Upload olunan şəkillərin başqa origin-dən
         * frontend-də göstərilməsinə mane olmamaq üçün
         * CORP-ni cross-origin edirik.
         */
        crossOriginResourcePolicy: {
            policy: "cross-origin"
        }
    })
);


/*
|--------------------------------------------------------------------------
| CORS
|--------------------------------------------------------------------------
*/

const allowedOrigins = [
    "https://elielekberzade.az",
    "https://www.elielekberzade.az"
];


/*
 * Development zamanı localhost istifadə edirsənsə,
 * production olmayan mühitdə əlavə olunur.
 */

if (
    process.env.NODE_ENV !==
    "production"
) {
    allowedOrigins.push(
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    );
}


const corsOptions = {

    origin: (
        origin,
        callback
    ) => {

        /*
         * Origin olmayan request-lər:
         *
         * - curl
         * - Postman
         * - server-to-server
         *
         * CORS browser mexanizmidir,
         * buna görə bunları bloklamırıq.
         */

        if (!origin) {
            return callback(
                null,
                true
            );
        }


        if (
            allowedOrigins.includes(
                origin
            )
        ) {
            return callback(
                null,
                true
            );
        }


        return callback(
            new Error(
                "CORS origin icazəli deyil"
            )
        );
    },


    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],


    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ],


    /*
     * JWT Authorization header ilə işləyirsənsə
     * credentials:true lazım deyil.
     *
     * Gələcəkdə HttpOnly cookie istifadə etsən,
     * bunu true etmək lazım olacaq.
     */

    credentials: false,


    optionsSuccessStatus: 204,


    /*
     * Browser preflight nəticəsini
     * 1 saat cache edə bilər.
     */

    maxAge: 3600
};


app.use(
    cors(corsOptions)
);


/*
|--------------------------------------------------------------------------
| Body parsers
|--------------------------------------------------------------------------
*/

app.use(
    express.json({
        limit: "3mb"
    })
);


app.use(
    express.urlencoded({
        extended: true,
        limit: "3mb"
    })
);


/*
|--------------------------------------------------------------------------
| Health / root route
|--------------------------------------------------------------------------
*/

app.get(
    "/",
    (
        req,
        res
    ) => {

        res.status(200).json({
            message:
                "MagistrOL API işləyir"
        });
    }
);


/*
|--------------------------------------------------------------------------
| Static uploads
|--------------------------------------------------------------------------
*/

app.use(
    "/uploads",
    express.static(
        path.join(
            process.cwd(),
            "uploads"
        ),
        {
            /*
             * Browser MIME sniffing riskini azaltmaq üçün
             * Helmet artıq nosniff header-i verir.
             *
             * Dotfile-ların təqdim edilməsinin
             * qarşısını alırıq.
             */

            dotfiles: "deny",

            /*
             * Directory redirect-lərinə ehtiyac yoxdur.
             */

            redirect: false,

            /*
             * Static fayllar üçün cache.
             */

            maxAge: "1d"
        }
    )
);


/*
|--------------------------------------------------------------------------
| API routes
|--------------------------------------------------------------------------
*/

app.use(
    "/api/auth",
    authRoutes
);


app.use(
    "/api/users",
    userRoutes
);


app.use(
    "/api/pdfs",
    pdfRoutes
);


app.use(
    "/api/exams",
    examRoutes
);


app.use(
    "/api/questions",
    questionRoutes
);


app.use(
    "/api/exam-sessions",
    examSessionRoutes
);


app.use(
    "/api/exam-results",
    examResultRoutes
);


app.use(
    "/api/video-engagement",
    videoEngagementRoutes
);


app.use(
    "/api/activity",
    activityRoutes
);


app.use(
    "/api/videos",
    videoRoutes
);

app.use(
    "/api/dashboard",
    dashboardRoutes
);

/*
|--------------------------------------------------------------------------
| 404 handler
|--------------------------------------------------------------------------
*/

app.use(
    (
        req,
        res
    ) => {

        res.status(404).json({
            success: false,
            message:
                "Endpoint tapılmadı"
        });
    }
);


/*
|--------------------------------------------------------------------------
| Global error handler
|--------------------------------------------------------------------------
*/

app.use(
    (
        error,
        req,
        res,
        next
    ) => {

        /*
         * CORS error
         */

        if (
            error?.message ===
            "CORS origin icazəli deyil"
        ) {

            return res
                .status(403)
                .json({
                    success: false,
                    message:
                        "Origin icazəli deyil"
                });
        }


        /*
         * Production-da stack trace
         * client-ə göndərilmir.
         */

        console.error(
            "Unhandled server error",
            {
                method:
                    req.method,

                path:
                    req.originalUrl,

                message:
                    error?.message ||
                    "Unknown error"
            }
        );


        return res
            .status(
                error?.status ||
                500
            )
            .json({
                success: false,

                message:
                    process.env.NODE_ENV ===
                        "production"
                        ? "Server xətası baş verdi"
                        : (
                            error?.message ||
                            "Server xətası baş verdi"
                        )
            });
    }
);


/*
|--------------------------------------------------------------------------
| Server
|--------------------------------------------------------------------------
*/

const PORT =
    process.env.PORT ||
    5000;


const HOST =
    "127.0.0.1";


const startServer =
    async () => {

        try {

            await connectDB();


            console.log(
                "Database:",
                mongoose
                    .connection
                    .db
                    .databaseName
            );


            /*
             * Lazım olan index-ləri
             * startup zamanı təmin edirik.
             */

            await Promise.all([
                User.createIndexes(),

                EmailVerification.createIndexes(),

                AuthRateLimit.createIndexes(),

                Exam.createIndexes()
            ]);


            app.listen(
                PORT,
                HOST,
                () => {

                    console.log(
                        `Server running on ${HOST}:${PORT}`
                    );
                }
            );

        } catch (error) {

            console.error(
                "Server başlatma xətası",
                {
                    message:
                        error?.message ||
                        "Unknown error"
                }
            );


            /*
             * DB bağlantısı uğursuz olarsa
             * tətbiqin yarımçıq vəziyyətdə
             * işləməsinin qarşısını alırıq.
             */

            process.exit(1);
        }
    };


startServer();