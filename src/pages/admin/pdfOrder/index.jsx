import { useEffect, useState } from "react";
import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors
} from "@dnd-kit/core";
import {
    SortableContext,
    useSortable,
    verticalListSortingStrategy,
    arrayMove
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
    FiCheck,
    FiFileText,
    FiGrid,
    FiLoader,
} from "react-icons/fi";
import { toast } from "react-toastify";
import {
    getPDFs,
    reorderPdfs
} from "../../../services/base";

const SortablePdfItem = ({
    pdf,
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
        id: pdf._id
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`flex items-center gap-3 rounded-xl border bg-white p-4 transition ${
                isDragging
                    ? "z-10 border-blue-400 shadow-xl"
                    : "border-gray-200"
            }`}
        >
            <button
                type="button"
                {...attributes}
                {...listeners}
                className="cursor-grab touch-none rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 active:cursor-grabbing"
                aria-label="PDF-i sürüşdür"
            >
                <FiGrid className="text-xl" />
            </button>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-semibold text-blue-600">
                {index + 1}
            </div>

            <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 sm:flex">
                    <FiFileText className="text-lg text-gray-500" />
                </div>

                <div className="min-w-0">
                    <h3 className="truncate font-medium text-gray-900">
                        {pdf.title}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500">
                        <span>{pdf.subject}</span>

                        <span className="text-gray-300">
                            •
                        </span>

                        <span>
                            {pdf.category}
                        </span>
                    </div>
                </div>
            </div>

            <span
                className={`hidden shrink-0 rounded-full px-3 py-1 text-xs font-medium sm:inline-flex ${
                    pdf.access === "private"
                        ? "bg-orange-50 text-orange-600"
                        : "bg-green-50 text-green-600"
                }`}
            >
                {pdf.access === "private"
                    ? "Private"
                    : "Public"}
            </span>
        </div>
    );
};

const PdfOrder = () => {
    const [pdfs, setPdfs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const token = localStorage.getItem("token");

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8
            }
        })
    );

    const loadPdfs = async () => {
        try {
            setLoading(true);

            const data = await getPDFs(token);

            setPdfs(data.pdfs || []);
        } catch (error) {
            toast.error(
                error.message ||
                "Vəsaitlər yüklənmədi."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPdfs();
    }, []);

    const handleDragEnd = (event) => {
        const {
            active,
            over
        } = event;

        if (!over || active.id === over.id) {
            return;
        }

        setPdfs((currentPdfs) => {
            const oldIndex =
                currentPdfs.findIndex(
                    (pdf) =>
                        pdf._id === active.id
                );

            const newIndex =
                currentPdfs.findIndex(
                    (pdf) =>
                        pdf._id === over.id
                );

            return arrayMove(
                currentPdfs,
                oldIndex,
                newIndex
            );
        });
    };

    const handleSave = async () => {
        if (pdfs.length === 0) {
            return;
        }

        try {
            setSaving(true);

            const items = pdfs.map(
                (pdf, index) => ({
                    id: pdf._id,
                    order: index + 1
                })
            );

            const data =
                await reorderPdfs(
                    token,
                    items
                );

            setPdfs(data.pdfs || []);

            toast.success(
                "PDF sıralaması yadda saxlanıldı."
            );
        } catch (error) {
            toast.error(
                error.message ||
                "PDF sıralaması yadda saxlanılmadı."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <FiLoader className="animate-spin text-2xl text-blue-600" />
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-5xl">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">
                        PDF sıralaması
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Vəsaitləri sürüşdürərək
                        istədiyiniz ardıcıllığı
                        yaradın.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleSave}
                    disabled={
                        saving ||
                        pdfs.length === 0
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {saving ? (
                        <FiLoader className="animate-spin text-lg" />
                    ) : (
                        <FiCheck className="text-lg" />
                    )}

                    {saving
                        ? "Yadda saxlanılır..."
                        : "Sıralamanı yadda saxla"}
                </button>
            </div>

            {pdfs.length === 0 ? (
                <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
                    <FiFileText className="mx-auto text-4xl text-gray-300" />

                    <p className="mt-3 text-gray-500">
                        Hələ heç bir PDF yoxdur.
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
                        items={pdfs.map(
                            (pdf) =>
                                pdf._id
                        )}
                        strategy={
                            verticalListSortingStrategy
                        }
                    >
                        <div className="space-y-3">
                            {pdfs.map(
                                (
                                    pdf,
                                    index
                                ) => (
                                    <SortablePdfItem
                                        key={
                                            pdf._id
                                        }
                                        pdf={
                                            pdf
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
        </div>
    );
};

export default PdfOrder;