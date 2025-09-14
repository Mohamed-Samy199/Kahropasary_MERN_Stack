import { Fragment, useContext, useState } from "react";
import { CameraContext } from "../../Context/camera";
import { Link } from "react-router-dom";
import Select from "react-select";

const customStyles = {
  control: (provided) => ({
    ...provided,
    backgroundColor: "#343a40", // لون الخلفية الداكن
    border: "1px solid #495057",
    color: "white",
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isSelected ? "#495057" : "#343a40", // لون الخلفية عند التحديد
    color: "white",
  }),
  singleValue: (provided) => ({
    ...provided,
    color: "white", // لون النص
  }),
  placeholder: (provided) => ({
    ...provided,
    color: "#adb5bd", // لون النص الافتراضي
  }),
  dropdownIndicator: (provided) => ({
    ...provided,
    color: "white", // لون السهم
    fontSize: "1.2rem", // حجم السهم
  }),
  indicatorSeparator: (provided) => ({
    ...provided,
    backgroundColor: "transparent", // إزالة خط الفاصل بين السهم والمربع
  }),
};

const SoldierPoint = () => {
  const {
    cameras,
    soldiers,
    addSoldierOnPoint,
    updateSoldierOnPoint,
    loading,
    isUpdating,
    setIsUpdating,
  } = useContext(CameraContext);
  const [cameraId, setCameraId] = useState(null);
  const [soldierId, setSoldierId] = useState(null);
  const [editMode, setEditMode] = useState({ active: false, soldierId: null }); // للتحكم في عرض الحقول للتعديل

  const handleUpdateClick = (soldierId) => {
    setIsUpdating(!isUpdating);
    setEditMode({ active: true, soldierId }); // تفعيل وضع التعديل
  };

  const cameraOptions = cameras?.map((camera) => ({
    value: camera._id,
    label: camera.name,
  }));
  const soldierOptions = soldiers?.map((soldier) => ({
    value: soldier._id,
    label: soldier.name,
  }));


  return (
    <section className="point">
      <div className="container-fluid">
        <div className="row">
          <div className="col-sm-12 col-md-6">
            <div className="soldier-point">
              <h4 className="text-center fw-bolder-color  mt-3 mb-4">
                تعيين جندي علي نقطة
              </h4>

              <div className="my-3">
                <label className="fw-bolder-color fw-bold">حدد النقطة :</label>
                <Select
                  options={cameraOptions}
                  styles={customStyles}
                  onChange={(option) => {
                    setCameraId(option.value);
                    console.log(option.value);
                  }}
                  placeholder="اختر..."
                />
              </div>

              <div className="my-3">
                <label className="fw-bolder-color fw-bold">حدد العسكري :</label>
                <Select
                  options={soldierOptions}
                  styles={customStyles}
                  onChange={(option) => setSoldierId(option.value)}
                  placeholder="اختر..."
                />
              </div>

              <div className="my-5 d-flex align-items-center justify-content-between">
                <button
                  style={{ background: "#ef9145" }}
                  type="submit"
                  className="main-btn px-4 py-2"
                  onClick={() => addSoldierOnPoint(soldierId, cameraId)}
                >
                  {!loading ? (
                    "ضف عسكري للنقطة"
                  ) : (
                    <i className="fas fa-spinner fa-spin"></i>
                  )}
                </button>
                <Link
                  className="main-btn main-btn px-4 py-2 nav-link"
                  to="/soldiers-manoob"
                  style={{ background: "#ef9145" }}
                >
                  الرجوع للصفحة السابقة
                </Link>
              </div>
            </div>
          </div>
          <div className="col-sm-12 col-md-6">
            <h4 className="text-center fw-bolder-color mt-3 mb-4">
              {isUpdating
                ? "توزيع عسكري الي نقطة جديدة"
                : "توزيع عساكر المنظومة علي نقط المراقبة"}
            </h4>
            <table className="table table-striped">
              <thead>
                <tr>
                  <th scope="col">م</th>
                  <th scope="col">اسم الجندي</th>
                  <th scope="col">رقم التلفون</th>
                  <th scope="col">نقطة المراقبة</th>
                  <th scope="col">إعادة توزيع العسكري</th>
                </tr>
              </thead>
              <tbody>
                {soldiers &&
                  soldiers?.map((soldier, idx) => (
                    <Fragment key={idx}>
                      <tr>
                        <th scope="row">{idx + 1}</th>
                        <td>{soldier.name}</td>
                        <td>{soldier.phone}</td>
                        <td>
                          {soldier?.currentCamera?.name
                            ? soldier.currentCamera.name
                            : "لم يتم توزيعه بعد"}
                        </td>

                        <td>
                          {soldier?.currentCamera?.name ? (
                            <i
                              className="fa-solid fa-left-right fs-3 text-warning me-5"
                              style={{ cursor: "pointer" }}
                              onClick={() => handleUpdateClick(soldier._id)}
                            ></i>
                          ) : (
                            <i className="fa-solid fa-question text-danger fs-3 me-5"></i>
                          )}
                        </td>
                      </tr>

                      {isUpdating
                        ? editMode.active &&
                          editMode.soldierId === soldier._id && (
                            <tr>
                              <td colSpan="5">
                                <div className="my-3">
                                  <label className="fw-bold mb-2">
                                    اختر نقطة جديدة:
                                  </label>
                                  <Select
                                    options={cameraOptions}
                                    styles={customStyles}
                                    onChange={(option) =>
                                      setCameraId(option.value)
                                    }
                                    placeholder="اختر..."
                                  />
                                  <button
                                    className="main-btn px-4 py-2 mt-2"
                                    onClick={() =>
                                      updateSoldierOnPoint(
                                        soldier._id,
                                        soldier?.currentCamera?._id,
                                        cameraId
                                      )
                                    }
                                  >
                                    {!loading ? (
                                      "تحديث"
                                    ) : (
                                      <i className="fas fa-spinner fa-spin"></i>
                                    )}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        : null}
                    </Fragment>
                  ))}
              </tbody>
            </table>
          </div>{" "}
        </div>
      </div>
    </section>
  );
};

export default SoldierPoint;
