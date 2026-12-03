import {
    useEffect,
    useRef
} from "react";

import {
    sendActivityHeartbeat,
    endActivitySession
} from "../services/base.js";


const HEARTBEAT_INTERVAL = 30000;


const useActivityTracker = (
    token
) => {
    const intervalRef =
        useRef(null);

    const sessionEndedRef =
        useRef(false);


    useEffect(() => {
        if (!token) {
            return;
        }


        const stopHeartbeat = () => {
            if (
                intervalRef.current
            ) {
                clearInterval(
                    intervalRef.current
                );

                intervalRef.current =
                    null;
            }
        };


        const sendHeartbeat =
            async () => {
                if (
                    document.visibilityState !==
                    "visible"
                ) {
                    return;
                }


                try {
                    await sendActivityHeartbeat(
                        token
                    );

                    sessionEndedRef.current =
                        false;

                } catch (error) {
                    console.error(
                        "Activity heartbeat error:",
                        error
                    );
                }
            };


        const startHeartbeat = () => {
            stopHeartbeat();

            sendHeartbeat();

            intervalRef.current =
                setInterval(
                    sendHeartbeat,
                    HEARTBEAT_INTERVAL
                );
        };


        const endSession =
            async () => {
                /*
                    Eyni hidden event üçün
                    təkrar request getməsin.
                */
                if (
                    sessionEndedRef.current
                ) {
                    return;
                }


                sessionEndedRef.current =
                    true;

                stopHeartbeat();


                try {
                    await endActivitySession(
                        token
                    );

                } catch (error) {
                    console.error(
                        "Activity session bağlanmadı:",
                        error
                    );
                }
            };


        const handleVisibilityChange =
            () => {
                if (
                    document.visibilityState ===
                    "hidden"
                ) {
                    endSession();

                    return;
                }


                if (
                    document.visibilityState ===
                    "visible"
                ) {
                    sessionEndedRef.current =
                        false;

                    startHeartbeat();
                }
            };


        /*
            İlk mount zamanı yalnız
            tab visible-dırsa başlat.
        */
        if (
            document.visibilityState ===
            "visible"
        ) {
            startHeartbeat();
        }


        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );


        return () => {
            stopHeartbeat();

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );
        };

    }, [
        token
    ]);
};


export default useActivityTracker;