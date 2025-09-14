import React, { Fragment, useContext, useEffect, useState } from "react";
import "./CameraDetails.modules.scss";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { baseUrl, headers } from "../../Utils/baseUrl";
import no_video from "../../Components/Assets/nov.jpg";
import { Col, Modal, ModalBody, ModalHeader, Row } from "reactstrap";
import * as Yup from "yup";
import { useFormik } from "formik";
import { toast } from "react-toastify";
import { CameraContext } from "../../Context/camera";
import FaulReport from "../../Components/FaulReport/FaulReport";

const CameraDetails = () => {
  const {
    startGenerator,
    stopGenerator,
    fuelPercentageInGenerator,
    fualValue,
    isGeneratorOn,
    camGenerator,
    getCamGenerator,
    handleDownloadGeneratorPDF,
  } = useContext(CameraContext);

  const [camDetails, setCamDetails] = useState(null);
  const [model, setModel] = useState(false);
  const [fual, setFual] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modelFaul, setModelFaul] = useState(false);


  let { _id, name } = useParams();
  let navigate = useNavigate();

  const getCameraDetails = async () => {
    try {
      const { data } = await axios.get(`${baseUrl}/camera/${_id}/${name}`);
      setCamDetails(data.camera);
    } catch (error) {
      console.error("Error fetching camera details:", error);
    }
  };

  // جلب تفاصيل الكاميرا عند تحميل الصفحة
  useEffect(() => {
    getCameraDetails();
  }, [_id, name]);

  let validationSchema = Yup.object({
    fual: Yup.number()
      .min(0)
      .max(20)
      .required("يلازم ادخال كميةالوقود بمقدار 20 لتر أو أقل"),
    fualOutsideGenerator: Yup.number(),
  });

  const fualFormik = useFormik({
    initialValues: {
      fual: "",
      fualOutsideGenerator: "",
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      // تأكد من تحويل القيم إلى أرقام، في حالة كانت نصوص
      const fual = parseFloat(values.fual);
      const fualOutsideGenerator = values.fualOutsideGenerator
        ? parseFloat(values.fualOutsideGenerator)
        : 0;

      setLoading(true);
      try {
        let data = await axios.patch(
          `${baseUrl}/camera/update-fual-camera/${_id}/${fual}/${fualOutsideGenerator}`,
          {},
          { headers }
        );
        if (data.status === 200) {
          toast.success("تم اضافة الوقود على اخر وضع");
          getCameraDetails();
          resetForm();
          setLoading(false);
        }
      } catch (error) {
        toast.error(error.response.data.message);
        console.log(error);

        setLoading(false);
      }
    },
  });

  const [noVideo, setNoVideo] = useState("run");
  console.log(noVideo);

  return (
    <section className="camera-details">
      {/*popup*/}
      <Modal size="lg" isOpen={model} toggle={() => setModel(!model)}>
        <ModalHeader toggle={() => setModel(!model)}>
          <i className="fa-solid fa-location-dot main-color fs-3"></i>{" "}
          {camDetails?.company}
        </ModalHeader>
        <ModalBody>
          <Row className="product-row">
            <Col lg={12} sm={12} key={camDetails?._id}>
              <div className="p-2">
                <div>
                  <img
                    src={`http://root:1234@${camDetails?.cameraIp}/axis-cgi/mjpg/video.cgi?resolution=4CIF&camera=1`}
                    alt="cam pay"
                    className="w-100"
                    height={500}
                    width={1500}
                    onError={(e) => {
                      e.target.onerror = null; // Prevent looping
                      e.target.src = no_video; // Set fallback image
                    }}
                  />
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="fw-bolder-color">{camDetails?.name}</h5>
                </div>
              </div>
            </Col>
          </Row>
        </ModalBody>
      </Modal>
      {/*faul*/}
      <Modal size="lg" isOpen={fual} toggle={() => setFual(!fual)}>
        <ModalHeader toggle={() => setFual(!fual)}>
          <i className="fa-solid fa-pen-to-square main-color fs-3"></i> تسجيل
          مستوى الوقود على اخر وضع
        </ModalHeader>
        <ModalBody>
          <Row className="product-row">
            <Col lg={12} sm={12} key={camDetails?._id}>
              <div className="p-2">
                <form onSubmit={fualFormik.handleSubmit}>
                  <div className="my-3">
                    <input
                      type="number"
                      className="form-control my-2"
                      placeholder="كم لتر وقود حاليا"
                      value={fualFormik.values.fual}
                      name="fual"
                      onChange={fualFormik.handleChange}
                      onBlur={fualFormik.handleBlur}
                    />
                    {fualFormik.errors.fual && fualFormik.touched.fual ? (
                      <div className="alert alert-danger">
                        {fualFormik.errors.fual}
                      </div>
                    ) : null}
                  </div>
                  <div className="my-3">
                    <input
                      type="number"
                      className="form-control my-2"
                      placeholder="اذا كان يوجود وقود خارج المولد سجله"
                      value={fualFormik.values.fualOutsideGenerator}
                      name="fualOutsideGenerator"
                      onChange={fualFormik.handleChange}
                      onBlur={fualFormik.handleBlur}
                    />
                  </div>

                  <div className="my-4 text-center">
                    <button
                      type="submit"
                      disabled={
                        !(fualFormik.dirty && fualFormik.isValid && !loading)
                      }
                      className="main-btn px-4 py-2"
                    >
                      {!loading ? (
                        "حفظ"
                      ) : (
                        <i className="fas fa-spinner fa-spin"></i>
                      )}
                    </button>
                  </div>
                </form>
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="fw-bolder-color">
                    مستوى الوقود في المولد:{" "}
                    <span className="fw-bolder fs-5">
                      {fualValue ?? camDetails?.fual}
                    </span>{" "}
                    لتر
                  </h6>
                  <h6 className="fw-bolder-color">
                    مستوي الوقود خارج المولد:{" "}
                    <span className="fw-bolder fs-5">
                      {camDetails?.fualOutsideGenerator}
                    </span>{" "}
                    لتر
                  </h6>
                  <h6 className="fw-bolder-color">
                    النسبة المئوية لكمية وقود المولد:{" "}
                    <span className="fw-bolder fs-5">
                      {fuelPercentageInGenerator ??
                        camDetails?.fuelPercentageInGenerator}
                    </span>{" "}
                    %
                  </h6>
                </div>
              </div>
            </Col>
          </Row>
        </ModalBody>
      </Modal>
      {/*FaulReport*/}
      <FaulReport camGenerator={camGenerator} modelFaul={modelFaul} setModelFaul={setModelFaul} name={camDetails?.name}/>

      <div className="container">
        <div className="row">
          <div className="col-md-6">
            <div className="img-details" style={{ cursor: "pointer" }}>
              <img
                src={`http://root:1234@${camDetails?.cameraIp}/axis-cgi/mjpg/video.cgi?resolution=4CIF&camera=1`}
                alt="img-details"
                className="w-100"
                onClick={() => {
                  setModel(true);
                }}
                onError={(e) => {
                  setNoVideo(camDetails?.name);
                  e.target.onerror = null; // Prevent looping
                  e.target.src = no_video; // Set fallback image
                }}
              />
            </div>
          </div>
          <div className="col-md-6">
            <h3 className="fw-bolder text-center cam-name">
              {camDetails?.name}
            </h3>
            <div className="box-details me-3">
              <h4 className="fw-bold">{camDetails?.company}</h4>
              <div className="col-sm-12">
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th scope="col">م</th>
                      <th scope="col">اسم الجندي</th>
                      <th scope="col">رقم التلفون</th>
                    </tr>
                  </thead>
                  <tbody>
                    {camDetails &&
                      camDetails?.soldiers?.map((soldier, idx) => (
                        <Fragment key={idx}>
                          <tr>
                            <th scope="row">{idx + 1}</th>
                            <td>{soldier?.soldierId?.name}</td>
                            <td>{soldier?.soldierId?.phone}</td>
                          </tr>
                        </Fragment>
                      ))}
                  </tbody>
                </table>
              </div>
              <h4>
                <span className="fw-bold">قائد السرية : </span>
                {camDetails?.leader}
              </h4>
              <h4>
                <span className="fw-bold">مستوى الوقود : </span>
              </h4>
              <div
                className="skill-box d-flex justify-content-between align-items-center mb-3"
                title="تعديل كمية الوقود"
                onClick={() => {
                  setFual(true);
                }}
                style={{ cursor: "pointer" }}
              >
                <span className="title me-1">
                  {fuelPercentageInGenerator ??
                    camDetails?.fuelPercentageInGenerator}{" "}
                  %
                </span>
                <div className="skill-bar">
                  <div
                    className="skill-per"
                    style={{
                      width: `${fuelPercentageInGenerator ??
                        camDetails?.fuelPercentageInGenerator}%`,
                    }}
                  ></div>
                </div>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <button
                  className="px-4 py-2"
                  onClick={() => startGenerator(_id)}
                >
                  تشغيل المولد{" "}
                  {isGeneratorOn ? (
                    <i className="fa-solid fa-gear fa-spin text-danger me-2 fs-4"></i>
                  ) : null}
                </button>
                <button
                  className="px-4 py-2"
                  onClick={() => stopGenerator(_id)}
                >
                  إيقاف المولد{" "}
                  {isGeneratorOn ? null : (
                    <i className="fa-regular fa-circle-stop me-2 text-danger fs-4"></i>
                  )}
                </button>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <button
                  className="px-4 py-2 mt-5"
                  onClick={() => {
                    navigate(`update`);
                  }}
                >
                  تعديل بيانات النقطة
                </button>

                <button
                  className="px-4 py-2 mt-5"
                  onClick={() => handleDownloadGeneratorPDF(camDetails?._id)}
                >
                  تقرير وقود النقطة
                </button>
              </div>

              <div className="d-flex justify-content-center align-items-center">
                <button
                  className="px-4 py-2 mt-5"
                  onClick={()=> {
                    getCamGenerator(_id);
                    setModelFaul(true);
                    }}
                >
                  تقرير وقود النقطة خلال اخر 3 ايام
                </button>

                
              </div>
            </div>
          </div>
        </div>
      </div>

      <div></div>
    </section>
  );
};

