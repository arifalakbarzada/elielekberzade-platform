import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
    FiArrowLeft,
    FiEdit3,
    FiFileText,
    FiImage,
    FiLoader,
    FiSave,
    FiTrash2,
    FiX
} from "react-icons/fi";

import {
    deleteVideo,
    getVideos,
    updateVideo
} from "../../../services/base.js";

const AdminVideoEdit = () => {
    const navigate = useNavigate();

    const token = useSelector(
        (state) => state.auth.token
    );

    const [videos, setVideos] = useState([]);
    const [selectedVideo, setSelectedVideo] =
        useState(null);

    const [title, setTitle] = useState("");
    const [url, setUrl] = useState("");
    const [access, setAccess] = useState("public");

    const [thumbnail, setThumbnail] =
        useState(null);

    const [thumbnailPreview, setThumbnailPreview] =
        useState("");

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [deleting, setDeleting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    useEffect(() => {
        const loadVideos = async () => {
            try {
                setLoading(true);
                setError("");

                const response =
                    await getVideos();

                const videoList =
                    Array.isArray(response)
                        ? response
                        : response.videos || [];

                setVideos(videoList);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                        "Videolar yüklənərkən xəta baş verdi."
                );
            } finally {
                setLoading(false);
            }
        };

        loadVideos();
    }, []);

    const handleSelectVideo = (video) => {
        setSelectedVideo(video);

        setTitle(video.title || "");
        setUrl(video.url || "");
        setAccess(video.access || "public");

        setThumbnail(null);
        setThumbnailPreview("");

        setError("");
        setSuccess("");
    };

    const handleThumbnailChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError(
                "Yalnız JPG, PNG və WEBP şəkilləri qəbul edilir."
            );

            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError(
                "Thumbnail ölçüsü maksimum 5 MB ola bilər."
            );

            event.target.value = "";
            return;
        }

        setThumbnail(file);
        setThumbnailPreview(
            URL.createObjectURL(file)
        );

        setError("");
    };

    const handleUpdate = async (event) => {
        event.preventDefault();

        if (!selectedVideo) {
            return;
        }

        if (!title.trim() || !url.trim()) {
            setError(
                "Başlıq və video linki tələb olunur."
            );

            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const formData = new FormData();

            formData.append(
                "title",
                title.trim()
            );

            formData.append(
                "url",
                url.trim()
            );

            formData.append(
                "access",
                access
            );

            if (thumbnail) {
                formData.append(
                    "thumbnail",
                    thumbnail
                );
            }

            const response =
                await updateVideo(
                    selectedVideo._id,
                    formData,
                    token
                );

            const updatedVideo =
                response.video;

            setVideos((prev) =>
                prev.map((video) =>
                    video._id ===
                    selectedVideo._id
                        ? {
                              ...video,
                              ...updatedVideo
                          }
                        : video
                )
            );

            setSelectedVideo((prev) => ({
                ...prev,
                ...updatedVideo
            }));

            setThumbnail(null);
            setThumbnailPreview("");

            setSuccess(
                "Video məlumatları uğurla yeniləndi."
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                    "Video yenilənərkən xəta baş verdi."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedVideo) {
            return;
        }

        const confirmed = window.confirm(
            `"${selectedVideo.title}" videosunu silmək istəyirsiniz?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeleting(true);
            setError("");
            setSuccess("");

            await deleteVideo(
                selectedVideo._id,
                token
            );

            setVideos((prev) =>
                prev.filter(
                    (video) =>
                        video._id !==
                        selectedVideo._id
                )
            );

            setSelectedVideo(null);

            setTitle("");
            setUrl("");
            setAccess("public");
            setThumbnail(null);
            setThumbnailPreview("");

            setSuccess(
                "Video uğurla silindi."
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                    "Video silinərkən xəta baş verdi."
            );
        } finally {
            setDeleting(false);
        }
    };

    const handleCancel = () => {
        setSelectedVideo(null);

        setTitle("");
        setUrl("");
        setAccess("public");
        setThumbnail(null);
        setThumbnailPreview("");

        setError("");
        setSuccess("");
    };

    return (
        <div
            dir="rtl"
            className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8"
        >
            <div className="mx-auto max-w-7xl">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Video düzəlişi
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Mövcud videonun məlumatlarını
                            dəyişdirin və ya silin.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            navigate(
                                "/admin/video/new"
                            )
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                    >
                        <FiArrowLeft
                            size={17}
                        />

                        Yeni video
                    </button>
                </div>

                {error && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {success}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="border-b border-gray-200 px-5 py-4">
                                <h2 className="font-semibold text-gray-900">
                                    Videolar
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    Düzəliş etmək
                                    istədiyiniz videonu
                                    seçin.
                                </p>
                            </div>

                            <div className="max-h-[650px] overflow-y-auto">
                                {loading ? (
                                    <div className="flex min-h-40 items-center justify-center">
                                        <FiLoader
                                            className="animate-spin text-gray-500"
                                            size={24}
                                        />
                                    </div>
                                ) : videos.length ===
                                  0 ? (
                                    <div className="px-5 py-10 text-center text-sm text-gray-500">
                                        Heç bir video
                                        tapılmadı.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {videos.map(
                                            (
                                                video
                                            ) => (
                                                <button
                                                    key={
                                                        video._id
                                                    }
                                                    type="button"
                                                    onClick={() =>
                                                        handleSelectVideo(
                                                            video
                                                        )
                                                    }
                                                    className={`flex w-full items-center gap-3 p-4 text-right transition ${
                                                        selectedVideo?._id ===
                                                        video._id
                                                            ? "bg-gray-100"
                                                            : "hover:bg-gray-50"
                                                    }`}
                                                >
                                                    <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                                                        <FiImage
                                                            size={
                                                                20
                                                            }
                                                            className="text-gray-400"
                                                        />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-medium text-gray-900">
                                                            {
                                                                video.title
                                                            }
                                                        </p>

                                                        <div className="mt-1 flex items-center gap-2">
                                                            <span
                                                                className={`rounded-full px-2 py-0.5 text-[11px] ${
                                                                    video.access ===
                                                                    "private"
                                                                        ? "bg-orange-100 text-orange-700"
                                                                        : "bg-green-100 text-green-700"
                                                                }`}
                                                            >
                                                                {video.access ===
                                                                "private"
                                                                    ? "Private"
                                                                    : "Public"}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <FiEdit3
                                                        size={
                                                            17
                                                        }
                                                        className="shrink-0 text-gray-400"
                                                    />
                                                </button>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        {!selectedVideo ? (
                            <div className="flex min-h-[400px] items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
                                <div>
                                    <FiFileText
                                        size={40}
                                        className="mx-auto text-gray-300"
                                    />

                                    <h2 className="mt-4 text-lg font-semibold text-gray-700">
                                        Video seçin
                                    </h2>

                                    <p className="mt-2 max-w-sm text-sm text-gray-500">
                                        Düzəliş etmək üçün
                                        soldakı siyahıdan
                                        video seçin.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <form
                                onSubmit={
                                    handleUpdate
                                }
                                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
                            >
                                <div className="mb-6 flex items-start justify-between gap-4">
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            Videonu düzəlt
                                        </h2>

                                        <p className="mt-1 text-xs text-gray-500">
                                            Video məlumatlarını
                                            yeniləyin.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={
                                            handleCancel
                                        }
                                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                                    >
                                        <FiX
                                            size={
                                                20
                                            }
                                        />
                                    </button>
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Başlıq
                                        </label>

                                        <input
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
                                            maxLength={
                                                200
                                            }
                                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                                            placeholder="Video başlığı"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            YouTube linki
                                        </label>

                                        <input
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
                                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                                            placeholder="https://www.youtube.com/watch?v=..."
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Giriş icazəsi
                                        </label>

                                        <select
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
                                            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                                        >
                                            <option value="public">
                                                Public
                                            </option>

                                            <option value="private">
                                                Private
                                            </option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Thumbnail
                                        </label>

                                        <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-8 transition hover:bg-gray-100">
                                            <div className="text-center">
                                                <FiImage
                                                    size={
                                                        28
                                                    }
                                                    className="mx-auto text-gray-400"
                                                />

                                                <p className="mt-2 text-sm font-medium text-gray-700">
                                                    Yeni thumbnail
                                                    seç
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    JPG, PNG və
                                                    WEBP · Maksimum
                                                    5 MB
                                                </p>
                                            </div>

                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={
                                                    handleThumbnailChange
                                                }
                                                className="hidden"
                                            />
                                        </label>

                                        {thumbnailPreview ? (
                                            <div className="mt-4 overflow-hidden rounded-lg border border-gray-200">
                                                <img
                                                    src={
                                                        thumbnailPreview
                                                    }
                                                    alt="Yeni thumbnail"
                                                    className="aspect-video w-full object-cover"
                                                />
                                            </div>
                                        ) : (
                                            <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4 text-center text-xs text-gray-500">
                                                Mövcud thumbnail
                                                dəyişdirilməyəcək.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-7 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-between">
                                    <button
                                        type="button"
                                        onClick={
                                            handleDelete
                                        }
                                        disabled={
                                            deleting ||
                                            saving
                                        }
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {deleting ? (
                                            <FiLoader
                                                size={
                                                    17
                                                }
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <FiTrash2
                                                size={
                                                    17
                                                }
                                            />
                                        )}

                                        Sil
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={
                                            saving ||
                                            deleting
                                        }
                                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {saving ? (
                                            <FiLoader
                                                size={
                                                    17
                                                }
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <FiSave
                                                size={
                                                    17
                                                }
                                            />
                                        )}

                                        Yadda saxla
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminVideoEdit;
