import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
    DndContext,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors
} from "@dnd-kit/core";

import {
    SortableContext,
    verticalListSortingStrategy,
    arrayMove,
    useSortable
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import {
    FiArrowLeft,
    FiCheck,
    FiGrid,
    FiLoader,
    FiSave
} from "react-icons/fi";

import {
    getVideos,
    reorderVideos
} from "../../../services/base.js";

const SortableVideoItem = ({
    video,
    index
}) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({
        id: video._id
    });

    const style = {
        transform: CSS.Transform.toString(
            transform
        ),
        transition
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`flex items-center gap-3 rounded-2xl border bg-white p-3 shadow-sm transition sm:gap-4 sm:p-4 ${
                isDragging
                    ? "relative z-10 border-blue-400 shadow-lg"
                    : "border-gray-200"
            }`}
        >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-bold text-gray-500 sm:h-9 sm:w-9">
                {index + 1}
            </div>

            <div
                {...attributes}
                {...listeners}
                className="flex h-10 w-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-xl bg-gray-50 text-gray-400 active:cursor-grabbing hover:bg-blue-50 hover:text-blue-600"
                aria-label="Videonu sürüklə"
            >
                <FiGrid
                    size={20}
                />
            </div>

            <div className="h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-20 sm:w-36">
                <img
                    src={`/api/videos/${video._id}/thumbnail`}
                    alt={video.title}
                    className="h-full w-full object-cover"
                />
            </div>

            <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-gray-900 sm:text-base">
                    {video.title}
                </h3>

                <div className="mt-1">
                    <span
                        className={`inline-flex rounded-lg px-2 py-1 text-xs font-medium ${
                            video.access ===
                            "private"
                                ? "bg-amber-50 text-amber-600"
                                : "bg-green-50 text-green-600"
                        }`}
                    >
                        {video.access ===
                        "private"
                            ? "Private"
                            : "Public"}
                    </span>
                </div>
            </div>
        </div>
    );
};

const AdminVideoOrder = () => {
    const navigate = useNavigate();

    const token = useSelector(
        (state) => state.auth.token
    );

    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changed, setChanged] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8
            }
        })
    );

    useEffect(() => {
        const fetchVideos = async () => {
            try {
                setLoading(true);
                setError("");

                const data =
                    await getVideos();

                setVideos(
                    Array.isArray(data)
                        ? data
                        : data.videos || []
                );
            } catch (error) {
                setError(
                    error.response?.data
                        ?.message ||
                        "Videolar yüklənərkən xəta baş verdi."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchVideos();
    }, []);

    const handleDragEnd = (event) => {
        const {
            active,
            over
        } = event;

        if (!over || active.id === over.id) {
            return;
        }

        setVideos((currentVideos) => {
            const oldIndex =
                currentVideos.findIndex(
                    (video) =>
                        video._id === active.id
                );

            const newIndex =
                currentVideos.findIndex(
                    (video) =>
                        video._id === over.id
                );

            if (
                oldIndex === -1 ||
                newIndex === -1
            ) {
                return currentVideos;
            }

            return arrayMove(
                currentVideos,
                oldIndex,
                newIndex
            );
        });

        setChanged(true);
        setSuccess("");
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const videoIds =
                videos.map(
                    (video) => video._id
                );

            await reorderVideos(
                videoIds,
                token
            );

            setChanged(false);

            setSuccess(
                "Video sıralaması uğurla yadda saxlanıldı."
            );
        } catch (error) {
            setError(
                error.response?.data
                    ?.message ||
                    "Video sıralaması yadda saxlanılarkən xəta baş verdi."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl">
                <div className="mb-6 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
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

                        <div className="min-w-0">
                            <h1 className="truncate text-xl font-bold text-gray-900 sm:text-2xl">
                                Videoları sırala
                            </h1>

                            <p className="mt-1 hidden text-sm text-gray-500 sm:block">
                                Videoların göstərilmə ardıcıllığını dəyişin
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={
                            handleSave
                        }
                        disabled={
                            !changed ||
                            saving
                        }
                        className="flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? (
                            <FiLoader
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <FiSave
                                size={17}
                            />
                        )}

                        <span className="hidden sm:inline">
                            {saving
                                ? "Yadda saxlanılır..."
                                : "Yadda saxla"}
                        </span>
                    </button>
                </div>

                {changed && (
                    <div className="mb-5 flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-600">
                        <FiSave
                            size={16}
                        />

                        Sıralama dəyişdirilib. Dəyişiklikləri yadda saxlayın.
                    </div>
                )}

                {error && (
                    <div className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-600">
                        <FiCheck
                            size={17}
                        />

                        {success}
                    </div>
                )}

                {loading ? (
                    <div className="flex min-h-64 items-center justify-center rounded-2xl border border-gray-200 bg-white">
                        <FiLoader
                            size={28}
                            className="animate-spin text-blue-600"
                        />
                    </div>
                ) : videos.length === 0 ? (
                    <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center">
                        <p className="text-sm font-medium text-gray-500">
                            Sıralanacaq video yoxdur.
                        </p>
                    </div>
                ) : (
                    <DndContext
                        sensors={sensors}
                        collisionDetection={
                            closestCenter
                        }
                        onDragEnd={
                            handleDragEnd
                        }
                    >
                        <SortableContext
                            items={videos.map(
                                (video) =>
                                    video._id
                            )}
                            strategy={
                                verticalListSortingStrategy
                            }
                        >
                            <div className="space-y-3">
                                {videos.map(
                                    (
                                        video,
                                        index
                                    ) => (
                                        <SortableVideoItem
                                            key={
                                                video._id
                                            }
                                            video={
                                                video
                                            }
                                            index={
                                                index
                                            }
                                        />
                                    )
                                )}
                            </div>
                        </SortableContext>
                    </DndContext>
                )}

                {videos.length > 0 && (
                    <div className="mt-5 flex items-center gap-2 text-xs text-gray-400">
                        <FiGrid
                            size={15}
                        />

                        Videonu tutub yuxarı və ya aşağı sürükləyərək sırasını dəyişin.
                    </div>
                )}
            </div>
        </section>
    );
};

export default AdminVideoOrder;