export default CameraDetails;

/*
<img
  src={`https://i.ytimg.com/vi/e2T7fCTR8Ck/hqdefault.jpg?sqp=-oaymwEcCNACELwBSFXyq4qpAw4IARUAAIhCGAFwAcABBg==&rs=AOn4CLC8DKNddT1q--OFwrw77UANVwvVsg`}
  alt="cam pay"
  className="w-100"
  height={500}
  width={1500}
  onError={(e) => {
    e.target.onerror = null; // Prevent looping
    e.target.src = no_video; // Set fallback image
    setNoVideo("run"); // Update state
    startGenerator(_id); // Start the generator
  }}
  onLoad={() => {
    if (noVideo === "run") {
      setNoVideo(null); // Reset state
      stopGenerator(_id); // Stop the generator
    }
  }}
/>


import PDFDocument from 'pdfkit';
import { Buffer } from 'buffer';
import path from 'path';

export const generateSoldierReportPDF = async (req, res, next) => {
  try {
    // جلب الكاميرات مع الجنود المرتبطين بها
    const cameras = await cameraModel.find().populate('soldiers.soldierId');

    // إنشاء مستند PDF جديد في الذاكرة
    const doc = new PDFDocument();
    let buffers = [];

    // الاستماع للأحداث لحفظ أجزاء الـ PDF في مصفوفة
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      // دمج أجزاء الـ PDF
      const pdfData = Buffer.concat(buffers);
      // تحويل PDF إلى Base64
      const base64PDF = pdfData.toString('base64');

      // إرسال الـ PDF كـ Base64
      res.status(200).json({
        message: 'PDF generated successfully',
        pdf: base64PDF,
      });
    });

    // تحميل الخط العربي
    const arabicFontPath = path.join(__dirname, 'fonts', 'arial.ttf');
    doc.font(arabicFontPath);

    // كتابة العنوان باللغة العربية
    doc.fontSize(18).text('تقرير الجنود', { align: 'center', underline: true });
    doc.moveDown(2);

    // تكرار الكاميرات والجنود المرتبطين بها
    cameras.forEach((camera) => {
      // كتابة تفاصيل الكاميرا باللغة العربية
      doc.fontSize(16).text(`الكاميرا: ${camera.name}`, { align: 'right' });
      doc.fontSize(12).text(`كيلو: ${camera.kilo}`, { align: 'right' });
      doc.fontSize(12).text(`عنوان IP: ${camera.cameraIp}`, { align: 'right' });
      doc.moveDown(1);

      // كتابة تفاصيل الجنود المرتبطين بالكاميرا باللغة العربية
      doc.fontSize(14).text('الجنود:', { underline: true, align: 'right' });
      camera.soldiers.forEach((soldier, index) => {
        doc.fontSize(12).text(
          `${index + 1}. اسم الجندي: ${soldier.soldierId.name}, رقم الهاتف: ${soldier.soldierId.phone}`,
          { align: 'right' }
        );
      });
      doc.moveDown(2);
    });

    // إنهاء كتابة الـ PDF
    doc.end();
  } catch (error) {
    next(error);
  }
};





import cameraModel from '../models/cameraModel.js';
import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// للحصول على __dirname في ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// جلب تفاصيل الكاميرا
export const getCameraDetails = async (req, res, next) => {
  try {
    const { cameraId, cameraName } = req.params;
    const camera = await cameraModel.findById(cameraId);

    if (!camera || camera.name !== cameraName) {
      return res.status(404).json({ message: 'Camera not found' });
    }

    res.status(200).json({ camera });
  } catch (error) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

// توليد ملف PDF لتفاصيل الجنود المرتبطين بالكاميرا
export const generateSoldierReportPDF = async (req, res, next) => {
  try {
    const cameras = await cameraModel.find().populate('soldiers.soldierId');

    // إنشاء ملف PDF في الذاكرة
    const doc = new PDFDocument();
    let buffers = [];

    // حفظ أجزاء PDF في مصفوفة
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      const base64PDF = pdfData.toString('base64');
      res.status(200).json({ pdf: base64PDF });
    });

    // تحميل الخط العربي
    const arabicFontPath = path.join(__dirname, 'fonts', 'arial.ttf');
    doc.font(arabicFontPath);

    // كتابة العنوان الرئيسي
    doc.fontSize(18).text('تقرير الجنود', { align: 'center', underline: true });
    doc.moveDown(2);

    // كتابة تفاصيل كل كاميرا والجنود المرتبطين بها
    cameras.forEach((camera) => {
      doc.fontSize(16).text(`الكاميرا: ${camera.name}`, { align: 'right' });
      doc.fontSize(12).text(`كيلو: ${camera.kilo}`, { align: 'right' });
      doc.fontSize(12).text(`عنوان IP: ${camera.cameraIp}`, { align: 'right' });
      doc.moveDown(1);

      doc.fontSize(14).text('الجنود:', { underline: true, align: 'right' });
      camera.soldiers.forEach((soldier, index) => {
        doc.fontSize(12).text(
          `${index + 1}. اسم الجندي: ${soldier.soldierId.name}, رقم الهاتف: ${soldier.soldierId.phone}`,
          { align: 'right' }
        );
      });
      doc.moveDown(2);
    });

    // إنهاء كتابة الـ PDF
    doc.end();
  } catch (error) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};



*/
