import crypto from "crypto";

import {
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand
} from "@aws-sdk/client-s3";

import {
    getSignedUrl
} from "@aws-sdk/s3-request-presigner";

import r2 from "../config/r2.js";

import PDF from "../models/Pdf.js";
import User from "../models/User.js";


// =====================================================
// GET ALL PDFs
// ADMIN
// =====================================================

export const getPDFs = async (req, res) => {
    try {
        const pdfs = await PDF.find()
            .populate(
                "uploadedBy",
                "name surname email role"
            )
            .sort({
                order: 1,
                createdAt: -1
            })
            .lean();

        const pdfsWithThumbnails =
            await Promise.all(
                pdfs.map(
                    async (pdf) => {
                        let thumbnailUrl = "";

                        if (
                            pdf.thumbnailKey
                        ) {
                            thumbnailUrl =
                                await getSignedUrl(
                                    r2,
                                    new GetObjectCommand({
                                        Bucket:
                                            process.env.R2_BUCKET_NAME,
                                        Key:
                                            pdf.thumbnailKey
                                    }),
                                    {
                                        expiresIn:
                                            60 * 60
                                    }
                                );
                        }

                        return {
                            ...pdf,
                            thumbnailUrl
                        };
                    }
                )
            );

        return res.status(200).json({
            count:
                pdfsWithThumbnails.length,
            pdfs:
                pdfsWithThumbnails
        });

    } catch (error) {
        console.error(
            "Get PDFs error:",
            error
        );

        return res.status(500).json({
            message:
                "Server xətası."
        });
    }
};


// =====================================================
// REORDER PDFs
// ADMIN
// =====================================================

export const reorderPdfs = async (req, res) => {
    try {
        const { items } = req.body;

        if (
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message:
                    "PDF sıralaması göndərilməyib."
            });
        }

        const invalidItem = items.some(
            (item) =>
                !item?.id ||
                !Number.isInteger(
                    item?.order
                ) ||
                item.order < 1
        );

        if (invalidItem) {
            return res.status(400).json({
                message:
                    "PDF ID və order dəyərləri düzgün göndərilməlidir."
            });
        }

        const orderValues = items.map(
            (item) => item.order
        );

        if (
            new Set(orderValues).size !==
            orderValues.length
        ) {
            return res.status(400).json({
                message:
                    "PDF sıralarında təkrar order ola bilməz."
            });
        }

        const pdfIds = items.map(
            (item) => item.id
        );

        const existingCount =
            await PDF.countDocuments({
                _id: {
                    $in: pdfIds
                }
            });

        if (
            existingCount !==
            pdfIds.length
        ) {
            return res.status(400).json({
                message:
                    "Göndərilən PDF-lərdən biri tapılmadı."
            });
        }

        const operations = items.map(
            (item) => ({
                updateOne: {
                    filter: {
                        _id: item.id
                    },
                    update: {
                        $set: {
                            order:
                                item.order
                        }
                    }
                }
            })
        );

        await PDF.bulkWrite(
            operations
        );

        const pdfs = await PDF.find()
            .populate(
                "uploadedBy",
                "name surname email role"
            )
            .sort({
                order: 1,
                createdAt: -1
            });

        return res.status(200).json({
            message:
                "PDF sıralaması uğurla yeniləndi.",
            count:
                pdfs.length,
            pdfs
        });

    } catch (error) {
        console.error(
            "Reorder PDFs error:",
            error
        );

        return res.status(500).json({
            message:
                "PDF sıralaması yenilənərkən server xətası."
        });
    }
};


// =====================================================
// GET STUDENT PDFs
//
// VERIFIED STUDENT
// → PUBLIC + PRIVATE
//
// PENDING / REJECTED
// → ONLY PUBLIC
// =====================================================

