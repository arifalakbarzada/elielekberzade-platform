import React from "react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import YouTube from "react-youtube";
import { FiArrowLeft, FiLoader } from "react-icons/fi";

import { getVideoById } from "../../../../services/base";
import { Helmet } from "react-helmet-async";

const getYouTubeVideoId = (url) => {
    if (!url) {
        return "";
    }

    try {
        const parsedUrl = new URL(url);

        if (
            parsedUrl.hostname === "youtu.be" ||
            parsedUrl.hostname === "www.youtu.be"
        ) {
            return parsedUrl.pathname
                .replace("/", "")
                .split("/")[0];
        }

        if (
            parsedUrl.hostname.includes("youtube.com")
        ) {
            if (
                parsedUrl.pathname.startsWith("/watch")
            ) {
                return (
                    parsedUrl.searchParams.get("v") ||
                    ""
                );
            }

            if (
                parsedUrl.pathname.startsWith("/live/")
            ) {
                return (
                    parsedUrl.pathname
                        .split("/")[2]
                        ?.split("/")[0] || ""
                );
            }

            if (
                parsedUrl.pathname.startsWith("/shorts/")
            ) {
                return (
                    parsedUrl.pathname
                        .split("/")[2]
                        ?.split("/")[0] || ""
                );
            }
        }

        return "";
    } catch {
        return "";
    }
};

const VideoPlayer = () => {
    const { id } = useParams();

    const [video, setVideo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadVideo = async () => {
            try {
                setLoading(true);
                setError("");

                const token = localStorage.getItem("token");

                const response = await getVideoById(id, token);

                setVideo(response?.video || response);
            } catch (error) {
                console.error("Video fetching error:", error);

                setVideo(null);

                setError(
                    error.response?.data?.message ||
                    "Video yüklənərkən xəta baş verdi."
                );
            } finally {
                setLoading(false);
            }
        };

        loadVideo();
    }, [id]);

    const videoId = getYouTubeVideoId(
        video?.url
    );

    return (
        <>
            <Helmet>
                <title>
                    {video?.title
                        ? `${video.title}`
                        : "Video"}
                </title>
            </Helmet>

            {loading && (
                <div className="flex min-h-[60vh] items-center justify-center">
                    <FiLoader
                        className="animate-spin text-blue-600"
                        size={28}
                    />
                </div>
            )}

            {!loading && (error || !video) && (
                <div className="flex min-h-[60vh] items-center justify-center px-4">
                    <div className="text-center">
                        <p className="text-gray-600">
                            {error ||
                                "Video tapılmadı."}
                        </p>
                    </div>
                </div>
            )}

            {!loading && !error && video && (
                <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
                    <button
                        type="button"
                        onClick={() =>
                            window.history.back()
                        }
                        className="mb-5 flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
                    >
                        <FiArrowLeft size={18} />

                        Geri qayıt
                    </button>

                    <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
                        <div className="aspect-video w-full bg-black">
                            {videoId ? (
                                <YouTube
                                    videoId={videoId}
                                    className="h-full w-full"
                                    iframeClassName="h-full w-full"
                                    opts={{
                                        width: "100%",
                                        height: "100%",
                                        playerVars: {
                                            autoplay: 1,
                                            rel: 0
                                        }
                                    }}
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center text-white">
                                    Video linki düzgün deyil.
                                </div>
                            )}
                        </div>

                        <div className="p-5 sm:p-6">
                            <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                                {video.title}
                            </h1>
                        </div>
                    </div>
                </section>
            )}
        </>
    );
};

export default VideoPlayer;