import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import {
    FiArrowLeft,
    FiImage,
    FiSave,
    FiUpload,
    FiX
} from "react-icons/fi";

import { createVideo } from "./../../../services/base.js";

const AdminNewVideo = () => {
    const navigate = useNavigate();

    const token = useSelector(
        (state) => state.auth.token
    );

    const [title, setTitle] = useState("");
    const [url, setUrl] = useState("");
    const [subject, setSubject] = useState("");
    const [category, setCategory] =
        useState("");
    const [access, setAccess] =
        useState("public");

    const [thumbnail, setThumbnail] =
        useState(null);

    const [thumbnailPreview, setThumbnailPreview] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    const handleThumbnailChange = (
        event
    ) => {
        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }

        if (!file.type.startsWith("image/")) {
            setError(
                "Yalnız şəkil faylı seçə bilərsiniz."
            );

            event.target.value = "";
            return;
        }

        if (
            file.size >
            5 * 1024 * 1024
        ) {
            setError(
                "Thumbnail ölçüsü maksimum 5 MB ola bilər."
            );

            event.target.value = "";
            return;
        }

        setError("");
        setThumbnail(file);

        const previewUrl =
            URL.createObjectURL(file);

        setThumbnailPreview(
            previewUrl
        );
    };

    const removeThumbnail = () => {
        setThumbnail(null);
        setThumbnailPreview("");

        const fileInput =
            document.getElementById(
                "thumbnail"
            );

        if (fileInput) {
            fileInput.value = "";
        }
    };

    useEffect(() => {
        return () => {
            if (thumbnailPreview) {
                URL.revokeObjectURL(
                    thumbnailPreview
                );
            }
        };
    }, [thumbnailPreview]);

    const handleSubmit = async (
        event
    ) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!title.trim()) {
            setError(
                "Video başlığını daxil edin."
            );

            return;
        }

        if (!url.trim()) {
            setError(
                "YouTube URL-ni daxil edin."
            );

            return;
        }

        if (!subject.trim()) {
            setError(
                "Fənni daxil edin."
            );

            return;
        }

        if (!category.trim()) {
            setError(
                "Kateqoriyanı daxil edin."
            );

            return;
        }

        if (!thumbnail) {
            setError(
                "Thumbnail faylını seçin."
            );

            return;
        }

        try {
            setLoading(true);

            const formData =
                new FormData();

            formData.append(
                "title",
                title.trim()
            );

            formData.append(
                "url",
                url.trim()
            );

            formData.append(
                "subject",
                subject.trim()
            );

            formData.append(
                "category",
                category.trim()
            );

            formData.append(
                "access",
                access
            );

            formData.append(
                "thumbnail",
                thumbnail
            );

            await createVideo(
                formData,
                token
            );

            setSuccess(
                "Video uğurla əlavə edildi."
            );

            setTitle("");
            setUrl("");
            setSubject("");
            setCategory("");
            setAccess("public");
            setThumbnail(null);
            setThumbnailPreview("");

            const fileInput =
                document.getElementById(
                    "thumbnail"
                );

            if (fileInput) {
                fileInput.value = "";
            }
        } catch (error) {
            setError(
                error.response?.data
                    ?.message ||
                "Video əlavə edilərkən xəta baş verdi."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Helmet>
                <title>
                    Video əlavə et
                </title>
            </Helmet>

            <section className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-3xl">

                    <div className="mb-6 flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() =>
                                navigate(-1)
                            }
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                        >
                            <FiArrowLeft
                                size={18}
                            />
                        </button>

                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Yeni video
                            </h1>

                            <p className="mt-1 text-sm text-gray-500">
                                Yeni video əlavə edin
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={
                            handleSubmit
                        }
                        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
                    >
                        <div className="space-y-5">

                            <div>
                                <label
                                    htmlFor="title"
                                    className="mb-2 block text-sm font-semibold text-gray-700"
                                >
                                    Video başlığı
                                </label>

                                <input
                                    id="title"
                                    type="text"
                                    value={
                                        title
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setTitle(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    placeholder="Video başlığını daxil edin"
                                    maxLength={
                                        200
                                    }
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>


                            <div>
                                <label
                                    htmlFor="url"
                                    className="mb-2 block text-sm font-semibold text-gray-700"
                                >
                                    YouTube URL
                                </label>

                                <input
                                    id="url"
                                    type="url"
                                    value={
                                        url
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setUrl(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>


                            <div>
                                <label
                                    htmlFor="subject"
                                    className="mb-2 block text-sm font-semibold text-gray-700"
                                >
                                    Fənn
                                </label>

                                <select
                                    id="subject"
                                    value={subject}
                                    onChange={(event) =>
                                        setSubject(
                                            event.target.value
                                        )
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="">
                                        Fənn seçin
                                    </option>

                                    <option value="Məntiq">
                                        Məntiq
                                    </option>

                                    <option value="İnformatika">
                                        İnformatika
                                    </option>

                                    <option value="İngilis dili">
                                        İngilis dili
                                    </option>

                                    <option value="Rus dili">
                                        Rus dili
                                    </option>

                                    <option value="Riyaziyyat">
                                        Riyaziyyat
                                    </option>
                                </select>
                            </div>


                            <div>
                                <label
                                    htmlFor="category"
                                    className="mb-2 block text-sm font-semibold text-gray-700"
                                >
                                    Kateqoriya
                                </label>

                                <select
                                    id="category"
                                    value={category}
                                    onChange={(event) =>
                                        setCategory(
                                            event.target.value
                                        )
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="">
                                        Kateqoriya seçin
                                    </option>

                                    <option value="Video">
                                        Video
                                    </option>

                                    <option value="İxtisas seçimi">
                                        İxtisas seçimi
                                    </option>

                                    <option value="Canlı">
                                        Canlı
                                    </option>

                                    <option value="Dövlət qulluğu">
                                        Dövlət qulluğu
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Thumbnail
                                </label>

                                {thumbnailPreview ? (
                                    <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
                                        <img
                                            src={
                                                thumbnailPreview
                                            }
                                            alt="Thumbnail preview"
                                            className="aspect-video w-full object-cover"
                                        />

                                        <button
                                            type="button"
                                            onClick={
                                                removeThumbnail
                                            }
                                            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-black/70 text-white backdrop-blur-sm transition hover:bg-red-600"
                                            aria-label="Thumbnailı sil"
                                        >
                                            <FiX
                                                size={18}
                                            />
                                        </button>
                                    </div>
                                ) : (
                                    <label
                                        htmlFor="thumbnail"
                                        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 px-5 py-10 text-center transition hover:border-blue-300 hover:bg-blue-50"
                                    >
                                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-gray-400 shadow-sm">
                                            <FiImage
                                                size={22}
                                            />
                                        </div>

                                        <span className="text-sm font-semibold text-gray-700">
                                            Thumbnail seçin
                                        </span>

                                        <span className="mt-1 text-xs text-gray-400">
                                            PNG, JPG, WEBP — maksimum 5 MB
                                        </span>

                                        <span className="mt-4 flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">
                                            <FiUpload
                                                size={16}
                                            />
                                            Fayl seç
                                        </span>
                                    </label>
                                )}

                                <input
                                    id="thumbnail"
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={
                                        handleThumbnailChange
                                    }
                                    className="hidden"
                                />
                            </div>


                            <div>
                                <label
                                    htmlFor="access"
                                    className="mb-2 block text-sm font-semibold text-gray-700"
                                >
                                    Giriş icazəsi
                                </label>

                                <select
                                    id="access"
                                    value={
                                        access
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setAccess(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="public">
                                        Public
                                    </option>

                                    <option value="private">
                                        Private
                                    </option>
                                </select>
                            </div>


                            {error && (
                                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                                    {error}
                                </div>
                            )}


                            {success && (
                                <div className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-600">
                                    {success}
                                </div>
                            )}


                            <button
                                type="submit"
                                disabled={
                                    loading
                                }
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <FiSave
                                    size={17}
                                />

                                {loading
                                    ? "Əlavə edilir..."
                                    : "Videonu əlavə et"}
                            </button>

                        </div>
                    </form>
                </div>
            </section>
        </>
    );
};

export default AdminNewVideo;