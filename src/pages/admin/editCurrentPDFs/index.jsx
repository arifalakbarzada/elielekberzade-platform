import React, { useEffect, useState } from "react";

import {
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CContainer,
    CForm,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CRow,
    CSpinner,
    CAlert
} from "@coreui/react";

import Swal from "sweetalert2";
import { useSelector } from "react-redux";

import {
    getPDFs,
    updatePdf
} from "../../../services/base";


const subjects = [
    "Məntiq",
    "İnformatika",
    "İngilis dili",
    "Rus dili"
];


const accessTypes = [
    {
        value: "public",
        label: "Public"
    },
    {
        value: "private",
        label: "Private"
    }
];


const categories = [
    "Test kitabı",
    "Dərs vəsaiti",
    "Mövzu",
    "Sınaq",
    "Digər"
];


const EditPDF = () => {

    const token = useSelector(
        (state) => state.auth.token
    );

    const [materials, setMaterials] = useState([]);

    const [search, setSearch] = useState("");
    const [subjectFilter, setSubjectFilter] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [accessFilter, setAccessFilter] = useState("");

    const [selectedId, setSelectedId] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        subject: "",
        access: "public"
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedThumbnail, setSelectedThumbnail] = useState(null);

    const [currentThumbnailUrl, setCurrentThumbnailUrl] = useState("");


    const fetchMaterials = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await getPDFs(token);

            setMaterials(
                response.pdfs || []
            );

        } catch (error) {

            console.error(
                "Material fetching error:",
                error
            );

            setError(
                "Materiallar yüklənərkən xəta baş verdi."
            );

        } finally {

            setLoading(false);

        }
    };


    useEffect(() => {

        fetchMaterials();

    }, []);


    const filteredMaterials = materials.filter(
        (material) => {

            const searchMatch =
                material.title
                    ?.toLowerCase()
                    .includes(
                        search.toLowerCase()
                    ) ||
                material.description
                    ?.toLowerCase()
                    .includes(
                        search.toLowerCase()
                    );

            const subjectMatch =
                !subjectFilter ||
                material.subject === subjectFilter;

            const categoryMatch =
                !categoryFilter ||
                material.category === categoryFilter;

            const accessMatch =
                !accessFilter ||
                material.access === accessFilter;

            return (
                searchMatch &&
                subjectMatch &&
                categoryMatch &&
                accessMatch
            );
        }
    );


    const handleSelectMaterial = (event) => {

        const id = event.target.value;

        setSelectedId(id);

        setError("");

        setSelectedFile(null);
        setSelectedThumbnail(null);


        if (!id) {

            setFormData({
                title: "",
                description: "",
                category: "",
                subject: "",
                access: "public"
            });

            setCurrentThumbnailUrl("");

            return;
        }


        const selectedMaterial =
            materials.find(
                (material) =>
                    material._id === id
            );


        if (!selectedMaterial) {
            return;
        }


        setFormData({
            title:
                selectedMaterial.title || "",

            description:
                selectedMaterial.description || "",

            category:
                selectedMaterial.category || "",

            subject:
                selectedMaterial.subject || "",

            access:
                selectedMaterial.access || "public"
        });


        setCurrentThumbnailUrl(
            selectedMaterial.thumbnailUrl || ""
        );
    };


    const handleChange = (event) => {

        const {
            name,
            value
        } = event.target;


        setFormData(
            (previous) => ({
                ...previous,
                [name]: value
            })
        );
    };


    const handleFileChange = (event) => {

        setSelectedFile(
            event.target.files[0] || null
        );
    };


    const handleThumbnailChange = (event) => {

        const file =
            event.target.files[0] || null;

        setSelectedThumbnail(file);
    };


    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");


        if (!selectedId) {

            setError(
                "Əvvəlcə material seçin."
            );

            return;
        }


        if (!formData.title.trim()) {

            setError(
                "Başlıq boş ola bilməz."
            );

            return;
        }


        if (!formData.category.trim()) {

            setError(
                "Kateqoriya boş ola bilməz."
            );

            return;
        }


        if (!formData.subject) {

            setError(
                "Fənn seçilməlidir."
            );

            return;
        }


        try {

            setSaving(true);


            await updatePdf(
                selectedId,
                {
                    title:
                        formData.title,

                    description:
                        formData.description,

                    category:
                        formData.category,

                    subject:
                        formData.subject,

                    access:
                        formData.access,

                    file:
                        selectedFile,

                    thumbnail:
                        selectedThumbnail
                },
                token
            );


            await Swal.fire({
                icon: "success",
                title: "Uğurlu!",
                text:
                    "Material uğurla yeniləndi.",
                confirmButtonText: "OK"
            });


            await fetchMaterials();


            setSelectedFile(null);
            setSelectedThumbnail(null);

        } catch (error) {

            console.error(
                "Material update error:",
                error
            );


            const message =
                error?.response?.data?.message ||
                "Material yenilənərkən xəta baş verdi.";


            setError(message);

        } finally {

            setSaving(false);

        }
    };


    if (loading) {

        return (
            <div className="d-flex justify-content-center align-items-center py-5">

                <CSpinner />

            </div>
        );
    }


    return (

        <CContainer className="py-4">

            <div className="mb-4">

                <CCard>

                    <CCardHeader>
                        <strong>
                            Material axtarışı və filter
                        </strong>
                    </CCardHeader>

                    <CCardBody>

                        <CRow className="g-3">

                            <CCol
                                xs={12}
                                md={6}
                                lg={4}
                            >

                                <CFormLabel>
                                    Material axtar
                                </CFormLabel>

                                <CFormInput
                                    type="text"
                                    placeholder="Başlıq və ya açıqlama..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(
                                            e.target.value
                                        )
                                    }
                                />

                            </CCol>


                            <CCol
                                xs={12}
                                md={6}
                                lg={3}
                            >

                                <CFormLabel>
                                    Fənn
                                </CFormLabel>

                                <CFormSelect
                                    value={subjectFilter}
                                    onChange={(e) =>
                                        setSubjectFilter(
                                            e.target.value
                                        )
                                    }
                                >

                                    <option value="">
                                        Bütün fənlər
                                    </option>

                                    {subjects.map(
                                        (subject) => (
                                            <option
                                                key={subject}
                                                value={subject}
                                            >
                                                {subject}
                                            </option>
                                        )
                                    )}

                                </CFormSelect>

                            </CCol>


                            <CCol
                                xs={12}
                                md={6}
                                lg={3}
                            >

                                <CFormLabel>
                                    Kateqoriya
                                </CFormLabel>

                                <CFormSelect
                                    value={categoryFilter}
                                    onChange={(e) =>
                                        setCategoryFilter(
                                            e.target.value
                                        )
                                    }
                                >

                                    <option value="">
                                        Bütün kateqoriyalar
                                    </option>

                                    {[
                                        ...new Set(
                                            materials
                                                .map(
                                                    (material) =>
                                                        material.category
                                                )
                                                .filter(Boolean)
                                        )
                                    ].map(
                                        (category) => (
                                            <option
                                                key={category}
                                                value={category}
                                            >
                                                {category}
                                            </option>
                                        )
                                    )}

                                </CFormSelect>

                            </CCol>


                            <CCol
                                xs={12}
                                md={6}
                                lg={2}
                            >

                                <CFormLabel>
                                    Access
                                </CFormLabel>

                                <CFormSelect
                                    value={accessFilter}
                                    onChange={(e) =>
                                        setAccessFilter(
                                            e.target.value
                                        )
                                    }
                                >

                                    <option value="">
                                        Hamısı
                                    </option>

                                    <option value="public">
                                        Public
                                    </option>

                                    <option value="private">
                                        Private
                                    </option>

                                </CFormSelect>

                            </CCol>

                        </CRow>


                        <div className="mt-3 text-muted">

                            {filteredMaterials.length} material tapıldı

                        </div>

                    </CCardBody>

                </CCard>

            </div>


            <CRow className="justify-content-center">

                <CCol
                    xs={12}
                    md={10}
                    lg={8}
                >

                    <CCard>

                        <CCardHeader>
                            <strong>
                                Material redaktə et
                            </strong>
                        </CCardHeader>


                        <CCardBody>

                            {error && (
                                <CAlert
                                    color="danger"
                                    className="mb-4"
                                >
                                    {error}
                                </CAlert>
                            )}


                            <CForm
                                onSubmit={handleSubmit}
                            >

                                <div className="mb-4">

                                    <CFormLabel>
                                        Material seç
                                    </CFormLabel>

                                    <CFormSelect
                                        value={selectedId}
                                        onChange={
                                            handleSelectMaterial
                                        }
                                    >

                                        <option value="">
                                            Material seçin
                                        </option>

                                        {filteredMaterials.map(
                                            (material) => (
                                                <option
                                                    key={
                                                        material._id
                                                    }
                                                    value={
                                                        material._id
                                                    }
                                                >
                                                    {
                                                        material.title
                                                    }
                                                </option>
                                            )
                                        )}

                                    </CFormSelect>

                                </div>


                                <div className="mb-3">

                                    <CFormLabel>
                                        Başlıq
                                    </CFormLabel>

                                    <CFormInput
                                        type="text"
                                        name="title"
                                        value={
                                            formData.title
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="Material başlığı"
                                    />

                                </div>


                                <div className="mb-3">

                                    <CFormLabel>
                                        Açıqlama
                                    </CFormLabel>

                                    <CFormInput
                                        type="text"
                                        name="description"
                                        value={
                                            formData.description
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="Material açıqlaması"
                                    />

                                </div>


                                <div className="mb-3">

                                    <CFormLabel>
                                        Kateqoriya
                                    </CFormLabel>

                                    <CFormSelect
                                        name="category"
                                        value={
                                            formData.category
                                        }
                                        onChange={
                                            handleChange
                                        }
                                    >

                                        <option value="">
                                            Kateqoriya seçin
                                        </option>

                                        {categories.map(
                                            (category) => (
                                                <option
                                                    key={
                                                        category
                                                    }
                                                    value={
                                                        category
                                                    }
                                                >
                                                    {
                                                        category
                                                    }
                                                </option>
                                            )
                                        )}

                                    </CFormSelect>

                                </div>


                                <div className="mb-3">

                                    <CFormLabel>
                                        Fənn
                                    </CFormLabel>

                                    <CFormSelect
                                        name="subject"
                                        value={
                                            formData.subject
                                        }
                                        onChange={
                                            handleChange
                                        }
                                    >

                                        <option value="">
                                            Fənn seçin
                                        </option>

                                        {subjects.map(
                                            (subject) => (
                                                <option
                                                    key={
                                                        subject
                                                    }
                                                    value={
                                                        subject
                                                    }
                                                >
                                                    {subject}
                                                </option>
                                            )
                                        )}

                                    </CFormSelect>

                                </div>


                                <div className="mb-4">

                                    <CFormLabel>
                                        Giriş tipi
                                    </CFormLabel>

                                    <CFormSelect
                                        name="access"
                                        value={
                                            formData.access
                                        }
                                        onChange={
                                            handleChange
                                        }
                                    >

                                        {accessTypes.map(
                                            (item) => (
                                                <option
                                                    key={
                                                        item.value
                                                    }
                                                    value={
                                                        item.value
                                                    }
                                                >
                                                    {
                                                        item.label
                                                    }
                                                </option>
                                            )
                                        )}

                                    </CFormSelect>

                                </div>


                                <div className="mb-4">

                                    <CFormLabel>
                                        Mövcud thumbnail
                                    </CFormLabel>

                                    {currentThumbnailUrl ? (
                                        <div className="mb-3">

                                            <img
                                                src={
                                                    currentThumbnailUrl
                                                }
                                                alt={
                                                    formData.title ||
                                                    "PDF thumbnail"
                                                }
                                                className="img-fluid rounded border"
                                                style={{
                                                    maxHeight:
                                                        "220px",
                                                    objectFit:
                                                        "cover"
                                                }}
                                            />

                                        </div>
                                    ) : (
                                        <div className="text-muted mb-3">
                                            Bu material üçün thumbnail yoxdur.
                                        </div>
                                    )}

                                    <CFormLabel>
                                        Yeni thumbnail
                                    </CFormLabel>

                                    <CFormInput
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={
                                            handleThumbnailChange
                                        }
                                    />

                                    {selectedThumbnail && (
                                        <small className="text-muted d-block mt-2">
                                            Yeni thumbnail:{" "}
                                            {
                                                selectedThumbnail.name
                                            }
                                        </small>
                                    )}

                                </div>


                                <div className="mb-4">

                                    <CFormLabel>
                                        PDF faylı
                                    </CFormLabel>

                                    <CFormInput
                                        type="file"
                                        accept="application/pdf"
                                        onChange={
                                            handleFileChange
                                        }
                                    />

                                    {selectedFile && (
                                        <small className="text-muted d-block mt-2">
                                            Yeni fayl:{" "}
                                            {
                                                selectedFile.name
                                            }
                                        </small>
                                    )}

                                </div>


                                <div className="d-flex justify-content-end">

                                    <CButton
                                        type="submit"
                                        color="primary"
                                        disabled={
                                            saving ||
                                            !selectedId
                                        }
                                    >

                                        {saving ? (
                                            <>
                                                <CSpinner
                                                    size="sm"
                                                    className="me-2"
                                                />

                                                Yadda saxlanılır...
                                            </>
                                        ) : (
                                            "Yadda saxla"
                                        )}

                                    </CButton>

                                </div>

                            </CForm>

                        </CCardBody>

                    </CCard>

                </CCol>

            </CRow>

        </CContainer>
    );
};


export default EditPDF;