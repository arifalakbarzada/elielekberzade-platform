import React, {
  useEffect,
  useState
} from "react";

import {
  Navigate,
  Route,
  Routes
} from "react-router-dom";

import {
  useDispatch,
  useSelector
} from "react-redux";

import Layout from "./layout";
import StudentLayout from "./layout/studentLayout";

import ShowPDFsAndVideos from "./pages/user";
import AddNewPDF from "./pages/admin/addNewPDF";
import Register from "./pages/user/register";
import EditPage from "./pages/admin/editCurrentPDFs";
import EditUsers from "./pages/admin/editUsers/index.jsx";
import Login from "./pages/login";

import {
  getMe
} from "./services/base.js";

import {
  loginSuccess
} from "./toolkit/slices/authSlice.js";

import Exams from "./pages/user/exams/index.jsx";

import ExamAnswers from "./pages/user/components/examAnswers/index.jsx";

import ExamResult from "./pages/user/components/examResult/index.jsx";

import ExamResults from "./pages/user/examResults/index.jsx";

import CreateExam from "./pages/admin/createExam/index.jsx";

import AdminExams from "./pages/admin/showExamsAdmin/index.jsx";

import QuestionManager from "./pages/admin/questionManager/index.jsx";

import EditExam from "./pages/admin/editExams/index.jsx";

import UserStatus from "./pages/admin/statusPanel/index.jsx";

import ShowVideos from "./pages/user/videos/index.jsx";

import StudentMain from "./pages/user/main/index.jsx";

import PdfOrder from "./pages/admin/pdfOrder/index.jsx";

import AdminNewVideo from "./pages/admin/adminNewVideo/index.jsx";

import AdminVideoOrder from "./pages/admin/adminVideoOrder/index.jsx";

import AdminVideoEdit from "./pages/admin/adminEdiTVideos/index.jsx";

import VideoPlayer from "./pages/user/components/videoPlayer/index.jsx";

import EditQuestion from "./pages/admin/editQuestion/index.jsx";


// ======================================
// ACTIVITY TRACKER
// ======================================

import useActivityTracker
  from "./hooks/userActivityTracker.js";
import Leaderboard from "./pages/user/leaderboard/index.jsx";
import Profile from "./pages/user/profile/index.jsx";
import ExamsOverview from "./pages/user/examOverview/index.jsx";
import About from "./pages/user/about/index.jsx";
import AdminExamOrder from "./pages/admin/adminExams/index.jsx";