export const getStudentPDFs = async (
    req,
    res
) => {
    try {
        const user =
            await User.findById(
                req.user.userId
            ).select(
                "role status verificationStatus"
            );

        if (!user) {
            return res.status(404).json({
                message:
                    "İstifadəçi tapılmadı."
            });
        }

        if (
            user.role !==
            "student"
        ) {
            return res.status(403).json({
                message:
                    "Bu endpoint yalnız studentlər üçündür."
            });
        }

        if (
            user.status !==
            "active"
        ) {
            return res.status(403).json({
                message:
                    "Hesabınız aktiv deyil."
            });
        }

        let pdfs;

        if (
            user.verificationStatus ===
            "verified"
        ) {
            pdfs = await PDF.find()
                .populate(
                    "uploadedBy",
                    "name surname email role"
                )
                .sort({
                    order: 1,
                    createdAt: -1
                })
                .lean();
        } else {
            pdfs = await PDF.find({
                access: "public"
            })
                .populate(
                    "uploadedBy",
                    "name surname email role"
                )
                .sort({
                    order: 1,
                    createdAt: -1
                })
                .lean();
        }

        const pdfsWithThumbnails =
            await Promise.all(
                pdfs.map(
                    async (pdf) => {
                        let thumbnailUrl = "";

                        if (
                            pdf.thumbnailKey
                        ) {
                            thumbnailUrl =
                                await getSignedUrl(
                                    r2,
                                    new GetObjectCommand({
                                        Bucket:
                                            process.env.R2_BUCKET_NAME,
                                        Key:
                                            pdf.thumbnailKey
                                    }),
                                    {
                                        expiresIn:
                                            60 * 60
                                    }
                                );
                        }

                        return {
                            ...pdf,
                            thumbnailUrl
                        };
                    }
                )
            );

        return res.status(200).json({
            success: true,

            access:
                user.verificationStatus ===
                    "verified"
                    ? "verified"
                    : user.verificationStatus,

            pdfs:
                pdfsWithThumbnails
        });

    } catch (error) {
        console.error(
            "Get student PDFs error:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Student materialları gətirilə bilmədi."
        });
    }
};


// =====================================================
// UPLOAD PDF
// ADMIN
// =====================================================

export const uploadPdf = async (
    req,
    res
) => {
    try {
        const {
            title,
            description,
            category,
            subject,
            access
        } = req.body;

        const pdfFile =
            req.files?.file?.[0];

        const thumbnail =
            req.files?.thumbnail?.[0];

        if (
            !title ||
            !category ||
            !subject
        ) {
            return res.status(400).json({
                message:
                    "Başlıq, kateqoriya və fənn göndərilməlidir."
            });
        }

        if (
            !access ||
            !["public", "private"].includes(
                access
            )
        ) {
            return res.status(400).json({
                message:
                    "Access dəyəri public və ya private olmalıdır."
            });
        }

        if (!pdfFile) {
            return res.status(400).json({
                message:
                    "PDF faylı göndərilməlidir."
            });
        }

        if (!thumbnail) {
            return res.status(400).json({
                message:
                    "PDF thumbnail-i göndərilməlidir."
            });
        }

        if (
            thumbnail.size >
            5 * 1024 * 1024
        ) {
            return res.status(400).json({
                message:
                    "Thumbnail ölçüsü maksimum 5 MB ola bilər."
            });
        }

        const fileKey =
            `pdfs/${req.user.userId}/${Date.now()}-${pdfFile.originalname}`;

        await r2.send(
            new PutObjectCommand({
                Bucket:
                    process.env.R2_BUCKET_NAME,

                Key:
                    fileKey,

                Body:
                    pdfFile.buffer,

                ContentType:
                    "application/pdf"
            })
        );

        const thumbnailExtension =
            thumbnail.originalname
                .split(".")
                .pop()
                .toLowerCase();

        const thumbnailKey =
            `pdfs/thumbnails/${crypto.randomUUID()}.${thumbnailExtension}`;

        try {
            await r2.send(
                new PutObjectCommand({
                    Bucket:
                        process.env.R2_BUCKET_NAME,

                    Key:
                        thumbnailKey,

                    Body:
                        thumbnail.buffer,

                    ContentType:
                        thumbnail.mimetype
                })
            );
        } catch (thumbnailError) {
            await r2.send(
                new DeleteObjectCommand({
                    Bucket:
                        process.env.R2_BUCKET_NAME,

                    Key:
                        fileKey
                })
            );

            throw thumbnailError;
        }

        const lastPdf =
            await PDF.findOne()
                .sort({
                    order: -1
                })
                .select("order")
                .lean();

        const nextOrder =
            lastPdf?.order
                ? lastPdf.order + 1
                : 1;

        const pdf =
            await PDF.create({
                title:
                    title.trim(),

                description:
                    description?.trim() || "",

                category:
                    category.trim(),

                subject:
                    subject.trim(),

                fileName:
                    pdfFile.originalname,

                fileKey,

                fileSize:
                    pdfFile.size,

                thumbnailKey,

                access,

                order:
                    nextOrder,

                uploadedBy:
                    req.user.userId
            });

        return res.status(201).json({
            message:
                "PDF uğurla yükləndi.",

            pdf
        });

    } catch (error) {
        console.error(
            "PDF upload error:",
            error
        );

        return res.status(500).json({
            message:
                "PDF yüklənərkən server xətası."
        });
    }
};


