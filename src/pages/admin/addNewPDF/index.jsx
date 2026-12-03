import React, { useRef, useState } from "react";

import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormTextarea
} from "@coreui/react";

import "@coreui/coreui/dist/css/coreui.min.css";

import { useSelector } from "react-redux";
import Swal from "sweetalert2";

import { uploadPdf } from "../../../services/base.js";


const subjects = [
  "Məntiq",
  "İnformatika",
  "İngilis dili",
  "Rus dili",
  "Riyaziyyat"
];


const categories = [
  "Test kitabı",
  "Dərs vəsaiti",
  "Mövzu",
  "Sınaq",
  "Dövlət qulluğu",
  "İxtisas seçimi",
  "Digər"
];


function AddNewPDF() {

  const token = useSelector(
    (state) => state.auth.token
  );

  const fileInputRef = useRef(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [access, setAccess] = useState("public");
  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(false);


  const handleFileChange = (event) => {

    const selectedFile = event.target.files[0];

    if (!selectedFile) {
      setFile(null);
      return;
    }


    // PDF yoxlaması
    const isPDF =
      selectedFile.type === "application/pdf" ||
      selectedFile.name
        .toLowerCase()
        .endsWith(".pdf");


    if (!isPDF) {

      Swal.fire({
        icon: "error",
        title: "Yanlış fayl",
        text: "Yalnız PDF fayllarına icazə verilir."
      });

      event.target.value = "";
      setFile(null);

      return;
    }


    // 150 MB limit
    const maxSize =
      150 * 1024 * 1024;


    if (selectedFile.size > maxSize) {

      Swal.fire({
        icon: "error",
        title: "Fayl çox böyükdür",
        text: "PDF faylının ölçüsü maksimum 150 MB ola bilər."
      });

      event.target.value = "";
      setFile(null);

      return;
    }


    setFile(selectedFile);
  };


  const handleSubmit = async (event) => {

    event.preventDefault();


    if (!title.trim()) {

      Swal.fire({
        icon: "warning",
        title: "Başlıq daxil edin",
        text: "PDF üçün başlıq yazmalısınız."
      });

      return;
    }


    if (!category) {

      Swal.fire({
        icon: "warning",
        title: "Kateqoriya seçin",
        text: "PDF üçün kateqoriya seçməlisiniz."
      });

      return;
    }


    if (!subject) {

      Swal.fire({
        icon: "warning",
        title: "Fənn seçin",
        text: "PDF üçün fənn seçməlisiniz."
      });

      return;
    }


    if (!file) {

      Swal.fire({
        icon: "warning",
        title: "PDF seçin",
        text: "Yükləmək üçün PDF faylı seçməlisiniz."
      });

      return;
    }


    try {

      setLoading(true);


      await uploadPdf({
        title,
        description,
        category,
        subject,
        access,
        file,
        token
      });


      await Swal.fire({
        icon: "success",
        title: "Uğurlu!",
        text: "PDF uğurla yükləndi.",
        confirmButtonText: "Tamam"
      });


      // Formu təmizlə
      setTitle("");
      setDescription("");
      setCategory("");
      setSubject("");
      setAccess("public");
      setFile(null);


      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }


    } catch (error) {

      console.error(
        "PDF upload error:",
        error
      );


      const message =
        error.response?.data?.message ||
        "PDF yüklənərkən xəta baş verdi.";


      Swal.fire({
        icon: "error",
        title: "Xəta",
        text: message
      });

    } finally {

      setLoading(false);
    }
  };


  return (
    <div className="container py-4">

      <div className="row justify-content-center">

        <div className="col-12 col-lg-8">

          <CCard>

            <CCardHeader>
              <h4 className="mb-0">
                Yeni PDF əlavə et
              </h4>
            </CCardHeader>


            <CCardBody>

              <CForm onSubmit={handleSubmit}>

                {/* TITLE */}
                <div className="mb-3">

                  <CFormLabel>
                    Başlıq
                  </CFormLabel>

                  <CFormInput
                    type="text"
                    placeholder="PDF başlığını daxil edin"
                    value={title}
                    onChange={(e) =>
                      setTitle(e.target.value)
                    }
                    disabled={loading}
                  />

                </div>


                {/* DESCRIPTION */}
                <div className="mb-3">

                  <CFormLabel>
                    Açıqlama
                  </CFormLabel>

                  <CFormTextarea
                    rows={4}
                    placeholder="PDF haqqında qısa məlumat"
                    value={description}
                    onChange={(e) =>
                      setDescription(e.target.value)
                    }
                    disabled={loading}
                  />

                </div>


                {/* CATEGORY */}
                <div className="mb-3">

                  <CFormLabel>
                    Kateqoriya
                  </CFormLabel>

                  <CFormSelect
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value)
                    }
                    disabled={loading}
                  >

                    <option value="">
                      Kateqoriya seçin
                    </option>

                    {categories.map((item) => (

                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>

                    ))}

                  </CFormSelect>

                </div>


                {/* SUBJECT */}
                <div className="mb-3">

                  <CFormLabel>
                    Fənn
                  </CFormLabel>

                  <CFormSelect
                    value={subject}
                    onChange={(e) =>
                      setSubject(e.target.value)
                    }
                    disabled={loading}
                  >

                    <option value="">
                      Fənn seçin
                    </option>

                    {subjects.map((item) => (

                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>

                    ))}

                  </CFormSelect>

                </div>


                {/* ACCESS */}
                <div className="mb-3">

                  <CFormLabel>
                    Giriş icazəsi
                  </CFormLabel>

                  <CFormSelect
                    value={access}
                    onChange={(e) =>
                      setAccess(e.target.value)
                    }
                    disabled={loading}
                  >

                    <option value="public">
                      Public
                    </option>

                    <option value="private">
                      Private
                    </option>

                  </CFormSelect>

                </div>


                {/* PDF FILE */}
                <div className="mb-4">

                  <CFormLabel>
                    PDF faylı
                  </CFormLabel>

                  <CFormInput
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileChange}
                    disabled={loading}
                  />

                  <div className="form-text">
                    Yalnız PDF faylı. Maksimum ölçü: 150 MB.
                  </div>


                  {file && (

                    <div className="mt-2 text-success">

                      Seçilmiş fayl:{" "}
                      <strong>
                        {file.name}
                      </strong>

                    </div>

                  )}

                </div>


                {/* SUBMIT */}
                <CButton
                  type="submit"
                  color="primary"
                  disabled={loading}
                >

                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                      />

                      PDF yüklənir...
                    </>
                  ) : (
                    "PDF yüklə"
                  )}

                </CButton>

              </CForm>

            </CCardBody>

          </CCard>

        </div>

      </div>

    </div>
  );
}


export default AddNewPDF;