function App() {

  const role =
    useSelector(
      (state) =>
        state.auth.user?.role
    );


  const token =
    useSelector(
      (state) =>
        state.auth.token
    );


  const [
    authLoading,
    setAuthLoading
  ] = useState(true);


  const dispatch =
    useDispatch();


  // ======================================
  // USER ACTIVITY TRACKING
  // ======================================

  useActivityTracker(
    token
  );


  // ======================================
  // LOAD LOGGED USER
  // ======================================

  useEffect(() => {

    const loadUser =
      async () => {

        const token =
          localStorage.getItem(
            "token"
          );


        if (!token) {

          setAuthLoading(
            false
          );

          return;
        }


        try {

          const userData =
            await getMe(
              token
            );


          dispatch(
            loginSuccess({
              token,

              user:
                userData.user
            })
          );

        } catch (
        error
        ) {

          console.error(
            "User məlumatları alınmadı:",
            error
          );


          localStorage.removeItem(
            "token"
          );

        } finally {

          setAuthLoading(
            false
          );
        }
      };


    loadUser();

  }, [
    dispatch
  ]);


  // ======================================
  // AUTH LOADING
  // ======================================

  if (
    authLoading
  ) {

    return (
      <div className="d-flex justify-content-center align-items-center vh-100">

        <div
          className="spinner-border"
          role="status"
        >

          <span className="visually-hidden">
            Loading...
          </span>

        </div>

      </div>
    );
  }


  return (
    <Routes>

      {/* =====================================
                LOGOUT / GUEST
            ===================================== */}

      {!role && (
        <Route
          path="/"
          element={
            <Layout />
          }
        >

          <Route
            index
            element={
              <Navigate
                to="/show"
                replace
              />
            }
          />


          <Route
            path="login"
            element={
              <Login />
            }
          />


          <Route
            path="show"
            element={
              <ShowPDFsAndVideos />
            }
          />


          <Route
            path="register"
            element={
              <Register />
            }
          />


          <Route
            path="*"
            element={
              <Navigate
                to="/show"
                replace
              />
            }
          />

        </Route>
      )}


      {/* =====================================
                ADMIN
            ===================================== */}

      {role ===
        "admin" && (
          <Route
            path="/"
            element={
              <Layout />
            }
          >

            <Route
              index
              element={
                <Navigate
                  to="/admin/show"
                  replace
                />
              }
            />


            <Route
              path="admin"
            >

              <Route
                index
                element={
                  <Navigate
                    to="show"
                    replace
                  />
                }
              />


              <Route
                path="new"
                element={
                  <AddNewPDF />
                }
              />


              <Route
                path="edit"
                element={
                  <EditPage />
                }
              />


              <Route
                path="questions/:id/edit"
                element={
                  <EditQuestion />
                }
              />


              <Route
                path="editUsers"
                element={
                  <EditUsers />
                }
              />


              <Route
                path="user-status"
                element={
                  <UserStatus />
                }
              />


              <Route
                path="create-exam"
                element={
                  <CreateExam />
                }
              />


              <Route
                path="video/new"
                element={
                  <AdminNewVideo />
                }
              />


              <Route
                path="exams"
                element={
                  <AdminExams />
                }
              />


              <Route
                path="show"
                element={
                  <ShowPDFsAndVideos />
                }
              />


              <Route
                path="pdf-order"
                element={
                  <PdfOrder />
                }
              />


              <Route
                path="exams/:examId/questions"
                element={
                  <QuestionManager />
                }
              />


              <Route
                path="exams/:id/edit"
                element={
                  <EditExam />
                }
              />


              <Route
                path="videos"
                element={
                  <ShowVideos />
                }
              />

              <Route
                path="profile"
                element={
                  <Profile />
                }
              />


              <Route
                path="video/order"
                element={
                  <AdminVideoOrder />
                }
              />


              <Route
                path="video/edit"
                element={
                  <AdminVideoEdit />
                }
              />


              <Route
                path="examOrder"
                element={<AdminExamOrder />}
              />

              
            </Route>





            <Route
              path="*"
              element={
                <Navigate
                  to="/admin/show"
                  replace
                />
              }
            />

          </Route>
        )}


      {/* =====================================
                STUDENT
            ===================================== */}

      {role ===
        "student" && (
          <Route
            path="/"
            element={
              <StudentLayout />
            }
          >

            <Route
              index
              element={
                <Navigate
                  to="/student"
                  replace
                />
              }
            />


            <Route
              path="student"
              element={
                <StudentMain />
              }
            />


            <Route
              path="show"
              element={
                <ShowPDFsAndVideos />
              }
            />

            <Route
              path="profile"
              element={
                <Profile />
              }
            />

            <Route
              path="leaderboard"
              element={
                <Leaderboard />
              }
            />


            <Route
              path="videos"
              element={
                <ShowVideos />
              }
            />

            <Route
              path="about"
              element={
                <About />
              }
            />

            <Route
              path="videos/:id"
              element={
                <VideoPlayer />
              }
            />


            <Route path="/exams" element={<ExamsOverview />} />

            <Route path="/exams/:examType" element={<Exams />} />



            <Route
              path="login"
              element={
                <Navigate
                  to="/student"
                  replace
                />
              }
            />


            <Route
              path="exam-answers/:token"
              element={
                <ExamAnswers />
              }
            />


            <Route
              path="exam-result/:resultId"
              element={
                <ExamResult />
              }
            />


            <Route
              path="exam-results"
              element={
                <ExamResults />
              }
            />


            <Route
              path="*"
              element={
                <Navigate
                  to="/student"
                  replace
                />
              }
            />

          </Route>
        )}

    </Routes>
  );
}


export default App;