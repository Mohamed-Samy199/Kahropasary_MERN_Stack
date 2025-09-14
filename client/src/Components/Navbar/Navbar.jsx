import React, { Fragment, useContext, useState } from "react";
import { NavLink } from "react-router-dom";
import logo from "../Assets/logo.ico";
import "./Navbar.modules.scss";
import { AuthContext } from "../../Context/auth";
import { Col, Modal, ModalBody, ModalHeader, Row } from "reactstrap";
import { toast } from "react-toastify";
import axios from "axios";
import * as Yup from "yup";
import { useFormik } from "formik";
import { baseUrl, headers } from "../../Utils/baseUrl";
import { CameraContext } from "../../Context/camera";

const Navbar = () => {
  const { userData, logout } = useContext(AuthContext);
  const { officers, setOfficers } = useContext(CameraContext); // Added setOfficers to update officers
  const [model, setModel] = useState(false);
  const [loading, setLoading] = useState(false);

  // Validation schema
  const validationSchema = Yup.object({
    officeManoob: Yup.string().required("يجب كتابة اسم ضابط منوب الفوج "),
    officeFog: Yup.string().required("يجب كتابة اسم ضابط نوبتجي الفوج"),
    officeKhafef: Yup.string().required("يجب كتابة اسم ضابط خفيف الحركة"),
  });

  // Formik setup
  const registerFormik = useFormik({
    initialValues: {
      officeManoob: "",
      officeFog: "",
      officeKhafef: "",
    },
    validationSchema,
    onSubmit: (values , { resetForm }) => {
      setLoading(true);
      axios
        .patch(
          `${baseUrl}/nopatgyia/67536e47563803cbb5c11eb8/${values.officeManoob}/${values.officeFog}/${values.officeKhafef}`,
          {},
          { headers }
        )
        .then((response) => {
          toast.success("تم تسجيل بنجاح");

          // Replace old officers with the new officer values
          setOfficers([
            {
              officeManoob: values.officeManoob,
              officeFog: values.officeFog,
              officeKhafef: values.officeKhafef,
            },
          ]);

          resetForm();
          setLoading(false);
        })
        .catch((error) => {
          setLoading(false);
          toast.error(`Error: ${error.response.data.message}`);
        });
    },
  });

  return (
    <nav className="navbar-app">
      <Modal size="lg" isOpen={model} toggle={() => setModel(!model)}>
        <ModalHeader toggle={() => setModel(!model)}>
          <i className="fa-solid fa-location-dot main-color fs-3"></i> نوبتجية
          اليوم
        </ModalHeader>
        <ModalBody>
          <Row className="product-row">
            <Col lg={12} sm={12}>
              <div className="p-2">
                <form onSubmit={registerFormik.handleSubmit}>
                  <div className="my-3">
                    <input
                      type="text"
                      className="form-control my-2"
                      placeholder="ضابط منوب الفوج"
                      value={registerFormik.values.officeManoob}
                      name="officeManoob"
                      onChange={registerFormik.handleChange}
                      onBlur={registerFormik.handleBlur}
                    />
                  </div>
                  <div className="my-3">
                    <input
                      type="text"
                      className="form-control my-2"
                      placeholder="ضابط نوبتجي الفوج"
                      value={registerFormik.values.officeFog}
                      name="officeFog"
                      onChange={registerFormik.handleChange}
                      onBlur={registerFormik.handleBlur}
                    />
                  </div>
                  <div className="my-3">
                    <input
                      type="text"
                      className="form-control my-2"
                      placeholder="ضابط خفيف ضابط خفيف الحركة"
                      value={registerFormik.values.officeKhafef}
                      name="officeKhafef"
                      onChange={registerFormik.handleChange}
                      onBlur={registerFormik.handleBlur}
                    />
                  </div>

                  <div className="my-4 text-center">
                    <button
                      type="submit"
                      disabled={
                        !registerFormik.dirty ||
                        !registerFormik.isValid ||
                        loading
                      }
                      className="main-btn main-btn px-4 py-2"
                    >
                      {!loading ? (
                        "إضافة"
                      ) : (
                        <i className="fas fa-spinner fa-spin"></i>
                      )}
                    </button>
                  </div>
                </form>

                <div className="d-flex justify-content-between align-items-center">
                  {officers?.map((officer, index) => (
                    <Fragment key={index}>
                      <div>
                        <h4 className="fw-bolder">ضابط منوب الفوج</h4>
                        <h5 className="fw-bolder-color">
                          {officer.officeManoob}
                        </h5>
                      </div>
                      <div>
                        <h4 className="fw-bolder">ضابط نوبتجي الفوج</h4>
                        <h5 className="fw-bolder-color">{officer.officeFog}</h5>
                      </div>
                      <div>
                        <h4 className="fw-bolder">ضابط خفيف الحركة</h4>
                        <h5 className="fw-bolder-color">
                          {officer.officeKhafef}
                        </h5>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </Col>
          </Row>
        </ModalBody>
      </Modal>
      <div className="container-fluid">
        <div className="row ">
          <div className="col-md-6">
            <div className="logo pt-2 d-flex align-items-center ">
              <img src={logo} alt="logo" style={{ width: "60px" }} />
              <h1 style={{ marginBottom: "1.5rem", fontSize: "2rem" }}>
                فوج تامين المجري الملاحي
              </h1>
            </div>
          </div>
          <div className="col-md-6 align-content-center">
            <div className="nab-items d-flex gap-5 fw-bolder">
              {userData ? (
                <Fragment>
                  <NavLink className="nav-link" to="/">
                    {" "}
                    الصفحة الرئيسية{" "}
                  </NavLink>
                  <NavLink className="nav-link" to="/soldiers-manoob">
                    جنود فصيلة المنظومة
                  </NavLink>
                  <h4
                    className="nav-link"
                    style={{ cursor: "pointer" }}
                    onClick={() => setModel(true)}
                  >
                    نوبتجية اليوم
                  </h4>
                  <NavLink className="nav-link" to="/">
                    مرحباً، {userData?.userName}
                  </NavLink>
                  <NavLink className="nav-link" onClick={logout} to="/login">
                    تسجيل خروج
                  </NavLink>
                </Fragment>
              ) : (
                <Fragment>
                  <NavLink className="nav-link" to="/register">
                    انشاء مستخدم
                  </NavLink>
                  <NavLink className="nav-link" to="/login">
                    تسجيل دخول
                  </NavLink>
                </Fragment>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

// import React, { Fragment, useContext, useState } from "react";
// import { NavLink } from "react-router-dom";
// import logo from "../Assets/logo.ico";
// import "./Navbar.modules.scss";
// import { AuthContext } from "../../Context/auth";
// import { Col, Modal, ModalBody, ModalHeader, Row } from "reactstrap";
// import { toast } from "react-toastify";
// import axios from "axios";
// import * as Yup from "yup";
// import { useFormik } from "formik";
// import { baseUrl, headers } from "../../Utils/baseUrl";
// import { CameraContext } from "../../Context/camera";

// const Navbar = () => {
//   const { userData, logout } = useContext(AuthContext);
//   const { officers } = useContext(CameraContext);
//   const [model, setModel] = useState(false);
//   let url = "";

//   const [loading, setLoading] = useState(false);
//   let validationSchema = Yup.object({
//     officeManoob: Yup.string().required("يجب كتابة اسم ضابط منوب الفوج "),
//     officeFog: Yup.string().required("يجب كتابة اسم ضابط نوبتجي الفوج"),
//     officeKhafef: Yup.string().required("يجب كتابة اسم ضابط خفيف الحركة"),
//   });
//   const registerFormik = useFormik({
//     initialValues: {
//       officeManoob: "",
//       officeFog: "",
//       officeKhafef: "",
//     },
//     validationSchema,
//     onSubmit: (values) => {
//       console.log(values);
//       setLoading(true);
//       axios
//         .patch(url, {}, { headers })
//         .then((data) => {
//           if (data.status === 200) {
//             setLoading(false);
//             toast.success("تم تسجيل بنجاح");
//           }
//         })
//         .catch((error) => {
//           setLoading(false);
//           console.log(error);
//           toast.error(`Error: ${error.response.data.message}`);
//         });
//     },
//   });
//   url = `${baseUrl}/nopatgyia/67536e47563803cbb5c11eb8/${registerFormik.values.officeManoob}/${registerFormik.values.officeFog}/${registerFormik.values.officeKhafef}`;

//   return (
//     <nav className="navbar-app">
//       <Modal size="lg" isOpen={model} toggle={() => setModel(!model)}>
//         <ModalHeader toggle={() => setModel(!model)}>
//           <i className="fa-solid fa-location-dot main-color fs-3"></i> نوبتجية
//           اليوم
//         </ModalHeader>
//         <ModalBody>
//           <Row className="product-row">
//             <Col lg={12} sm={12}>
//               <div className="p-2">
//                 <form onSubmit={registerFormik.handleSubmit}>
//                   <div className="my-3">
//                     <input
//                       type="text"
//                       className="form-control my-2"
//                       placeholder="ضابط منوب الفوج"
//                       value={registerFormik.values.officeManoob}
//                       name="officeManoob"
//                       onChange={registerFormik.handleChange}
//                       onBlur={registerFormik.handleBlur}
//                     />
//                   </div>
//                   <div className="my-3">
//                     <input
//                       type="text"
//                       className="form-control my-2"
//                       placeholder="ضابط نوبتجي الفوج"
//                       value={registerFormik.values.officeFog}
//                       name="officeFog"
//                       onChange={registerFormik.handleChange}
//                       onBlur={registerFormik.handleBlur}
//                     />
//                   </div>
//                   <div className="my-3">
//                     <input
//                       type="text"
//                       className="form-control my-2"
//                       placeholder="ضابط خفيف ضابط خفيف الحركة"
//                       value={registerFormik.values.officeKhafef}
//                       name="officeKhafef"
//                       onChange={registerFormik.handleChange}
//                       onBlur={registerFormik.handleBlur}
//                     />
//                   </div>

//                   <div className="my-4 text-center">
//                     <button
//                       type="submit"
//                       disabled={
//                         !(
//                           registerFormik.dirty &&
//                           registerFormik.isValid &&
//                           !loading
//                         )
//                       }
//                       className="main-btn main-btn px-4 py-2"
//                     >
//                       {!loading ? (
//                         "إضافة"
//                       ) : (
//                         <i className="fas fa-spinner fa-spin"></i>
//                       )}
//                     </button>
//                   </div>
//                 </form>

//                 <div className="d-flex justify-content-between align-items-center">
//                   {officers?.map((officer) => {
//                     return (
//                       <Fragment key={officer._id}>
//                         <div>
//                           <h4 className="fw-bolder">ضابط منوب الفوج</h4>
//                           <h5 className="fw-bolder-color">
//                             {officer.officeManoob}
//                           </h5>
//                         </div>
//                         <div>
//                           <h4 className="fw-bolder">ضابط نوبتجي الفوج</h4>
//                           <h5 className="fw-bolder-color">
//                             {officer.officeFog}
//                           </h5>
//                         </div>
//                         <div>
//                           <h4 className="fw-bolder">ضابط خفيف الحركة</h4>
//                           <h5 className="fw-bolder-color">
//                             {officer.officeKhafef}
//                           </h5>
//                         </div>
//                       </Fragment>
//                     );
//                   })}
//                 </div>
//               </div>
//             </Col>
//           </Row>
//         </ModalBody>
//       </Modal>
//       <div className="container-fluid">
//         <div className="row ">
//           <div className="col-md-6">
//             <div className="logo pt-2 d-flex align-items-center ">
//               <img src={logo} alt="logo" style={{ width: "60px" }} />
//               <h1 style={{ marginBottom: "1.5rem", fontSize: "2rem" }}>
//                 فوج تامين المجري الملاحي
//               </h1>
//             </div>
//           </div>
//           <div className="col-md-6 align-content-center">
//             <div className="nab-items d-flex gap-5 fw-bolder">
//               {userData ? (
//                 <Fragment>
//                   <NavLink className="nav-link" to="/">
//                     الصفحة الرئيسية
//                   </NavLink>
//                   <NavLink className="nav-link" to="/soldiers-manoob">
//                     جنود فصيلة المنظومة
//                   </NavLink>
//                   <h4
//                     className="nav-link"
//                     style={{ cursor: "pointer" }}
//                     onClick={() => {
//                       setModel(true);
//                     }}
//                   >
//                     نوبتجية اليوم
//                   </h4>
//                   <NavLink className="nav-link" to="/">
//                     مرحباً،{` `}
//                     {userData?.userName}
//                   </NavLink>
//                   <NavLink className="nav-link" onClick={logout} to="/login">
//                     تسجيل خروج
//                   </NavLink>
//                 </Fragment>
//               ) : (
//                 <Fragment>
//                   <NavLink className="nav-link" to="/register">
//                     انشاء مستخدم
//                   </NavLink>
//                   <NavLink className="nav-link" to="/login">
//                     تسجيل دخول
//                   </NavLink>
//                 </Fragment>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </nav>
//   );
// };

// export default Navbar;
