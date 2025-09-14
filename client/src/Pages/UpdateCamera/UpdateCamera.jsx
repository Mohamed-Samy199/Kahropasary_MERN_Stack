import * as Yup from "yup";
import { useFormik } from "formik";
import axios from "axios";
import { useState } from "react";
import { baseUrl, headers } from "../../Utils/baseUrl";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const UpdateCamera = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  let { _id, name } = useParams();

  let validationSchema = Yup.object({
    name: Yup.string(),
    kilo: Yup.string(),
    cameraIp: Yup.string(),
    company: Yup.string(),
    leader: Yup.string(),
  });
  const url = `${baseUrl}/camera/update-camera/${_id}`;
  const registerFormik = useFormik({
    initialValues: {
      name,
      leader: "",
    },
    validationSchema,
    onSubmit: (values, { resetForm }) => {
      setLoading(true);

      axios
        .put(url, values)
        .then((data) => {
          if (data.status === 200) {
            setLoading(false);
            toast.success("تم التعديل بنجاح");
            navigate(`/camera-details/${_id}/${name}`);
            resetForm();
          }
        })
        .catch((error) => {
          setLoading(false);
          console.log(error);
        });
    },
  });

  return (
    <section className="register-form d-flex justify-content-center align-items-center">
      <div className="register p-5">
        <div className="text-center pb-2">
          <h4 className="fw-bolder fs-1">تعديل بيانات النقطة</h4>
        </div>

        <form onSubmit={registerFormik.handleSubmit}>
          <div className="my-3">
            <input
              type="text"
              className="form-control my-2"
              placeholder="اسم النقطة"
              value={registerFormik.values.name}
              name="name"
              onChange={registerFormik.handleChange}
              onBlur={registerFormik.handleBlur}
            />
          </div>

          <div className="my-3">
            <input
              type="text"
              className="form-control my-2"
              placeholder="قائد السرية"
              value={registerFormik.values.leader}
              name="leader"
              onChange={registerFormik.handleChange}
              onBlur={registerFormik.handleBlur}
            />
          </div>

          <div className="my-4 text-center">
            <button
              type="submit"
              disabled={
                !(registerFormik.dirty && registerFormik.isValid && !loading)
              }
              className="main-btn main-btn px-4 py-2"
            >
              {!loading ? (
                "حفظ التعديلات"
              ) : (
                <i className="fas fa-spinner fa-spin"></i>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default UpdateCamera;
