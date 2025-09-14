import React, { Fragment, useContext, useState } from "react";
import { Link } from "react-router-dom";
import no_video from "../../Components/Assets/nov.jpg";
import { CameraContext } from "../../Context/camera";

export const Home = () => {
  const { cameras, handleDownloadPDF, generateFuelReportPDF , loadXing , generateFuelReportExal } = useContext(
    CameraContext
  );
  const [noVideo , setNoVideo] = useState([])
console.log(noVideo);

  return (
    <main>
      <div className="m-3">
        <div className="d-flex justify-content-between align-items-center">
          <button className="px-4 py-2" onClick={handleDownloadPDF}>
            تقرير عساكر المنظومة PDF
          </button>
          <h2 className="text-center fw-bolder fw-bolder-color">
            منظومة المراقبة الكهروبصري
          </h2>
          <button className="px-4 py-2" onClick={generateFuelReportPDF}>
            تقرير الوقود للكاميرات PDF
          </button>
        </div>

        <div className="camera container-fluid mt-4" style={{ clear: "both" }}>
          <div className="row">
            {cameras?.map((camera) => (
              <Fragment key={camera._id}>
                <div className="col-sm-12 col-lg-2 mb-2">
                  <div className="card">
                    <div
                      className="card-body py-1 text-center"
                      style={{
                        backgroundColor: "#212529",
                        borderRadius: "5px",
                      }}
                    >
                      <h4>{camera.name}</h4>
                      <h6>كم {camera.kilo}</h6>
                    </div>

                    <Link
                      to={`/camera-details/${camera._id}/${camera.name}`}
                      className="card-image-bottom nav-link"
                    >
                      <img
                        src={`http://root:1234@${camera.cameraIp}/axis-cgi/mjpg/video.cgi?resolution=4CIF&camera=1`}
                        alt="point"
                        className="w-100"
                        style={{ width: "380px" }}
                        onError={(e) => {
                          setNoVideo("stop")
                          e.target.onerror = null; // Prevent looping
                          e.target.src = no_video; // Set fallback image
                        }}
                      />
                    </Link>
                  </div>
                </div>
              </Fragment>
            ))}
            <div>
            {/* {<button onClick={generateFuelReportExal} disabled={loadXing}>
                {loadXing ? 'Generating...' : 'Download Fuel Report'}
            </button>} */}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

//http://root:1234@10.10.61.11/axis-cgi/mjpg/video.cgi?resolution=4CIF&camera=1
//http://root:1234@10.10.61.11/axis-cgi/mjpg/video.cgi?resolution=4CIF&camera=1
//onerror="this.onerror=null;this.src='/static/img/nov.jpg'"