// =====================================================
// GET PRIVATE PDF URL
//
// ADMIN
// +
// VERIFIED STUDENT
// =====================================================

export const getPrivatePDFUrl = async (
    req,
    res
) => {
    try {
        const { id } =
            req.params;

        const pdf =
            await PDF.findById(id);

        if (!pdf) {
            return res.status(404).json({
                message:
                    "Material tapılmadı."
            });
        }

        if (!pdf.fileKey) {
            return res.status(400).json({
                message:
                    "Bu materialda PDF faylı yoxdur."
            });
        }

        const user =
            await User.findById(
                req.user.userId
            ).select(
                "role status verificationStatus"
            );

        if (!user) {
            return res.status(404).json({
                message:
                    "İstifadəçi tapılmadı."
            });
        }

        if (
            user.status !==
            "active"
        ) {
            return res.status(403).json({
                message:
                    "Hesabınız aktiv deyil."
            });
        }

        const canAccessPrivate =
            user.role === "admin" ||
            (
                user.role === "student" &&
                user.verificationStatus ===
                "verified"
            );

        if (!canAccessPrivate) {
            return res.status(403).json({
                message:
                    "Private materiallara yalnız təsdiqlənmiş studentlər və admin giriş edə bilər."
            });
        }

        if (
            pdf.access !==
            "private"
        ) {
            return res.status(400).json({
                message:
                    "Bu material private deyil."
            });
        }

        const command =
            new GetObjectCommand({
                Bucket:
                    process.env.R2_BUCKET_NAME,

                Key:
                    pdf.fileKey
            });

        const url =
            await getSignedUrl(
                r2,
                command,
                {
                    expiresIn:
                        60 * 10
                }
            );

        return res.status(200).json({
            message:
                "Private PDF URL uğurla yaradıldı.",

            url,

            expiresIn:
                600
        });

    } catch (error) {
        console.error(
            "Private PDF URL error:",
            error
        );

        return res.status(500).json({
            message:
                "PDF URL yaradılarkən server xətası."
        });
    }
};


// =====================================================
// GET PUBLIC PDF URL
// =====================================================

export const getPublicPDFUrl = async (
    req,
    res
) => {
    try {
        const { id } =
            req.params;

        const pdf =
            await PDF.findById(id);

        if (!pdf) {
            return res.status(404).json({
                message:
                    "Material tapılmadı."
            });
        }

        if (
            pdf.access !==
            "public"
        ) {
            return res.status(403).json({
                message:
                    "Bu material public deyil."
            });
        }

        if (!pdf.fileKey) {
            return res.status(400).json({
                message:
                    "Bu materialda PDF faylı yoxdur."
            });
        }

        const command =
            new GetObjectCommand({
                Bucket:
                    process.env.R2_BUCKET_NAME,

                Key:
                    pdf.fileKey
            });

        const url =
            await getSignedUrl(
                r2,
                command,
                {
                    expiresIn:
                        60 * 10
                }
            );

        return res.status(200).json({
            message:
                "Public PDF URL uğurla yaradıldı.",

            url,

            expiresIn:
                600
        });

    } catch (error) {
        console.error(
            "Public PDF URL error:",
            error
        );

        return res.status(500).json({
            message:
                "Public PDF URL yaradılarkən server xətası."
        });
    }
};


