import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../header/index";
import Footer from "../footer/index";
import WhatsAppButton from "../whatsAppIcon";

const StudentLayout = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const location = useLocation();

    return (
        <div className="min-h-screen flex flex-col">
            <div className="flex flex-1">
                <Header
                    isCollapsed={isCollapsed}
                    setIsCollapsed={setIsCollapsed}
                />

                <main
                    className={`
                        flex-1
                        min-w-0
                        pt-18
                        pb-6
                        transition-all
                        overflow-hidden
                        duration-300
                        ease-in-out
                        ${isCollapsed
                            ? "md:ml-19"
                            : "md:ml-70"
                        }
                    `}
                >
                    <div className="animate-page-up" key={location.pathname}>
                        <Outlet />

                    </div>
                </main>
            </div>

            <WhatsAppButton />

            <div
                className={`
                    transition-all
                    duration-300
                    ease-in-out
                    ${isCollapsed
                        ? "md:ml-19"
                        : "md:ml-70"
                    }
                `}
            >
                <Footer />
            </div>
        </div>
    );
};

export default StudentLayout;