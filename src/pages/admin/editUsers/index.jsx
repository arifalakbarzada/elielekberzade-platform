import React, { useEffect, useState } from "react";

import {
  CButton,
  CCard,
  CCardBody,
  CForm,
  CFormInput,
  CFormSelect
} from "@coreui/react";

import "@coreui/coreui/dist/css/coreui.min.css";

import { useSelector } from "react-redux";
import Swal from "sweetalert2";

import {
  getUsers,
  updateUser,
  deleteUser
} from "../../../services/base.js";

// =========================
// COMPONENT
// =========================

const Users = () => {
  // =========================
  // REDUX
  // =========================

  const token = useSelector(
    (state) => state.auth.token
  );

  // =========================
  // USERS
  // =========================

  const [users, setUsers] = useState([]);

  const [selectedUserId, setSelectedUserId] =
    useState("");

  const [loading, setLoading] = useState(false);

  const [isEditing, setIsEditing] =
    useState(false);

  const [saving, setSaving] = useState(false);

  const [editData, setEditData] = useState({
    name: "",
    surname: "",
    email: "",
    password: "",
    status: "active",
    verificationStatus: "pending",
    student: {
      phone: "",
      university: "",
      specialization: "",
      course: "",
      isGraduated: false
    }
  });

  // =========================
  // FILTERS
  // =========================

  const [search, setSearch] = useState("");

  const [roleFilter, setRoleFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  // =========================
  // LOAD USERS
  // =========================

  const loadUsers = async () => {
    if (!token) {
      return;
    }

    try {
      setLoading(true);

      const data = await getUsers({
        search,
        role: roleFilter,
        status: statusFilter,
        token
      });

      setUsers(data.users || []);
    } catch (error) {
      console.error(
        "Users loading error:",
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

  // =========================
  // USE EFFECT
  // =========================

  useEffect(() => {
    loadUsers();
  }, [
    token,
    search,
    roleFilter,
    statusFilter
  ]);

  // =========================
  // SELECTED USER
  // =========================

  const selectedUser =
    users.find(
      (user) =>
        user._id === selectedUserId
    ) || null;

  // =========================
  // EDIT DATA FROM USER
  // =========================

  const buildEditData = (user) => ({
    name: user.name || "",
    surname: user.surname || "",
    email: user.email || "",
    password: "",
    status: user.status || "active",
    verificationStatus:
      user.verificationStatus || "pending",
    student: {
      phone:
        user.student?.phone || "",
      university:
        user.student?.university || "",
      specialization:
        user.student?.specialization || "",
      course:
        user.student?.course || "",
      isGraduated:
        user.student?.isGraduated || false
    }
  });

  // =========================
  // SELECT USER
  // =========================

  const handleUserChange = (e) => {
    const id = e.target.value;

    setSelectedUserId(id);
    setIsEditing(false);

    const user = users.find(
      (item) => item._id === id
    );

    if (!user) {
      return;
    }

    setEditData(
      buildEditData(user)
    );
  };

  // =========================
  // EDIT
  // =========================

  const handleEdit = () => {
    if (!selectedUser) {
      Swal.fire({
        icon: "warning",
        title: "İstifadəçi seçilməyib",
        text:
          "Zəhmət olmasa əvvəlcə istifadəçi seçin."
      });

      return;
    }

    setEditData(
      buildEditData(selectedUser)
    );

    setIsEditing(true);
  };

  // =========================
  // CANCEL EDIT
  // =========================

  const handleCancelEdit = () => {
    if (!selectedUser) {
      return;
    }

    setEditData(
      buildEditData(selectedUser)
    );

    setIsEditing(false);
  };

  // =========================
  // DELETE / DEACTIVATE
  // =========================

  const handleDelete = async () => {
    if (!selectedUser) {
      Swal.fire({
        icon: "warning",
        title: "İstifadəçi seçilməyib",
        text:
          "Zəhmət olmasa əvvəlcə istifadəçi seçin."
      });

      return;
    }

    const result = await Swal.fire({
      icon: "warning",
      title:
        "İstifadəçini deaktiv etmək istəyirsiniz?",
      text:
        `${selectedUser.name} ${selectedUser.surname} deaktiv ediləcək.`,
      showCancelButton: true,
      confirmButtonText:
        "Bəli, deaktiv et",
      cancelButtonText: "Ləğv et"
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      setLoading(true);

      const data = await deleteUser(
        selectedUser._id,
        token
      );

      await Swal.fire({
        icon: "success",
        title: "Uğur",
        text:
          data.message ||
          "İstifadəçi uğurla deaktiv edildi."
      });

      setSelectedUserId("");
      setIsEditing(false);

      await loadUsers();
    } catch (error) {
      console.error(
        "Delete user error:",
        error
      );

      Swal.fire({
        icon: "error",
        title: "Xəta",
        text:
          error.response?.data?.message ||
          "İstifadəçi deaktiv edilərkən xəta baş verdi."
      });
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // SAVE EDIT
  // =========================

  const handleSave = async () => {
    if (!selectedUser) {
      return;
    }

    // =========================
    // COMMON VALIDATION
    // =========================

    if (
      !editData.name.trim() ||
      !editData.surname.trim() ||
      !editData.email.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Məlumatlar tam deyil",
        text:
          "Ad, soyad və email boş ola bilməz."
      });

      return;
    }

    // =========================
    // STUDENT VALIDATION
    // =========================

    if (selectedUser.role === "student") {
      const student = editData.student;

      const missingFields = [];

      if (!student.phone?.trim()) {
        missingFields.push("Telefon");
      }

      if (!student.university?.trim()) {
        missingFields.push("Universitet");
      }

      if (!student.specialization?.trim()) {
        missingFields.push("İxtisas");
      }

      if (!student.course) {
        missingFields.push("Kurs");
      }

      const numericCourse =
        Number(student.course);

      if (
        !Number.isInteger(numericCourse) ||
        numericCourse < 1 ||
        numericCourse > 6
      ) {
        Swal.fire({
          icon: "warning",
          title: "Yanlış kurs",
          text:
            "Kurs 1 ilə 6 arasında olmalıdır."
        });

        return;
      }

      if (missingFields.length > 0) {
        Swal.fire({
          icon: "warning",
          title: "Məlumatlar tam deyil",
          html: `
            <div style="text-align:left">
              <p>Aşağıdakı məlumatları yoxlayın:</p>
              <ul>
                ${missingFields
                  .map(
                    (field) =>
                      `<li>• ${field}</li>`
                  )
                  .join("")}
              </ul>
            </div>
          `
        });

        return;
      }
    }

    // =========================
    // PASSWORD VALIDATION
    // =========================

    if (
      editData.password.trim() &&
      editData.password.trim().length < 6
    ) {
      Swal.fire({
        icon: "warning",
        title: "Yanlış şifrə",
        text:
          "Yeni şifrə ən azı 6 simvoldan ibarət olmalıdır."
      });

      return;
    }

    // =========================
    // CONFIRM
    // =========================

    const result = await Swal.fire({
      icon: "question",
      title:
        "Dəyişiklikləri yadda saxlamaq istəyirsiniz?",
      text:
        `${editData.name} ${editData.surname} məlumatları yenilənəcək.`,
      showCancelButton: true,
      confirmButtonText:
        "Bəli, yadda saxla",
      cancelButtonText: "Ləğv et"
    });

    if (!result.isConfirmed) {
      return;
    }

    // =========================
    // PAYLOAD
    // =========================

    const payload = {
      name: editData.name.trim(),
      surname: editData.surname.trim(),
      email: editData.email.trim(),
      status: editData.status,
      verificationStatus:
        editData.verificationStatus,

      ...(editData.password.trim()
        ? {
            password:
              editData.password.trim()
          }
        : {})
    };

    if (selectedUser.role === "student") {
      payload.student = {
        phone:
          editData.student.phone.trim(),

        university:
          editData.student.university.trim(),

        specialization:
          editData.student.specialization.trim(),

        course:
          Number(editData.student.course),

        isGraduated:
          editData.student.isGraduated
      };
    }

    // =========================
    // SAVE
    // =========================

    try {
      setSaving(true);

      const data = await updateUser(
        selectedUser._id,
        payload,
        token
      );

      await Swal.fire({
        icon: "success",
        title: "Uğurlu",
        text:
          data.message ||
          "İstifadəçi uğurla yeniləndi."
      });

      setIsEditing(false);

      setEditData({
        name: "",
        surname: "",
        email: "",
        password: "",
        status: "active",
        verificationStatus: "pending",
        student: {
          phone: "",
          university: "",
          specialization: "",
          course: "",
          isGraduated: false
        }
      });

      await loadUsers();
    } catch (error) {
      console.error(
        "Update user error:",
        error
      );

      Swal.fire({
        icon: "error",
        title: "Xəta",
        text:
          error.response?.data?.message ||
          "İstifadəçi yenilənərkən xəta baş verdi."
      });
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // VERIFICATION STATUS LABEL
  // =========================

  const getVerificationLabel = (
    verificationStatus
  ) => {
    switch (verificationStatus) {
      case "verified":
        return "Təsdiqlənib";

      case "rejected":
        return "Rədd edilib";

      case "pending":
      default:
        return "Gözləyir";
    }
  };

  // =========================
  // RENDER
  // =========================

  return (
    <div className="p-6">

      {/* =========================
          TITLE
      ========================= */}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          İstifadəçi idarəetməsi
        </h1>

        <p className="text-gray-500 mt-1">
          İstifadəçilərə baxın və idarə edin.
        </p>
      </div>

      {/* =========================
          FILTER CARD
      ========================= */}

      <CCard className="border-0 shadow-sm rounded-2xl mb-6">
        <CCardBody className="p-6">

          <CForm>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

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

              {/* ROLE */}

              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  İstifadəçi tipi
                </label>

                <CFormSelect
                  value={roleFilter}
                  onChange={(e) =>
                    setRoleFilter(e.target.value)
                  }
                  options={[
                    {
                      label:
                        "Bütün istifadəçilər",
                      value: ""
                    },
                    {
                      label: "Tələbə",
                      value: "student"
                    },
                    {
                      label: "Admin",
                      value: "admin"
                    }
                  ]}
                  className="
                    rounded-xl
                    border-gray-200
                    py-3
                  "
                />
              </div>

              {/* STATUS */}

              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Status
                </label>

                <CFormSelect
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value)
                  }
                  options={[
                    {
                      label:
                        "Bütün statuslar",
                      value: ""
                    },
                    {
                      label: "Aktiv",
                      value: "active"
                    },
                    {
                      label: "Deaktiv",
                      value: "inactive"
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
          </CForm>

        </CCardBody>
      </CCard>

      {/* =========================
          USER CARD
      ========================= */}

      <CCard className="border-0 shadow-sm rounded-2xl">

        <CCardBody className="p-6">

          {/* USER SELECT */}

          <div className="mb-6">

            <label className="block mb-2 font-medium text-gray-700">
              İstifadəçi seçin
            </label>

            <CFormSelect
              value={selectedUserId}
              onChange={handleUserChange}
              options={[
                {
                  label:
                    "İstifadəçi seçin",
                  value: ""
                },
                ...users.map((user) => ({
                  label:
                    `${user.name} ${user.surname} — ${user.email}`,
                  value: user._id
                }))
              ]}
              className="
                rounded-xl
                border-gray-200
                py-3
              "
            />

          </div>

          {/* LOADING */}

          {loading && (
            <div className="py-8 text-center text-gray-500">
              İstifadəçilər yüklənir...
            </div>
          )}

          {/* =========================
              USER DETAILS
          ========================= */}

          {!loading && selectedUser && (
            <div>

              {/* =========================
                  COMMON DATA
              ========================= */}

              <div className="mb-8">

                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Əsas məlumatlar
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* NAME */}

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Ad
                    </label>

                    <CFormInput
                      value={
                        isEditing
                          ? editData.name
                          : selectedUser.name || ""
                      }
                      readOnly={!isEditing}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          name: e.target.value
                        })
                      }
                      className={`
                        rounded-xl
                        border-gray-200
                        py-3
                        ${
                          !isEditing
                            ? "bg-gray-50"
                            : ""
                        }
                      `}
                    />
                  </div>

                  {/* SURNAME */}

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Soyad
                    </label>

                    <CFormInput
                      value={
                        isEditing
                          ? editData.surname
                          : selectedUser.surname || ""
                      }
                      readOnly={!isEditing}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          surname:
                            e.target.value
                        })
                      }
                      className={`
                        rounded-xl
                        border-gray-200
                        py-3
                        ${
                          !isEditing
                            ? "bg-gray-50"
                            : ""
                        }
                      `}
                    />
                  </div>

                  {/* EMAIL */}

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Email
                    </label>

                    <CFormInput
                      type="email"
                      value={
                        isEditing
                          ? editData.email
                          : selectedUser.email || ""
                      }
                      readOnly={!isEditing}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          email:
                            e.target.value
                        })
                      }
                      className={`
                        rounded-xl
                        border-gray-200
                        py-3
                        ${
                          !isEditing
                            ? "bg-gray-50"
                            : ""
                        }
                      `}
                    />
                  </div>

                  {/* PASSWORD */}

                  {isEditing && (
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        Yeni şifrə
                      </label>

                      <CFormInput
                        type="password"
                        placeholder="Dəyişdirmək istəmirsinizsə boş saxlayın"
                        value={
                          editData.password
                        }
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            password:
                              e.target.value
                          })
                        }
                        className="
                          rounded-xl
                          border-gray-200
                          py-3
                        "
                      />
                    </div>
                  )}

                  {/* ROLE */}

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      İstifadəçi tipi
                    </label>

                    <CFormInput
                      value={
                        selectedUser.role ===
                        "student"
                          ? "Tələbə"
                          : "Admin"
                      }
                      readOnly
                      className="
                        rounded-xl
                        border-gray-200
                        py-3
                        bg-gray-50
                      "
                    />
                  </div>

                  {/* STATUS */}

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Status
                    </label>

                    {isEditing ? (
                      <CFormSelect
                        value={
                          editData.status
                        }
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            status:
                              e.target.value
                          })
                        }
                        options={[
                          {
                            label: "Aktiv",
                            value: "active"
                          },
                          {
                            label: "Deaktiv",
                            value: "inactive"
                          }
                        ]}
                        className="
                          rounded-xl
                          border-gray-200
                          py-3
                        "
                      />
                    ) : (
                      <CFormInput
                        value={
                          selectedUser.status ===
                          "active"
                            ? "Aktiv"
                            : "Deaktiv"
                        }
                        readOnly
                        className="
                          rounded-xl
                          border-gray-200
                          py-3
                          bg-gray-50
                        "
                      />
                    )}
                  </div>

                  {/* VERIFICATION */}

                  {selectedUser.role ===
                    "student" && (
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        Təsdiq statusu
                      </label>

                      {isEditing ? (
                        <CFormSelect
                          value={
                            editData.verificationStatus
                          }
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              verificationStatus:
                                e.target.value
                            })
                          }
                          options={[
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
                      ) : (
                        <CFormInput
                          value={getVerificationLabel(
                            selectedUser.verificationStatus
                          )}
                          readOnly
                          className="
                            rounded-xl
                            border-gray-200
                            py-3
                            bg-gray-50
                          "
                        />
                      )}
                    </div>
                  )}

                </div>
              </div>

              {/* =========================
                  STUDENT
              ========================= */}

              {selectedUser.role ===
                "student" &&
                selectedUser.student && (
                  <div className="mb-8">

                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                      Tələbə məlumatları
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                      {/* PHONE */}

                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Telefon
                        </label>

                        <CFormInput
                          value={
                            isEditing
                              ? editData.student
                                  .phone
                              : selectedUser
                                  .student
                                  .phone || ""
                          }
                          readOnly={!isEditing}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              student: {
                                ...editData.student,
                                phone:
                                  e.target.value
                              }
                            })
                          }
                          className={`
                            rounded-xl
                            border-gray-200
                            py-3
                            ${
                              !isEditing
                                ? "bg-gray-50"
                                : ""
                            }
                          `}
                        />
                      </div>

                      {/* UNIVERSITY */}

                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Universitet
                        </label>

                        <CFormInput
                          value={
                            isEditing
                              ? editData.student
                                  .university
                              : selectedUser
                                  .student
                                  .university ||
                                ""
                          }
                          readOnly={!isEditing}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              student: {
                                ...editData.student,
                                university:
                                  e.target.value
                              }
                            })
                          }
                          className={`
                            rounded-xl
                            border-gray-200
                            py-3
                            ${
                              !isEditing
                                ? "bg-gray-50"
                                : ""
                            }
                          `}
                        />
                      </div>

                      {/* SPECIALIZATION */}

                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          İxtisas
                        </label>

                        <CFormInput
                          value={
                            isEditing
                              ? editData.student
                                  .specialization
                              : selectedUser
                                  .student
                                  .specialization ||
                                ""
                          }
                          readOnly={!isEditing}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              student: {
                                ...editData.student,
                                specialization:
                                  e.target.value
                              }
                            })
                          }
                          className={`
                            rounded-xl
                            border-gray-200
                            py-3
                            ${
                              !isEditing
                                ? "bg-gray-50"
                                : ""
                            }
                          `}
                        />
                      </div>

                      {/* COURSE */}

                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Kurs
                        </label>

                        {isEditing ? (
                          <CFormSelect
                            value={
                              editData.student
                                .course
                            }
                            onChange={(e) =>
                              setEditData({
                                ...editData,
                                student: {
                                  ...editData.student,
                                  course:
                                    e.target.value
                                }
                              })
                            }
                            options={[
                              {
                                label:
                                  "Kurs seçin",
                                value: ""
                              },
                              {
                                label:
                                  "1-ci kurs",
                                value: "1"
                              },
                              {
                                label:
                                  "2-ci kurs",
                                value: "2"
                              },
                              {
                                label:
                                  "3-cü kurs",
                                value: "3"
                              },
                              {
                                label:
                                  "4-cü kurs",
                                value: "4"
                              },
                              {
                                label:
                                  "5-ci kurs",
                                value: "5"
                              },
                              {
                                label:
                                  "6-cı kurs",
                                value: "6"
                              }
                            ]}
                            className="
                              rounded-xl
                              border-gray-200
                              py-3
                            "
                          />
                        ) : (
                          <CFormInput
                            value={
                              selectedUser
                                .student
                                .course || ""
                            }
                            readOnly
                            className="
                              rounded-xl
                              border-gray-200
                              py-3
                              bg-gray-50
                            "
                          />
                        )}
                      </div>

                      {/* GRADUATED */}

                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Məzun statusu
                        </label>

                        {isEditing ? (
                          <label className="
                            flex
                            items-center
                            gap-3
                            border
                            border-gray-200
                            rounded-xl
                            px-4
                            py-3
                            cursor-pointer
                          ">
                            <input
                              type="checkbox"
                              checked={
                                editData.student
                                  .isGraduated
                              }
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  student: {
                                    ...editData.student,
                                    isGraduated:
                                      e.target
                                        .checked
                                  }
                                })
                              }
                              className="
                                w-5
                                h-5
                              "
                            />

                            <span className="font-medium text-gray-700">
                              Məzun olub
                            </span>
                          </label>
                        ) : (
                          <CFormInput
                            value={
                              selectedUser
                                .student
                                .isGraduated
                                ? "Bəli"
                                : "Xeyr"
                            }
                            readOnly
                            className="
                              rounded-xl
                              border-gray-200
                              py-3
                              bg-gray-50
                            "
                          />
                        )}
                      </div>

                    </div>
                  </div>
                )}

              {/* =========================
                  ACTIONS
              ========================= */}

              <div className="
                flex
                flex-col
                sm:flex-row
                gap-3
                pt-6
                border-t
                border-gray-100
              ">

                {isEditing ? (
                  <>
                    <CButton
                      color="success"
                      className="
                        px-6
                        py-3
                        rounded-xl
                      "
                      onClick={handleSave}
                      disabled={saving}
                    >
                      {saving
                        ? "Yadda saxlanılır..."
                        : "💾 Yadda saxla"}
                    </CButton>

                    <CButton
                      color="secondary"
                      className="
                        px-6
                        py-3
                        rounded-xl
                      "
                      onClick={
                        handleCancelEdit
                      }
                      disabled={saving}
                    >
                      ❌ Ləğv et
                    </CButton>
                  </>
                ) : (
                  <>
                    <CButton
                      color="primary"
                      className="
                        px-6
                        py-3
                        rounded-xl
                      "
                      onClick={handleEdit}
                    >
                      ✏️ Redaktə et
                    </CButton>

                    <CButton
                      color="danger"
                      className="
                        px-6
                        py-3
                        rounded-xl
                      "
                      onClick={handleDelete}
                      disabled={
                        selectedUser.status ===
                        "inactive"
                      }
                    >
                      🗑️ Deaktiv et
                    </CButton>
                  </>
                )}

              </div>

            </div>
          )}

          {/* =========================
              NO USER
          ========================= */}

          {!loading &&
            !selectedUser && (
              <div className="
                py-12
                text-center
                text-gray-400
              ">

                <div className="text-4xl mb-3">
                  👤
                </div>

                <p>
                  İstifadəçi seçdikdən sonra
                  məlumatlar burada görünəcək.
                </p>

              </div>
            )}

        </CCardBody>
      </CCard>
    </div>
  );
};

export default Users;