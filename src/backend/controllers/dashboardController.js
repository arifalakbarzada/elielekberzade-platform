import mongoose from "mongoose";
import User from "../models/User.js";
import Exam from "../models/Exam.js";
import ExamResult from "../models/ExamResult.js";
import UserActivity from "../models/UserActivity.js";
import PDF from "../models/Pdf.js";
import Video from "../models/Video.js";
import getR2SignedUrl from "../utils/getR2SignedUrl.js";
import {
    dashboardCalendar,
    resultSummary,
    resultComparison
} from "../utils/dashboardMetrics.js";

const resultGroup = {
    $group: {
        _id: null,

        attempts: {
            $sum: 1
        },

        totalQuestions: {
            $sum: {
                $ifNull: [
                    "$totalQuestions",
                    0
                ]
            }
        },

        correctCount: {
            $sum: {
                $ifNull: [
                    "$correctCount",
                    0
                ]
            }
        },

        wrongCount: {
            $sum: {
                $ifNull: [
                    "$wrongCount",
                    0
                ]
            }
        },

        unansweredCount: {
            $sum: {
                $ifNull: [
                    "$unansweredCount",
                    0
                ]
            }
        }
    }
};

const withThumbnail = async (row) => {
    const { thumbnailKey, ...item } = row;
    let thumbnailUrl = null;
    if (thumbnailKey) {
        try {
            thumbnailUrl = await getR2SignedUrl(thumbnailKey);
        } catch (error) {
            // Şəkil imzalama xətası statistikanın yüklənməsini dayandırmır.
            console.error("Dashboard thumbnail error:", error);
        }
    }
    return { ...item, thumbnailUrl };
};

