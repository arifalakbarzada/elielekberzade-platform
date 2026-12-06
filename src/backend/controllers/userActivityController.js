import crypto from "crypto";

import mongoose from "mongoose";



import UserActivity
    from "../models/UserActivity.js";
import User from "../models/User.js";



const MAX_HEARTBEAT_GAP = 60;

const HEARTBEAT_INTERVAL_SECONDS = 30;

const MAX_HEARTBEAT_GAP_SECONDS = 60;

// Son heartbeat-dən bu müddət keçməyibsə istifadəçi "online" sayılır.
const HEARTBEAT_TIMEOUT = 90 * 1000;


/*
    POST /api/activity/heartbeat
*/
export const heartbeat = async (
    req,
    res
) => {
    try {
        const userId =
            req.user?.id ||
            req.user?._id ||
            req.user?.userId;


        if (!userId) {
            return res
                .status(401)
                .json({
                    success: false,
                    message:
                        "İstifadəçi müəyyən edilmədi"
                });
        }


        const now =
            new Date();


        let activity =
            await UserActivity
                .findOne({
                    userId,
                    endedAt: null
                })
                .sort({
                    lastActiveAt: -1
                });


        /*
            Heç bir açıq session yoxdur.
            Yeni session yarat.
        */
        if (!activity) {
            const newActivity =
                await UserActivity.create({
                    userId,

                    sessionId:
                        crypto.randomUUID(),

                    startedAt:
                        now,

                    lastActiveAt:
                        now,

                    endedAt:
                        null,

                    duration:
                        0
                });


            return res
                .status(201)
                .json({
                    success: true,
                    newSession: true,
                    activity:
                        newActivity
                });
        }


        const lastActive =
            new Date(
                activity.lastActiveAt
            );


        const gapSeconds =
            Math.floor(
                (
                    now.getTime() -
                    lastActive.getTime()
                ) / 1000
            );


        /*
            Əgər user uzun müddət yoxdursa,
            köhnə session bağlanmalıdır.

            Məsələn:

            Son heartbeat 15:00
            User saytı bağlayıb
            17:00-da yenidən açıb

            2 saat duration-a əlavə EDİLMİR.
        */
        if (
            gapSeconds >
            MAX_HEARTBEAT_GAP_SECONDS
        ) {
            activity.endedAt =
                activity.lastActiveAt;


            await activity.save();


            const newActivity =
                await UserActivity.create({
                    userId,

                    sessionId:
                        crypto.randomUUID(),

                    startedAt:
                        now,

                    lastActiveAt:
                        now,

                    endedAt:
                        null,

                    duration:
                        0
                });


            return res
                .status(201)
                .json({
                    success: true,
                    newSession: true,
                    activity:
                        newActivity
                });
        }


        /*
            Normal heartbeat.

            Sadəcə əvvəlki heartbeat-dən
            keçən real müddət əlavə olunur.
        */
        if (
            gapSeconds > 0 &&
            gapSeconds <=
            MAX_HEARTBEAT_GAP_SECONDS
        ) {
            activity.duration +=
                gapSeconds;
        }


        activity.lastActiveAt =
            now;


        await activity.save();


        return res
            .status(200)
            .json({
                success: true,
                newSession: false,
                gapSeconds,
                activity
            });

    } catch (error) {
        console.error(
            "Heartbeat error:",
            error
        );


        return res
            .status(500)
            .json({
                success: false,
                message:
                    "Activity yenilənərkən xəta baş verdi",
                error:
                    error.message
            });
    }
};


