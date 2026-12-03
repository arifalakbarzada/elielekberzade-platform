import React, { useEffect, useMemo, useState } from "react";

import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CFormInput,
    CFormSelect,
    CSpinner
} from "@coreui/react";

import "@coreui/coreui/dist/css/coreui.min.css";

import { useSelector } from "react-redux";
import Swal from "sweetalert2";

import {
    getUsers,
    setPendingAll,
    updateVerificationStatus,
    updateAccountStatus
} from "../../../services/base.js";


// ======================================================
// COMPONENT
// ======================================================

const UserStatus = () => {

    // ======================================================
    // REDUX
    // ======================================================

    const token = useSelector(
        (state) => state.auth.token
    );


    // ======================================================
    // USERS
    // ======================================================

    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(false);

    const [updatingId, setUpdatingId] = useState(null);


    // ======================================================
    // FILTERS
    // ======================================================

    const [search, setSearch] = useState("");

    const [verificationFilter, setVerificationFilter] =
        useState("");

    const [statusFilter, setStatusFilter] =
        useState("");


    // ======================================================
    // LOAD USERS
    // ======================================================

    const loadUsers = async () => {

        if (!token) {
            return;
        }

        try {

            setLoading(true);

            const data = await getUsers({
                search,
                role: "student",
                status: statusFilter,
                token
            });

            setUsers(data.users || []);

        } catch (error) {

            console.error(
                "User status loading error:",
                error
            );

            Swal.fire({
                icon: "error",
                title: "Xəta",
                text:
                    error.response?.data?.message ||
                    "İstifadəçilər yüklənərkən xəta baş verdi."
            });

        } finally {

            setLoading(false);

        }

    };


    // ======================================================
    // EFFECT
    // ======================================================

    useEffect(() => {

        loadUsers();

    }, [
        token,
        search,
        statusFilter
    ]);


    // ======================================================
    // VERIFICATION FILTER
    // ======================================================

    const filteredUsers = useMemo(() => {

        if (!verificationFilter) {
            return users;
        }

        return users.filter(
            (user) =>
                user.verificationStatus ===
                verificationFilter
        );

    }, [
        users,
        verificationFilter
    ]);


    // ======================================================
    // STATISTICS
    // ======================================================

    const statistics = useMemo(() => {

        return {
            total: users.length,

            pending: users.filter(
                (user) =>
                    user.verificationStatus ===
                    "pending"
            ).length,

            verified: users.filter(
                (user) =>
                    user.verificationStatus ===
                    "verified"
            ).length,

            rejected: users.filter(
                (user) =>
                    user.verificationStatus ===
                    "rejected"
            ).length,

            active: users.filter(
                (user) =>
                    user.status === "active"
            ).length,

            inactive: users.filter(
                (user) =>
                    user.status === "inactive"
            ).length
        };

    }, [users]);


    // ======================================================
    // VERIFICATION LABEL
    // ======================================================

    const getVerificationLabel = (
        status
    ) => {

        switch (status) {

            case "verified":
                return "Təsdiqlənib";

            case "rejected":
                return "Rədd edilib";

            case "pending":
            default:
                return "Gözləyir";

        }

    };


    // ======================================================
    // VERIFICATION COLOR
    // ======================================================

    const getVerificationColor = (
        status
    ) => {

        switch (status) {

            case "verified":
                return "success";

            case "rejected":
                return "danger";

            case "pending":
            default:
                return "warning";

        }

    };


    // ======================================================
    // STATUS LABEL
    // ======================================================

    const getStatusLabel = (
        status
    ) => {

        return status === "active"
            ? "Aktiv"
            : "Deaktiv";

    };


    // ======================================================
    // STATUS COLOR
    // ======================================================

    const getStatusColor = (
        status
    ) => {

        return status === "active"
            ? "success"
            : "secondary";

    };


    // ======================================================
    // UPDATE VERIFICATION
    // ======================================================

    const handleVerificationChange = async (
        user,
        newStatus
    ) => {
        const statusText = {
            verified: "təsdiqləmək",
            rejected: "rədd etmək",
            pending: "pending vəziyyətinə qaytarmaq"
        };

        const result = await Swal.fire({
            icon:
                newStatus === "verified"
                    ? "question"
                    : newStatus === "rejected"
                        ? "warning"
                        : "info",

            title:
                "Əminsiniz?",

            text:
                `Bu istifadəçini ${statusText[newStatus]} istəyirsiniz?`,

            showCancelButton: true,

            confirmButtonText:
                "Bəli, dəyiş",

            cancelButtonText:
                "Ləğv et"
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            setUpdatingId(user._id);

            const data =
                await updateVerificationStatus(
                    user._id,
                    newStatus,
                    token
                );

            await Swal.fire({
                icon: "success",

                title: "Uğurlu",

                text:
                    data.message ||
                    "Verification status dəyişdirildi."
            });

            await loadUsers();

        } catch (error) {
            console.error(
                "Verification status change error:",
                error
            );

            await Swal.fire({
                icon: "error",

                title: "Xəta",

                text:
                    error.response?.data?.message ||
                    "Verification status dəyişdirilə bilmədi."
            });

        } finally {
            setUpdatingId(null);
        }
    };


    // ======================================================
    // UPDATE ACCOUNT STATUS
    // ======================================================

    const handleAccountStatusChange = async (
        user,
        newStatus
    ) => {
        const statusText = {
            active: "aktivləşdirmək",
            inactive: "deaktiv etmək"
        };

        const result = await Swal.fire({
            icon:
                newStatus === "inactive"
                    ? "warning"
                    : "question",

            title:
                "Əminsiniz?",

            text:
                `Bu istifadəçini ${statusText[newStatus]} istəyirsiniz?`,

            showCancelButton: true,

            confirmButtonText:
                "Bəli, dəyiş",

            cancelButtonText:
                "Ləğv et"
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            setUpdatingId(user._id);

            const data =
                await updateAccountStatus(
                    user._id,
                    newStatus,
                    token
                );

            await Swal.fire({
                icon: "success",

                title: "Uğurlu",

                text:
                    data.message ||
                    "Hesab statusu dəyişdirildi."
            });

            await loadUsers();

        } catch (error) {
            console.error(
                "Account status change error:",
                error
            );

            await Swal.fire({
                icon: "error",

                title: "Xəta",

                text:
                    error.response?.data?.message ||
                    "Hesab statusu dəyişdirilə bilmədi."
            });

        } finally {
            setUpdatingId(null);
        }
    };


    // ======================================================
    // CLEAR FILTERS
    // ======================================================

    const clearFilters = () => {

        setSearch("");

        setVerificationFilter("");

        setStatusFilter("");

    };

    const handleSetPendingAll = async () => {
        const result = await Swal.fire({
            icon: "warning",
            title: "Hamısını pending etmək istəyirsiniz?",
            text: "Bütün tələbələrin verification statusu pending olacaq.",
            showCancelButton: true,
            confirmButtonText: "Bəli, dəyiş",
            cancelButtonText: "Ləğv et"
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            setLoading(true);

            const data = await setPendingAll(token);

            await Swal.fire({
                icon: "success",
                title: "Uğurlu",
                text:
                    data.message ||
                    "Bütün istifadəçilər pending edildi."
            });

            await loadUsers();

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Xəta",
                text:
                    error.response?.data?.message ||
                    "Statuslar dəyişdirilə bilmədi."
            });
        } finally {
            setLoading(false);
        }
    };


    // ======================================================
    // RENDER
    // ======================================================

    return (

        <div className="p-6">

            {/* ==================================================
          HEADER
      ================================================== */}

            <div className="mb-6">

                <h1 className="text-2xl font-bold text-gray-800">
                    User Status Control
                </h1>

                <p className="text-gray-500 mt-1">
                    İstifadəçilərin hesab və təsdiq statuslarını idarə edin.
                </p>

            </div>


            {/* ==================================================
          STATISTICS
      ================================================== */}

            <div className="
        grid
        grid-cols-1
        sm:grid-cols-2
        lg:grid-cols-3
        gap-4
        mb-6
      ">

                {/* TOTAL */}

                <CCard className="border-0 shadow-sm rounded-2xl">

                    <CCardBody className="p-5">

                        <div className="flex items-center justify-between">

                            <div>

                                <p className="text-sm text-gray-500 mb-1">
                                    Ümumi tələbə
                                </p>

                                <h2 className="text-3xl font-bold text-gray-800">
                                    {statistics.total}
                                </h2>

                            </div>

                            <div className="
                w-12
                h-12
                rounded-xl
                bg-gray-100
                flex
                items-center
                justify-center
                text-2xl
              ">
                                👥
                            </div>

                        </div>

                    </CCardBody>

                </CCard>


                {/* PENDING */}

                <CCard className="border-0 shadow-sm rounded-2xl">

                    <CCardBody className="p-5">

                        <div className="flex items-center justify-between">

                            <div>

                                <p className="text-sm text-gray-500 mb-1">
                                    Təsdiq gözləyir
                                </p>

                                <h2 className="text-3xl font-bold text-yellow-600">
                                    {statistics.pending}
                                </h2>

                            </div>

                            <div className="
                w-12
                h-12
                rounded-xl
                bg-yellow-50
                flex
                items-center
                justify-center
                text-2xl
              ">
                                ⏳
                            </div>

                        </div>

                    </CCardBody>

                </CCard>


                {/* VERIFIED */}

                <CCard className="border-0 shadow-sm rounded-2xl">

                    <CCardBody className="p-5">

                        <div className="flex items-center justify-between">

                            <div>

                                <p className="text-sm text-gray-500 mb-1">
                                    Təsdiqlənmiş
                                </p>

                                <h2 className="text-3xl font-bold text-green-600">
                                    {statistics.verified}
                                </h2>

                            </div>

                            <div className="
                w-12
                h-12
                rounded-xl
                bg-green-50
                flex
                items-center
                justify-center
                text-2xl
              ">
                                ✓
                            </div>

                        </div>

                    </CCardBody>

                </CCard>


                {/* REJECTED */}

                <CCard className="border-0 shadow-sm rounded-2xl">

                    <CCardBody className="p-5">

                        <div className="flex items-center justify-between">

                            <div>

                                <p className="text-sm text-gray-500 mb-1">
                                    Rədd edilmiş
                                </p>

                                <h2 className="text-3xl font-bold text-red-600">
                                    {statistics.rejected}
                                </h2>

                            </div>

                            <div className="
                w-12
                h-12
                rounded-xl
                bg-red-50
                flex
                items-center
                justify-center
                text-2xl
              ">
                                ✕
                            </div>

                        </div>

                    </CCardBody>

                </CCard>


                {/* ACTIVE */}

                <CCard className="border-0 shadow-sm rounded-2xl">

                    <CCardBody className="p-5">

                        <div className="flex items-center justify-between">

                            <div>

                                <p className="text-sm text-gray-500 mb-1">
                                    Aktiv hesablar
                                </p>

                                <h2 className="text-3xl font-bold text-blue-600">
                                    {statistics.active}
                                </h2>

                            </div>

                            <div className="
                w-12
                h-12
                rounded-xl
                bg-blue-50
                flex
                items-center
                justify-center
                text-2xl
              ">
                                🟢
                            </div>

                        </div>

                    </CCardBody>

                </CCard>


                {/* INACTIVE */}

                <CCard className="border-0 shadow-sm rounded-2xl">

                    <CCardBody className="p-5">

                        <div className="flex items-center justify-between">

                            <div>

                                <p className="text-sm text-gray-500 mb-1">
                                    Deaktiv hesablar
                                </p>

                                <h2 className="text-3xl font-bold text-gray-500">
                                    {statistics.inactive}
                                </h2>

                            </div>

                            <div className="
                w-12
                h-12
                rounded-xl
                bg-gray-100
                flex
                items-center
                justify-center
                text-2xl
              ">
                                ⚫
                            </div>

                        </div>

                    </CCardBody>

                </CCard>

            </div>


            {/* ==================================================
          FILTERS
      ================================================== */}

            <CCard className="border-0 shadow-sm rounded-2xl mb-6">

                <CCardHeader className="bg-white border-0 pt-5 px-6">

                    <h2 className="text-lg font-semibold text-gray-800">
                        Filtrlər
                    </h2>

                </CCardHeader>


                <CCardBody className="p-6">

                    <div className="
            grid
            grid-cols-1
            md:grid-cols-3
            gap-4
          ">

                        {/* SEARCH */}

                        <div>

                            <label className="block mb-2 font-medium text-gray-700">
                                Axtarış
                            </label>

                            <CFormInput
                                type="text"
                                placeholder="Ad, soyad və ya email..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                className="
                  rounded-xl
                  border-gray-200
                  py-3
                "
                            />

                        </div>


                        {/* VERIFICATION */}

                        <div>

                            <label className="block mb-2 font-medium text-gray-700">
                                Təsdiq statusu
                            </label>

                            <CFormSelect
                                value={
                                    verificationFilter
                                }
                                onChange={(e) =>
                                    setVerificationFilter(
                                        e.target.value
                                    )
                                }
                                options={[
                                    {
                                        label:
                                            "Bütün statuslar",
                                        value: ""
                                    },
                                    {
                                        label:
                                            "Gözləyir",
                                        value:
                                            "pending"
                                    },
                                    {
                                        label:
                                            "Təsdiqlənib",
                                        value:
                                            "verified"
                                    },
                                    {
                                        label:
                                            "Rədd edilib",
                                        value:
                                            "rejected"
                                    }
                                ]}
                                className="
                  rounded-xl
                  border-gray-200
                  py-3
                "
                            />

                        </div>


                        {/* ACCOUNT STATUS */}

                        <div>

                            <label className="block mb-2 font-medium text-gray-700">
                                Hesab statusu
                            </label>

                            <CFormSelect
                                value={statusFilter}
                                onChange={(e) =>
                                    setStatusFilter(
                                        e.target.value
                                    )
                                }
                                options={[
                                    {
                                        label:
                                            "Bütün hesablar",
                                        value: ""
                                    },
                                    {
                                        label:
                                            "Aktiv",
                                        value:
                                            "active"
                                    },
                                    {
                                        label:
                                            "Deaktiv",
                                        value:
                                            "inactive"
                                    }
                                ]}
                                className="
                  rounded-xl
                  border-gray-200
                  py-3
                "
                            />

                        </div>

                    </div>


                    {/* CLEAR */}

                    {(search ||
                        verificationFilter ||
                        statusFilter) && (

                            <div className="mt-4">

                                <CButton
                                    color="secondary"
                                    variant="outline"
                                    className="rounded-xl"
                                    onClick={
                                        clearFilters
                                    }
                                >
                                    Filtrləri təmizlə
                                </CButton>

                            </div>

                        )}

                </CCardBody>

            </CCard>

            <CButton
                color="warning"
                variant="outline"
                className="rounded-xl"
                onClick={handleSetPendingAll}
            >
                ↺ Hamısını pending et
            </CButton>


            {/* ==================================================
          USERS
      ================================================== */}

            <CCard className="border-0 shadow-sm rounded-2xl">

                <CCardHeader className="bg-white border-0 pt-5 px-6">

                    <div className="
            flex
            flex-col
            sm:flex-row
            sm:items-center
            sm:justify-between
            gap-3
          ">

                        <div>

                            <h2 className="text-lg font-semibold text-gray-800">
                                Tələbələr
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                {filteredUsers.length} istifadəçi göstərilir
                            </p>

                        </div>

                    </div>

                </CCardHeader>


                <CCardBody className="p-0">

                    {loading ? (

                        <div className="
              py-16
              flex
              flex-col
              items-center
              justify-center
              text-gray-500
            ">

                            <CSpinner />

                            <p className="mt-3">
                                İstifadəçilər yüklənir...
                            </p>

                        </div>

                    ) : filteredUsers.length === 0 ? (

                        <div className="
              py-16
              text-center
              text-gray-400
            ">

                            <div className="text-4xl mb-3">
                                👤
                            </div>

                            <p className="font-medium">
                                İstifadəçi tapılmadı
                            </p>

                            <p className="text-sm mt-1">
                                Seçilmiş filtrlərə uyğun tələbə yoxdur.
                            </p>

                        </div>

                    ) : (

                        <div className="overflow-x-auto">

                            <table className="w-full">

                                <thead>

                                    <tr className="
                    border-b
                    border-gray-100
                    text-left
                    text-sm
                    text-gray-500
                  ">

                                        <th className="px-6 py-4 font-medium">
                                            İstifadəçi
                                        </th>

                                        <th className="px-6 py-4 font-medium">
                                            Universitet
                                        </th>

                                        <th className="px-6 py-4 font-medium">
                                            Kurs
                                        </th>

                                        <th className="px-6 py-4 font-medium">
                                            Təsdiq
                                        </th>

                                        <th className="px-6 py-4 font-medium">
                                            Hesab
                                        </th>

                                        <th className="px-6 py-4 font-medium text-right">
                                            Əməliyyat
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {filteredUsers.map(
                                        (user) => {

                                            const isUpdating =
                                                updatingId ===
                                                user._id;

                                            return (

                                                <tr
                                                    key={user._id}
                                                    className="
                            border-b
                            border-gray-50
                            hover:bg-gray-50
                            transition
                          "
                                                >

                                                    {/* USER */}

                                                    <td className="px-6 py-4">

                                                        <div>

                                                            <p className="font-semibold text-gray-800">
                                                                {user.name}{" "}
                                                                {user.surname}
                                                            </p>

                                                            <p className="text-sm text-gray-500 mt-1">
                                                                {user.email}
                                                            </p>

                                                        </div>

                                                    </td>


                                                    {/* UNIVERSITY */}

                                                    <td className="px-6 py-4">

                                                        <div>

                                                            <p className="text-sm text-gray-700">
                                                                {user.student?.university ||
                                                                    "—"}
                                                            </p>

                                                            <p className="text-xs text-gray-400 mt-1">
                                                                {user.student?.specialization ||
                                                                    "—"}
                                                            </p>

                                                        </div>

                                                    </td>


                                                    {/* COURSE */}

                                                    <td className="px-6 py-4">

                                                        <span className="text-sm text-gray-700">
                                                            {user.student?.course
                                                                ? `${user.student.course}-ci kurs`
                                                                : "—"}
                                                        </span>

                                                    </td>


                                                    {/* VERIFICATION */}

                                                    <td className="px-6 py-4">

                                                        <CBadge
                                                            color={getVerificationColor(
                                                                user.verificationStatus
                                                            )}
                                                            className="px-3 py-2"
                                                        >
                                                            {getVerificationLabel(
                                                                user.verificationStatus
                                                            )}
                                                        </CBadge>

                                                    </td>


                                                    {/* ACCOUNT STATUS */}

                                                    <td className="px-6 py-4">

                                                        <CBadge
                                                            color={getStatusColor(
                                                                user.status
                                                            )}
                                                            className="px-3 py-2"
                                                        >
                                                            {getStatusLabel(
                                                                user.status
                                                            )}
                                                        </CBadge>

                                                    </td>


                                                    {/* ACTIONS */}

                                                    <td className="px-6 py-4">

                                                        <div className="
                              flex
                              flex-wrap
                              justify-end
                              gap-2
                            ">

                                                            {/* VERIFY */}

                                                            {user.verificationStatus !==
                                                                "verified" && (

                                                                    <CButton
                                                                        color="success"
                                                                        size="sm"
                                                                        className="rounded-lg"
                                                                        disabled={
                                                                            isUpdating
                                                                        }
                                                                        onClick={() =>
                                                                            handleVerificationChange(
                                                                                user,
                                                                                "verified"
                                                                            )
                                                                        }
                                                                    >
                                                                        {isUpdating
                                                                            ? "..."
                                                                            : "✓ Təsdiqlə"}
                                                                    </CButton>

                                                                )}


                                                            {/* REJECT */}

                                                            {user.verificationStatus !==
                                                                "rejected" && (

                                                                    <CButton
                                                                        color="danger"
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="rounded-lg"
                                                                        disabled={
                                                                            isUpdating
                                                                        }
                                                                        onClick={() =>
                                                                            handleVerificationChange(
                                                                                user,
                                                                                "rejected"
                                                                            )
                                                                        }
                                                                    >
                                                                        {isUpdating
                                                                            ? "..."
                                                                            : "✕ Rədd et"}
                                                                    </CButton>

                                                                )}


                                                            {/* RESET TO PENDING */}

                                                            {user.verificationStatus !==
                                                                "pending" && (

                                                                    <CButton
                                                                        color="warning"
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="rounded-lg"
                                                                        disabled={
                                                                            isUpdating
                                                                        }
                                                                        onClick={() =>
                                                                            handleVerificationChange(
                                                                                user,
                                                                                "pending"
                                                                            )
                                                                        }
                                                                    >
                                                                        ↺ Gözləməyə qaytar
                                                                    </CButton>

                                                                )}


                                                            {/* ACTIVATE */}

                                                            {user.status ===
                                                                "inactive" && (

                                                                    <CButton
                                                                        color="primary"
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="rounded-lg"
                                                                        disabled={
                                                                            isUpdating
                                                                        }
                                                                        onClick={() =>
                                                                            handleAccountStatusChange(
                                                                                user,
                                                                                "active"
                                                                            )
                                                                        }
                                                                    >
                                                                        Aktiv et
                                                                    </CButton>

                                                                )}


                                                            {/* DEACTIVATE */}

                                                            {user.status ===
                                                                "active" && (

                                                                    <CButton
                                                                        color="secondary"
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="rounded-lg"
                                                                        disabled={
                                                                            isUpdating
                                                                        }
                                                                        onClick={() =>
                                                                            handleAccountStatusChange(
                                                                                user,
                                                                                "inactive"
                                                                            )
                                                                        }
                                                                    >
                                                                        Deaktiv et
                                                                    </CButton>

                                                                )}

                                                        </div>

                                                    </td>

                                                </tr>

                                            );

                                        }
                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </CCardBody>

            </CCard>

        </div>

    );

};


export default UserStatus;