export const getStudentDashboard = async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    try {
        const userId = req.user?.userId || req.user?._id || req.user?.id;
        if (!mongoose.isObjectIdOrHexString(userId)) {
            return res.status(401).json({ message: "İstifadəçi sessiyası düzgün deyil." });
        }

        const user = await User.findById(userId)
            .select("_id name role status verificationStatus isDeleted")
            .lean();

        if (!user || user.isDeleted === true) {
            return res.status(401).json({ message: "İstifadəçi tapılmadı." });
        }
        if (user.role !== "student" || user.status !== "active") {
            return res.status(403).json({ message: "Bu bölmə yalnız aktiv tələbələr üçündür." });
        }

        const now = new Date();
        const calendar = dashboardCalendar(now);
        const verified = user.verificationStatus === "verified";
        const visibility = verified ? { $in: ["public", "private"] } : "public";
        const examFilter = { status: "published", visibility };

        // Statistikaya son tarixi keçmiş yayımlanmış sınaqlar da daxildir.
        // Son sınaqlarda isə yalnız başlana bilən, pin edilməmiş sınaqlar göstərilir.
        const recentExamFilter = {
            ...examFilter,
            pinSlot: { $nin: [1, 2] },
            $or: [{ deadline: null }, { deadline: { $gt: now } }]
        };

        const [examRows, resultRows, activityRows, latestExams, latestPdfs, latestVideos] =
            await Promise.all([
                Exam.aggregate([
                    { $match: examFilter },
                    {
                        $group: {
                            _id: { $ifNull: ["$examType", "general"] },
                            count: { $sum: 1 },
                            addedThisWeek: {
                                $sum: {
                                    $cond: [
                                        {
                                            $and: [
                                                { $gte: ["$createdAt", calendar.weekStart] },
                                                { $lte: ["$createdAt", now] }
                                            ]
                                        }, 1, 0
                                    ]
                                }
                            }
                        }
                    }
                ]),
                ExamResult.aggregate([
                    {
                        $match: {
                            studentId:
                                user._id,

                            submittedAt: {
                                $lte: now
                            }
                        }
                    },

                    {
                        $facet: {

                            /*
                                ÜMUMİ
                
                                Hər sınağın yalnız
                                ən son işlənmiş nəticəsi.
                            */
                            all: [
                                {
                                    $sort: {
                                        submittedAt: -1,
                                        _id: -1
                                    }
                                },

                                {
                                    $group: {
                                        _id: "$examId",

                                        latest: {
                                            $first: "$$ROOT"
                                        }
                                    }
                                },

                                {
                                    $replaceRoot: {
                                        newRoot:
                                            "$latest"
                                    }
                                },

                                resultGroup
                            ],


                            /*
                                BU HƏFTƏ
                
                                Eyni sınaq həftə ərzində
                                3 dəfə işlənibsə,
                                yalnız sonuncu nəticə.
                            */
                            thisWeek: [
                                {
                                    $match: {
                                        submittedAt: {
                                            $gte:
                                                calendar.weekStart,

                                            $lte:
                                                now
                                        }
                                    }
                                },

                                {
                                    $sort: {
                                        submittedAt: -1,
                                        _id: -1
                                    }
                                },

                                {
                                    $group: {
                                        _id: "$examId",

                                        latest: {
                                            $first: "$$ROOT"
                                        }
                                    }
                                },

                                {
                                    $replaceRoot: {
                                        newRoot:
                                            "$latest"
                                    }
                                },

                                resultGroup
                            ],


                            /*
                                ƏVVƏLKİ HƏFTƏ
                
                                Yenə hər sınağın həmin
                                həftədəki son nəticəsi.
                            */
                            previousWeek: [
                                {
                                    $match: {
                                        submittedAt: {
                                            $gte:
                                                calendar
                                                    .previousWeekStart,

                                            $lt:
                                                calendar
                                                    .weekStart
                                        }
                                    }
                                },

                                {
                                    $sort: {
                                        submittedAt: -1,
                                        _id: -1
                                    }
                                },

                                {
                                    $group: {
                                        _id: "$examId",

                                        latest: {
                                            $first: "$$ROOT"
                                        }
                                    }
                                },

                                {
                                    $replaceRoot: {
                                        newRoot:
                                            "$latest"
                                    }
                                },

                                resultGroup
                            ],


                            /*
                                NƏTİCƏLƏR QRAFİKİ
                
                                Hər sınaq yalnız bir dəfə:
                                ən son nəticəsi ilə.
                            */
                            recent: [
                                {
                                    $sort: {
                                        submittedAt: -1,
                                        _id: -1
                                    }
                                },

                                {
                                    $group: {
                                        _id: "$examId",

                                        latest: {
                                            $first: "$$ROOT"
                                        }
                                    }
                                },

                                {
                                    $replaceRoot: {
                                        newRoot:
                                            "$latest"
                                    }
                                },

                                {
                                    $sort: {
                                        submittedAt: -1,
                                        _id: -1
                                    }
                                },

                                {
                                    $limit: 10
                                },

                                {
                                    $project: {
                                        examId: 1,

                                        score: 1,

                                        totalQuestions: 1,

                                        correctCount: 1,

                                        wrongCount: 1,

                                        unansweredCount: 1,

                                        submittedAt: 1
                                    }
                                }
                            ]
                        }
                    }
                ]),
                UserActivity.aggregate([
                    { $match: { userId: user._id, startedAt: { $lte: now } } },
                    {
                        $facet: {
                            total: [{ $group: { _id: null, seconds: { $sum: "$duration" } } }],
                            daily: [
                                { $match: { startedAt: { $gte: calendar.dailyStart } } },
                                {
                                    $group: {
                                        _id: {
                                            $dateToString: {
                                                date: "$startedAt", format: "%Y-%m-%d", timezone: "Asia/Baku"
                                            }
                                        },
                                        seconds: { $sum: "$duration" }
                                    }
                                }
                            ],
                            latest: [
                                { $sort: { lastActiveAt: -1, _id: -1 } },
                                { $limit: 1 },
                                { $project: { lastActiveAt: 1, endedAt: 1 } }
                            ]
                        }
                    }
                ]),
                Exam.find(recentExamFilter)
                    .select("title subjects examType createdAt deadline thumbnailKey")
                    .sort({ createdAt: -1, _id: -1 }).limit(3).lean(),
                // Mövcud PDF controller-də verified tələbə bütün PDF-ləri görür.
                PDF.find(verified ? {} : { access: "public" })
                    .select("title subject category createdAt thumbnailKey")
                    .sort({ createdAt: -1, _id: -1 }).limit(3).lean(),
                Video.find({ isDeleted: false, access: visibility })
                    .select("title subject category createdAt thumbnailKey")
                    .sort({ createdAt: -1, _id: -1 }).limit(3).lean()
            ]);

        const counts = {
            total: 0, addedThisWeek: 0,
            general: { count: 0, addedThisWeek: 0 },
            topic: { count: 0, addedThisWeek: 0 },
            other: { count: 0, addedThisWeek: 0 }
        };
        for (const row of examRows) {
            const key = ["general", "topic"].includes(row._id) ? row._id : "other";
            counts[key].count += row.count;
            counts[key].addedThisWeek += row.addedThisWeek;
            counts.total += row.count;
            counts.addedThisWeek += row.addedThisWeek;
        }

        const results = resultRows[0] || {};
        const all = resultSummary(results.all?.[0]);
        const thisWeek = resultSummary(results.thisWeek?.[0]);
        const previousWeek = resultSummary(results.previousWeek?.[0]);
        const recentResults = results.recent || [];
        const resultExams = await Exam.find({
            _id: { $in: recentResults.map((item) => item.examId) }
        }).select("title").lean();
        const names = new Map(resultExams.map((item) => [String(item._id), item.title]));

        const activity = activityRows[0] || {};
        const dailyMap = new Map((activity.daily || []).map((item) => [item._id, item.seconds]));
        const latest = activity.latest?.[0];
        const elapsed = latest?.lastActiveAt
            ? now.getTime() - new Date(latest.lastActiveAt).getTime()
            : Infinity;

        const [exams, pdfs, videos] = await Promise.all([
            Promise.all(latestExams.map(withThumbnail)),
            Promise.all(latestPdfs.map(withThumbnail)),
            Promise.all(latestVideos.map(withThumbnail))
        ]);

        return res.status(200).json({
            success: true,
            dashboard: {
                generatedAt: now,
                user: { name: user.name, verificationStatus: user.verificationStatus },
                calendar: {
                    timezone: "Asia/Baku",
                    weekStart: calendar.weekStart,
                    previousWeekStart: calendar.previousWeekStart
                },
                exams: counts,
                performance: {
                    all, thisWeek, previousWeek,
                    differencePoints: resultComparison(thisWeek, previousWeek),
                    trend: [...recentResults].reverse().map((item) => ({
                        resultId: item._id,

                        examId: item.examId,

                        title:
                            names.get(
                                String(item.examId)
                            ) || "Silinmiş sınaq",

                        score: item.score,

                        correctCount:
                            item.correctCount,

                        totalQuestions:
                            item.totalQuestions,

                        submittedAt:
                            item.submittedAt
                    }))
                },
                activity: {
                    attribution: "session-start-date",
                    totalSeconds: activity.total?.[0]?.seconds || 0,
                    lastActiveAt: latest?.lastActiveAt || null,
                    isOnline: latest?.endedAt === null && elapsed >= 0 && elapsed <= 90000,
                    days: calendar.days.map((date) => ({
                        date, seconds: dailyMap.get(date) || 0
                    }))
                },
                latest: { exams, pdfs, videos }
            }
        });
    } catch (error) {
        console.error("Student dashboard error:", error);
        return res.status(500).json({
            success: false,
            message: "Dashboard məlumatlarını yükləmək mümkün olmadı."
        });
    }
};