// =====================================================
// UPDATE PDF
// ADMIN
// =====================================================

export const updatePdf = async (
    req,
    res
) => {
    try {
        const { id } =
            req.params;

        const pdf =
            await PDF.findById(id);

        if (!pdf) {
            return res.status(404).json({
                message:
                    "Material tapılmadı."
            });
        }

        if (
            req.user.role !==
            "admin"
        ) {
            return res.status(403).json({
                message:
                    "Bu əməliyyat üçün icazəniz yoxdur."
            });
        }

        const {
            title,
            description,
            category,
            subject,
            access
        } = req.body;

        const pdfFile =
            req.files?.file?.[0];

        const thumbnail =
            req.files?.thumbnail?.[0];

        if (
            title === undefined &&
            description === undefined &&
            category === undefined &&
            subject === undefined &&
            access === undefined &&
            !pdfFile &&
            !thumbnail
        ) {
            return res.status(400).json({
                message:
                    "Yenilənəcək məlumat göndərilməyib."
            });
        }

        if (
            title !== undefined
        ) {
            if (!title.trim()) {
                return res.status(400).json({
                    message:
                        "Başlıq boş ola bilməz."
                });
            }

            pdf.title =
                title.trim();
        }

        if (
            description !== undefined
        ) {
            pdf.description =
                description.trim();
        }

        if (
            category !== undefined
        ) {
            if (!category.trim()) {
                return res.status(400).json({
                    message:
                        "Kateqoriya boş ola bilməz."
                });
            }

            pdf.category =
                category.trim();
        }

        if (
            subject !== undefined
        ) {
            if (!subject.trim()) {
                return res.status(400).json({
                    message:
                        "Fənn boş ola bilməz."
                });
            }

            pdf.subject =
                subject.trim();
        }

        if (
            access !== undefined
        ) {
            if (
                ![
                    "public",
                    "private"
                ].includes(access)
            ) {
                return res.status(400).json({
                    message:
                        "Access dəyəri public və ya private olmalıdır."
                });
            }

            pdf.access =
                access;
        }

        if (
            thumbnail &&
            thumbnail.size >
            5 * 1024 * 1024
        ) {
            return res.status(400).json({
                message:
                    "Thumbnail ölçüsü maksimum 5 MB ola bilər."
            });
        }

        if (pdfFile) {
            const newFileKey =
                `pdfs/${req.user.userId}/${Date.now()}-${pdfFile.originalname}`;

            await r2.send(
                new PutObjectCommand({
                    Bucket:
                        process.env.R2_BUCKET_NAME,

                    Key:
                        newFileKey,

                    Body:
                        pdfFile.buffer,

                    ContentType:
                        "application/pdf"
                })
            );

            if (pdf.fileKey) {
                await r2.send(
                    new DeleteObjectCommand({
                        Bucket:
                            process.env.R2_BUCKET_NAME,

                        Key:
                            pdf.fileKey
                    })
                );
            }

            pdf.fileName =
                pdfFile.originalname;

            pdf.fileKey =
                newFileKey;

            pdf.fileSize =
                pdfFile.size;
        }

        if (thumbnail) {
            const thumbnailExtension =
                thumbnail.originalname
                    .split(".")
                    .pop()
                    .toLowerCase();

            const newThumbnailKey =
                `pdfs/thumbnails/${crypto.randomUUID()}.${thumbnailExtension}`;

            await r2.send(
                new PutObjectCommand({
                    Bucket:
                        process.env.R2_BUCKET_NAME,

                    Key:
                        newThumbnailKey,

                    Body:
                        thumbnail.buffer,

                    ContentType:
                        thumbnail.mimetype
                })
            );

            if (pdf.thumbnailKey) {
                await r2.send(
                    new DeleteObjectCommand({
                        Bucket:
                            process.env.R2_BUCKET_NAME,

                        Key:
                            pdf.thumbnailKey
                    })
                );
            }

            pdf.thumbnailKey =
                newThumbnailKey;
        }

        if (!pdf.fileKey) {
            return res.status(400).json({
                message:
                    "Materialda PDF faylı olmalıdır."
            });
        }

        if (!pdf.thumbnailKey) {
            return res.status(400).json({
                message:
                    "Materialda PDF thumbnail-i olmalıdır."
            });
        }

        await pdf.save();

        return res.status(200).json({
            message:
                "Material uğurla yeniləndi.",

            pdf
        });

    } catch (error) {
        console.error(
            "PDF update error:",
            error
        );

        return res.status(500).json({
            message:
                "Material yenilənərkən server xətası."
        });
    }
};