/*
    POST /api/activity/end-session
*/
export const endActivitySession = async (
    req,
    res
) => {
    try {
        const userId =
            req.user?.id ||
            req.user?._id ||
            req.user?.userId;


        if (!userId) {
            return res
                .status(401)
                .json({
                    success: false,
                    message:
                        "İstifadəçi müəyyən edilmədi"
                });
        }


        const now =
            new Date();


        const activity =
            await UserActivity
                .findOne({
                    userId,
                    endedAt: null
                })
                .sort({
                    lastActiveAt: -1
                });


        if (!activity) {
            return res
                .status(200)
                .json({
                    success: true,
                    message:
                        "Aktiv session yoxdur"
                });
        }


        const gapSeconds =
            Math.floor(
                (
                    now.getTime() -
                    new Date(
                        activity.lastActiveAt
                    ).getTime()
                ) / 1000
            );


        /*
            Logout son heartbeat-dən
            maksimum 60 saniyə sonra baş veribsə,
            həmin müddəti əlavə et.
        */
        if (
            gapSeconds > 0 &&
            gapSeconds <=
            MAX_HEARTBEAT_GAP_SECONDS
        ) {
            activity.duration +=
                gapSeconds;
        }


        activity.lastActiveAt =
            now;

        activity.endedAt =
            now;


        await activity.save();


        return res
            .status(200)
            .json({
                success: true,
                message:
                    "Activity session bağlandı"
            });

    } catch (error) {
        console.error(
            "End activity session error:",
            error
        );


        return res
            .status(500)
            .json({
                success: false,
                message:
                    "Session bağlanarkən xəta baş verdi",
                error:
                    error.message
            });
    }
};


/*
    GET /api/activity/stats
*/
export const getUserActivityStats = async (
    req,
    res
) => {
    try {
        const now =
            new Date();


        const startOfToday =
            new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate()
            );


        const startOfWeek =
            new Date(
                startOfToday
            );

        startOfWeek.setDate(
            startOfWeek.getDate() -
            6
        );


        const startOfMonth =
            new Date(
                now.getFullYear(),
                now.getMonth(),
                1
            );


        const stats =
            await UserActivity.aggregate([
                {
                    $group: {
                        _id: "$userId",

                        totalSeconds: {
                            $sum: "$duration"
                        },

                        lastActiveAt: {
                            $max:
                                "$lastActiveAt"
                        }
                    }
                },

                {
                    $lookup: {
                        from: "users",
                        localField: "_id",
                        foreignField: "_id",
                        as: "user"
                    }
                },

                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays:
                            false
                    }
                },

                {
                    $project: {
                        _id: 0,

                        userId: "$_id",

                        name: "$user.name",

                        surname:
                            "$user.surname",

                        email:
                            "$user.email",

                        role:
                            "$user.role",

                        totalSeconds: 1,

                        lastActiveAt: 1
                    }
                },

                {
                    $sort: {
                        lastActiveAt: -1
                    }
                }
            ]);


        const usersWithDetails =
            await Promise.all(
                stats.map(
                    async (user) => {

                        const todayData =
                            await UserActivity.aggregate([
                                {
                                    $match: {
                                        userId:
                                            user.userId,

                                        startedAt: {
                                            $gte:
                                                startOfToday
                                        }
                                    }
                                },

                                {
                                    $group: {
                                        _id: null,

                                        total: {
                                            $sum:
                                                "$duration"
                                        }
                                    }
                                }
                            ]);


                        const weekData =
                            await UserActivity.aggregate([
                                {
                                    $match: {
                                        userId:
                                            user.userId,

                                        startedAt: {
                                            $gte:
                                                startOfWeek
                                        }
                                    }
                                },

                                {
                                    $group: {
                                        _id: null,

                                        total: {
                                            $sum:
                                                "$duration"
                                        }
                                    }
                                }
                            ]);


                        const monthData =
                            await UserActivity.aggregate([
                                {
                                    $match: {
                                        userId:
                                            user.userId,

                                        startedAt: {
                                            $gte:
                                                startOfMonth
                                        }
                                    }
                                },

                                {
                                    $group: {
                                        _id: null,

                                        total: {
                                            $sum:
                                                "$duration"
                                        }
                                    }
                                }
                            ]);


                        const lastActive =
                            new Date(
                                user.lastActiveAt
                            );


                        const isOnline =
                            now.getTime() -
                            lastActive.getTime() <=
                            HEARTBEAT_TIMEOUT;


                        return {
                            ...user,

                            todaySeconds:
                                todayData[0]
                                    ?.total || 0,

                            weekSeconds:
                                weekData[0]
                                    ?.total || 0,

                            monthSeconds:
                                monthData[0]
                                    ?.total || 0,

                            isOnline
                        };
                    }
                )
            );


        return res
            .status(200)
            .json({
                success: true,
                count:
                    usersWithDetails.length,
                users:
                    usersWithDetails
            });

    } catch (error) {
        console.error(
            "Get activity stats error:",
            error
        );


        return res
            .status(500)
            .json({
                success: false,
                message:
                    "Activity statistikası alınarkən xəta baş verdi",
                error:
                    error.message
            });
    }
};

