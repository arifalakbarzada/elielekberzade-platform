import express from "express";

import authMiddleware from "../middleware/authMiddleWare.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import uploadPDF from "../middleware/pdfUpload.js";

import {
    getPDFs,
    getStudentPDFs,
    uploadPdf,
    getPrivatePDFUrl,
    getPublicPDFUrl,
    updatePdf,
    deletePdf,
    getPublicPDFs,
    reorderPdfs
} from "../controllers/pdfController.js";

const router = express.Router();


// =====================================================
// ADMIN — BÜTÜN MATERİALLAR
// =====================================================

router.get(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    getPDFs
);


// =====================================================
// PUBLIC — PUBLIC MATERİALLAR
// =====================================================

router.get(
    "/public",
    getPublicPDFs
);


// =====================================================
// STUDENT — PUBLIC + VERIFIED ÜÇÜN PRIVATE
// =====================================================

router.get(
    "/student",
    authMiddleware,
    getStudentPDFs
);


// =====================================================
// ADMIN — YENİ PDF YÜKLƏ
// =====================================================

router.post(
    "/upload",
    authMiddleware,
    roleMiddleware("admin"),
    uploadPDF.fields([
        {
            name: "file",
            maxCount: 1
        },
        {
            name: "thumbnail",
            maxCount: 1
        }
    ]),
    uploadPdf
);


// =====================================================
// ADMIN — PDF SIRALAMASI
// =====================================================

router.patch(
    "/reorder",
    authMiddleware,
    roleMiddleware("admin"),
    reorderPdfs
);


// =====================================================
// ADMIN / VERIFIED STUDENT — PRIVATE PDF URL
// =====================================================

router.get(
    "/:id/url",
    authMiddleware,
    getPrivatePDFUrl
);


// =====================================================
// PUBLIC — PUBLIC PDF URL
// =====================================================

router.get(
    "/:id/public-url",
    getPublicPDFUrl
);


// =====================================================
// ADMIN — PDF YENİLƏ
// =====================================================

router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    uploadPDF.fields([
        {
            name: "file",
            maxCount: 1
        },
        {
            name: "thumbnail",
            maxCount: 1
        }
    ]),
    updatePdf
);


// =====================================================
// ADMIN — PDF SİL
// =====================================================

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deletePdf
);


export default router;