// =====================================================
// DELETE PDF
// ADMIN
// =====================================================

export const deletePdf = async (
    req,
    res
) => {
    try {
        const { id } =
            req.params;

        const pdf =
            await PDF.findById(id);

        if (!pdf) {
            return res.status(404).json({
                message:
                    "Material tapılmadı."
            });
        }

        if (
            req.user.role !==
            "admin"
        ) {
            return res.status(403).json({
                message:
                    "Bu əməliyyat üçün icazəniz yoxdur."
            });
        }

        if (pdf.fileKey) {
            await r2.send(
                new DeleteObjectCommand({
                    Bucket:
                        process.env.R2_BUCKET_NAME,

                    Key:
                        pdf.fileKey
                })
            );
        }

        if (pdf.thumbnailKey) {
            await r2.send(
                new DeleteObjectCommand({
                    Bucket:
                        process.env.R2_BUCKET_NAME,

                    Key:
                        pdf.thumbnailKey
                })
            );
        }

        await PDF.findByIdAndDelete(
            id
        );

        return res.status(200).json({
            message:
                "Material uğurla silindi."
        });

    } catch (error) {
        console.error(
            "PDF delete error:",
            error
        );

        return res.status(500).json({
            message:
                "Material silinərkən server xətası."
        });
    }
};


// =====================================================
// GET PUBLIC PDFs
// GUEST
// =====================================================

export const getPublicPDFs = async (req, res) => {
    try {
        const queryStart = Date.now();

        const pdfs = await PDF.find({
            access: "public"
        })
            .populate(
                "uploadedBy",
                "name surname email role"
            )
            .sort({
                order: 1,
                createdAt: -1
            })
            .lean();

        const queryTime = Date.now() - queryStart;

        const signedUrlStart = Date.now();

        const pdfsWithThumbnails = await Promise.all(
            pdfs.map(async (pdf) => {
                let thumbnailUrl = "";

                if (pdf.thumbnailKey) {
                    thumbnailUrl = await getSignedUrl(
                        r2,
                        new GetObjectCommand({
                            Bucket:
                                process.env.R2_BUCKET_NAME,
                            Key:
                                pdf.thumbnailKey
                        }),
                        {
                            expiresIn: 60 * 60
                        }
                    );
                }

                return {
                    ...pdf,
                    thumbnailUrl
                };
            })
        );

        const signedUrlTime =
            Date.now() - signedUrlStart;

        const totalTime =
            Date.now() - queryStart;

        console.log(
            `PDF PUBLIC | MongoDB: ${queryTime}ms | R2 Signed URLs: ${signedUrlTime}ms | Total: ${totalTime}ms | PDFs: ${pdfs.length}`
        );

        return res.status(200).json({
            success: true,
            pdfs: pdfsWithThumbnails
        });

    } catch (error) {
        console.error(
            "Get public PDFs error:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Public materiallar gətirilə bilmədi."
        });
    }
};