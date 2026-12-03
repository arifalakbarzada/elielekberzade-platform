import React, {
    useEffect,
    useRef,
    useState
} from "react";

import {
    FaWhatsapp
} from "react-icons/fa";


const BUTTON_SIZE = 56;

const EDGE_GAP = 16;

const STORAGE_KEY =
    "whatsapp-floating-position";


const clamp = (
    value,
    min,
    max
) => {
    return Math.min(
        Math.max(
            value,
            min
        ),
        max
    );
};


const getDefaultPosition = () => {
    if (
        typeof window ===
        "undefined"
    ) {
        return {
            x: 20,
            y: 20
        };
    }


    return {
        x:
            window.innerWidth -
            BUTTON_SIZE -
            EDGE_GAP,

        y:
            window.innerHeight -
            BUTTON_SIZE -
            EDGE_GAP
    };
};


const DraggableWhatsAppButton = ({
    href =
        "https://wa.me/994708565416"
}) => {

    const buttonRef =
        useRef(null);


    const dragRef =
        useRef({
            active: false,

            moved: false,

            startX: 0,

            startY: 0,

            initialX: 0,

            initialY: 0
        });


    const [
        position,
        setPosition
    ] = useState(
        getDefaultPosition
    );


    const [
        dragging,
        setDragging
    ] = useState(false);


    /*
        Yadda saxlanmış mövqeni götürürük.
    */
    useEffect(() => {

        try {
            const saved =
                localStorage.getItem(
                    STORAGE_KEY
                );


            if (!saved) {
                return;
            }


            const parsed =
                JSON.parse(saved);


            if (
                !Number.isFinite(
                    parsed?.x
                ) ||
                !Number.isFinite(
                    parsed?.y
                )
            ) {
                return;
            }


            const maxX =
                Math.max(
                    EDGE_GAP,
                    window.innerWidth -
                    BUTTON_SIZE -
                    EDGE_GAP
                );


            const maxY =
                Math.max(
                    EDGE_GAP,
                    window.innerHeight -
                    BUTTON_SIZE -
                    EDGE_GAP
                );


            setPosition({
                x: clamp(
                    parsed.x,
                    EDGE_GAP,
                    maxX
                ),

                y: clamp(
                    parsed.y,
                    EDGE_GAP,
                    maxY
                )
            });

        } catch (error) {

            console.error(
                "WhatsApp position error:",
                error
            );
        }

    }, []);


    /*
        Ekran ölçüsü dəyişdikdə icon
        ekranın kənarında qalmasın.
    */
    useEffect(() => {

        const handleResize = () => {

            setPosition(
                (current) => {

                    const maxX =
                        Math.max(
                            EDGE_GAP,
                            window.innerWidth -
                            BUTTON_SIZE -
                            EDGE_GAP
                        );


                    const maxY =
                        Math.max(
                            EDGE_GAP,
                            window.innerHeight -
                            BUTTON_SIZE -
                            EDGE_GAP
                        );


                    return {
                        x: clamp(
                            current.x,
                            EDGE_GAP,
                            maxX
                        ),

                        y: clamp(
                            current.y,
                            EDGE_GAP,
                            maxY
                        )
                    };
                }
            );
        };


        window.addEventListener(
            "resize",
            handleResize
        );


        return () => {
            window.removeEventListener(
                "resize",
                handleResize
            );
        };

    }, []);


    const handlePointerDown = (
        event
    ) => {

        if (
            event.button !==
            undefined &&
            event.button !== 0
        ) {
            return;
        }


        buttonRef.current
            ?.setPointerCapture?.(
                event.pointerId
            );


        dragRef.current = {
            active: true,

            moved: false,

            startX:
                event.clientX,

            startY:
                event.clientY,

            initialX:
                position.x,

            initialY:
                position.y
        };


        setDragging(true);
    };


    const handlePointerMove = (
        event
    ) => {

        if (
            !dragRef.current
                .active
        ) {
            return;
        }


        const deltaX =
            event.clientX -
            dragRef.current
                .startX;


        const deltaY =
            event.clientY -
            dragRef.current
                .startY;


        /*
            4px-dən çox hərəkət varsa
            bunu drag hesab edirik.
        */
        if (
            Math.abs(deltaX) >
            4 ||
            Math.abs(deltaY) >
            4
        ) {
            dragRef.current
                .moved =
                true;
        }


        const maxX =
            Math.max(
                EDGE_GAP,
                window.innerWidth -
                BUTTON_SIZE -
                EDGE_GAP
            );


        const maxY =
            Math.max(
                EDGE_GAP,
                window.innerHeight -
                BUTTON_SIZE -
                EDGE_GAP
            );


        const nextX =
            clamp(
                dragRef.current
                    .initialX +
                deltaX,

                EDGE_GAP,

                maxX
            );


        const nextY =
            clamp(
                dragRef.current
                    .initialY +
                deltaY,

                EDGE_GAP,

                maxY
            );


        setPosition({
            x: nextX,
            y: nextY
        });
    };


    const handlePointerUp = (
        event
    ) => {

        if (
            !dragRef.current
                .active
        ) {
            return;
        }


        buttonRef.current
            ?.releasePointerCapture?.(
                event.pointerId
            );


        const wasMoved =
            dragRef.current
                .moved;


        dragRef.current
            .active =
            false;


        setDragging(false);


        /*
            Yeni mövqeni yadda saxlayırıq.
        */
        if (wasMoved) {

            try {
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(
                        position
                    )
                );
            } catch (
                error
            ) {
                console.error(
                    "WhatsApp position save error:",
                    error
                );
            }


            return;
        }


        /*
            Drag edilməyibsə,
            adi click kimi WhatsApp açılır.
        */
        window.open(
            href,
            "_blank",
            "noopener,noreferrer"
        );
    };


    const handlePointerCancel = () => {

        dragRef.current
            .active =
            false;


        setDragging(false);
    };


    /*
        Klaviatura istifadəçiləri üçün
        normal click.
    */
    const handleKeyDown = (
        event
    ) => {

        if (
            event.key ===
            "Enter" ||
            event.key ===
            " "
        ) {
            event.preventDefault();

            window.open(
                href,
                "_blank",
                "noopener,noreferrer"
            );
        }
    };


    return (
        <button
            ref={buttonRef}
            type="button"

            aria-label={
                "WhatsApp ilə əlaqə"
            }

            title={
                dragging
                    ? "Buraxaraq yerləşdir"
                    : "WhatsApp"
            }

            onPointerDown={
                handlePointerDown
            }

            onPointerMove={
                handlePointerMove
            }

            onPointerUp={
                handlePointerUp
            }

            onPointerCancel={
                handlePointerCancel
            }

            onKeyDown={
                handleKeyDown
            }

            style={{
                left:
                    `${position.x}px`,

                top:
                    `${position.y}px`,

                touchAction:
                    "none"
            }}

            className={`
                fixed
                z-9999

                flex
                h-14
                w-14
                items-center
                justify-center

                rounded-full!

                border-0

                bg-[#25D366]

                text-white

                shadow-[0_8px_25px_rgba(37,211,102,.35)]

                transition-shadow
                duration-200

                hover:shadow-[0_10px_30px_rgba(37,211,102,.5)]

                focus:outline-none

                focus-visible:ring-4
                focus-visible:ring-green-200

                ${
                    dragging
                        ? `
                            cursor-grabbing
                            scale-105
                            shadow-[0_12px_35px_rgba(37,211,102,.55)]
                        `
                        : `
                            cursor-grab
                        `
                }
            `}
        >
            <FaWhatsapp
                size={28}
                className="
                    pointer-events-none
                "
            />
        </button>
    );
};


export default DraggableWhatsAppButton;