export const getMyActivityStats = async (
    req,
    res
) => {
    try {
        const userId =
            req.user?.id ||
            req.user?._id ||
            req.user?.userId;


        if (!userId) {
            return res
                .status(401)
                .json({
                    success: false,
                    message:
                        "İstifadəçi müəyyən edilmədi"
                });
        }


        const now =
            new Date();


        const startOfToday =
            new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate()
            );


        const startOfWeek =
            new Date(
                startOfToday
            );

        startOfWeek.setDate(
            startOfWeek.getDate() - 6
        );


        const startOfMonth =
            new Date(
                now.getFullYear(),
                now.getMonth(),
                1
            );


        const getTotalDuration =
            async (
                startDate = null
            ) => {

                const match = {
                    userId:
                        new mongoose.Types.ObjectId(
                            userId
                        )
                };


                if (startDate) {
                    match.startedAt = {
                        $gte:
                            startDate
                    };
                }


                const result =
                    await UserActivity.aggregate([
                        {
                            $match:
                                match
                        },

                        {
                            $group: {
                                _id:
                                    null,

                                total: {
                                    $sum:
                                        "$duration"
                                }
                            }
                        }
                    ]);


                return (
                    result[0]?.total ||
                    0
                );
            };


        const [
            todaySeconds,
            weekSeconds,
            monthSeconds,
            totalSeconds
        ] =
            await Promise.all([
                getTotalDuration(
                    startOfToday
                ),

                getTotalDuration(
                    startOfWeek
                ),

                getTotalDuration(
                    startOfMonth
                ),

                getTotalDuration()
            ]);


        const lastActivity =
            await UserActivity
                .findOne({
                    userId
                })
                .sort({
                    lastActiveAt: -1
                });


        const lastActiveAt =
            lastActivity
                ?.lastActiveAt ||
            null;


        const isOnline =
            lastActiveAt
                ? now.getTime() -
                new Date(
                    lastActiveAt
                ).getTime() <=
                HEARTBEAT_TIMEOUT
                : false;


        return res
            .status(200)
            .json({
                success: true,

                activity: {
                    todaySeconds,
                    weekSeconds,
                    monthSeconds,
                    totalSeconds,
                    lastActiveAt,
                    isOnline
                }
            });

    } catch (error) {
        console.error(
            "Get my activity stats error:",
            error
        );


        return res
            .status(500)
            .json({
                success: false,

                message:
                    "Aktivlik məlumatları alınarkən xəta baş verdi",

                error:
                    error.message
            });
    }
};


const ONLINE_TIMEOUT_MS =
    90 * 1000;


const getPeriodStart = (
    period
) => {
    if (
        period === "all"
    ) {
        return null;
    }


    const now =
        new Date();


    const AZ_OFFSET =
        4 * 60 * 60 * 1000;


    const local =
        new Date(
            now.getTime() +
            AZ_OFFSET
        );


    let localStart;


    if (
        period === "day"
    ) {
        localStart =
            Date.UTC(
                local.getUTCFullYear(),
                local.getUTCMonth(),
                local.getUTCDate(),
                0,
                0,
                0,
                0
            );
    } else if (
        period === "week"
    ) {
        const currentDay =
            local.getUTCDay();

        const diffToMonday =
            currentDay === 0
                ? 6
                : currentDay - 1;


        localStart =
            Date.UTC(
                local.getUTCFullYear(),
                local.getUTCMonth(),
                local.getUTCDate() -
                diffToMonday,
                0,
                0,
                0,
                0
            );
    } else if (
        period === "month"
    ) {
        localStart =
            Date.UTC(
                local.getUTCFullYear(),
                local.getUTCMonth(),
                1,
                0,
                0,
                0,
                0
            );
    } else {
        return null;
    }


    return new Date(
        localStart -
        AZ_OFFSET
    );
};


export const getActivityLeaderboard = async (req, res) => {
    res.set("Cache-Control", "private, no-store");

    try {
        const currentUserId =
            req.user?.userId ||
            req.user?._id ||
            req.user?.id;

        if (!currentUserId) {
            return res.status(401).json({
                success: false,
                message: "İstifadəçi müəyyən edilmədi."
            });
        }

        const viewer = await User.findById(currentUserId)
            .select("_id role status isDeleted")
            .lean();

        if (!viewer || viewer.isDeleted === true) {
            return res.status(401).json({
                success: false,
                message: "İstifadəçi tapılmadı."
            });
        }

        if (viewer.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Hesabınız aktiv deyil."
            });
        }

        if (!["admin", "student"].includes(viewer.role)) {
            return res.status(403).json({
                success: false,
                message: "Bu məlumatlara giriş icazəniz yoxdur."
            });
        }

        const allowedPeriods = [
            "day",
            "week",
            "month",
            "all"
        ];

        const period = allowedPeriods.includes(req.query.period)
            ? req.query.period
            : "all";

        const requestedLimit = Number(req.query.limit);

        const limit =
            Number.isInteger(requestedLimit) &&
            requestedLimit >= 0
                ? requestedLimit
                : 10;

        const periodStart = getPeriodStart(period);
        const now = new Date();

        const durationExpression = periodStart
            ? {
                $cond: [
                    { $gte: ["$startedAt", periodStart] },
                    "$duration",
                    0
                ]
            }
            : "$duration";

        const leaderboard = await UserActivity.aggregate([
            {
                $sort: {
                    lastActiveAt: -1,
                    _id: -1
                }
            },

            {
                $group: {
                    _id: "$userId",

                    totalSeconds: {
                        $sum: durationExpression
                    },

                    lastActiveAt: {
                        $max: "$lastActiveAt"
                    },

                    latestEndedAt: {
                        $first: "$endedAt"
                    }
                }
            },

            // Gün, həftə və ay üzrə aktivliyi olmayanları çıxar.
            // Ümumi reytinqə bu filtr tətbiq olunmur.
            ...(period !== "all"
                ? [
                    {
                        $match: {
                            totalSeconds: { $gt: 0 }
                        }
                    }
                ]
                : []),

            {
                $lookup: {
                    from: User.collection.name,
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },

            {
                $unwind: "$user"
            },

            // Yalnız aktiv və silinməmiş tələbələr.
            {
                $match: {
                    "user.role": "student",
                    "user.status": "active",

                    "user.isDeleted": {
                        $ne: true
                    }
                }
            },

            {
                $project: {
                    _id: 0,
                    userId: "$_id",
                    name: "$user.name",
                    surname: "$user.surname",
                    profileImage: "$user.profileImage",
                    totalSeconds: 1,
                    lastActiveAt: 1,
                    latestEndedAt: 1
                }
            },

            {
                $sort: {
                    totalSeconds: -1,
                    lastActiveAt: -1,
                    userId: 1
                }
            }
        ]);

        // Sıralama filtrdən sonra hesablanır.
        const rankedUsers = leaderboard.map((user, index) => {
            const lastActive = user.lastActiveAt
                ? new Date(user.lastActiveAt)
                : null;

            const elapsed = lastActive
                ? now.getTime() - lastActive.getTime()
                : Infinity;

            const isOnline = Boolean(
                lastActive &&
                user.latestEndedAt === null &&
                elapsed >= 0 &&
                elapsed <= ONLINE_TIMEOUT_MS
            );

            return {
                userId: user.userId,
                name: user.name,
                surname: user.surname,
                profileImage: user.profileImage || null,
                totalSeconds: user.totalSeconds || 0,
                lastActiveAt: user.lastActiveAt,
                isOnline,
                rank: index + 1
            };
        });

        const currentUser = rankedUsers.find(
            (item) =>
                String(item.userId) === String(currentUserId)
        ) || null;

        const visibleUsers = limit === 0
            ? rankedUsers
            : rankedUsers.slice(0, limit);

        return res.status(200).json({
            success: true,
            period,
            totalUsers: rankedUsers.length,
            currentUser,
            users: visibleUsers
        });
    } catch (error) {
        console.error("Leaderboard error:", error);

        if (error.name === "CastError") {
            return res.status(401).json({
                success: false,
                message: "İstifadəçi sessiyası düzgün deyil."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Reytinq məlumatları alınarkən xəta baş verdi."
        });
    }
};