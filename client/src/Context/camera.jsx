import axios from "axios";
import { createContext, useEffect, useState } from "react";
import { baseUrl, headers } from "../Utils/baseUrl";
import { toast } from "react-toastify";
import { data } from "jquery";

export let CameraContext = createContext(null);
export function CameraContextProvider(props) {
  const [cameras, setCameras] = useState([]);
  const [soldiers, setSoldiers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [fualValue, setFual] = useState(null);
  const [fuelPercentageInGenerator, setFuelPercentageInGenerator] = useState(
    null
  );
  const [isGeneratorOn, setIsGeneratorOn] = useState(false);

  const getAllCameras = async () => {
    const { data } = await axios.get(`${baseUrl}/camera`, { headers });
    setCameras(data.camera);
  };

  useEffect(() => {
    getAllCameras();
  }, []);

  useEffect(() => {
    const getAllSoldiers = async () => {
      try {
        const { data } = await axios.get(`${baseUrl}/camera/soldiers`, {
          headers,
        });
        setSoldiers(data.soldier);
      } catch (error) {
        console.error("Error fetching soldier details:", error);
      }
    };

    getAllSoldiers();
  }, []);
const [officers , setOfficers] = useState(null);
  useEffect(() => {
    const getOfficers = async () => {
      try {
        const { data } = await axios.get(`${baseUrl}/nopatgyia`, {
          headers,
        });
        setOfficers(data.nopatgyia);
      } catch (error) {
        console.error("Error fetching soldier details:", error);
      }
    };

    getOfficers();
  }, []);

  // add soldier on point
  const addSoldierOnPoint = async (soldierId, cameraId) => {
    try {
      setLoading(true);
      const data = await axios.post(
        `${baseUrl}/camera/soldier/point/${soldierId}/${cameraId}`,
        {},
        { headers }
      );
      if (data.status === 200) {
        setSoldiers((prevSoldiers) =>
          prevSoldiers.map((soldier) =>
            soldier._id === soldierId
              ? {
                  ...soldier,
                  currentCamera: {
                    name: cameras.find((camera) => camera._id === cameraId)
                      .name,
                  },
                }
              : soldier
          )
        );
        toast.success("تم اضافة العسكري الي النقطة");
        setLoading(false);
      }
    } catch (error) {
      //window.location.reload();
      toast.error(error.response.data.message);
      setLoading(false);
    }
  };

  const updateSoldierOnPoint = async (soldierId, oldCameraId, newCamera) => {
    try {
      setLoading(true);
      setIsUpdating(true);
      // إرسال طلب التحديث مع معرّف الكاميرا الجديد
      const data = await axios.patch(
        `${baseUrl}/camera/update-solider/point/${oldCameraId}/${soldierId}/${newCamera}`,
        {},
        { headers }
      );

      if (data.status === 200) {
        // تحديث بيانات الجندي في حالة النجاح
        setSoldiers((prevSoldiers) =>
          prevSoldiers.map((soldier) =>
            soldier._id === soldierId
              ? {
                  ...soldier,
                  currentCamera: {
                    name: cameras.find((camera) => camera._id === newCamera)
                      ?.name,
                  },
                }
              : soldier
          )
        );
        setIsUpdating(false);
        toast.success("تم إعادة توزيع العسكري بنجاح");
      }
    } catch (error) {
      console.error("Error updating soldier on point:", error);
      toast.error("قم بعمل رفرش للمتصفح و عد التوزيع");
      setIsUpdating(false);
      //window.location.reload();
    } finally {
      setLoading(false);
    }
  };

  const [intervalId, setIntervalId] = useState(null);

  useEffect(() => {
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalId]);

  const startGenerator = async (cameraId) => {
    try {
      const data = await axios.patch(
        `${baseUrl}/camera/start-generator/${cameraId}`,
        {},
        { headers }
      );
      const { fual, fuelPercentageInGenerator } = data.data;
      console.log(fual, fuelPercentageInGenerator);

      if (data.status === 200) {
        setCameras((prevCameras) =>
          prevCameras.map((camera) =>
            camera._id === cameraId
              ? { ...camera, fual, fuelPercentageInGenerator }
              : camera
          )
        );
        setFual(fual);
        setFuelPercentageInGenerator(fuelPercentageInGenerator);
        setIsGeneratorOn(true);
        toast.success("تم تشغيل المولد");

        // Start polling for updates every 1 second
        const id = setInterval(async () => {
          try {
            const response = await axios.get(
              `${baseUrl}/camera/get-generator-updates/${cameraId}`,
              { headers }
            );
            const { fual, fuelPercentageInGenerator } = response.data;
            console.log(fual, fuelPercentageInGenerator);

            setCameras((prevCameras) =>
              prevCameras.map((camera) =>
                camera._id === cameraId
                  ? { ...camera, fual, fuelPercentageInGenerator }
                  : camera
              )
            );
            setFual(fual);
            setFuelPercentageInGenerator(fuelPercentageInGenerator);
          } catch (error) {
            console.error("Error updating generator details:", error);
          }
        }, 1000);

        setIntervalId(id);
      }
    } catch (error) {
      console.error("Error updating generator details:", error);
      toast.error(error.response?.data?.message || "حدث خطأ أثناء التشغيل");
    }
  };

  const stopGenerator = async (cameraId) => {
    try {
      const data = await axios.patch(
        `${baseUrl}/camera/stop-generator/${cameraId}`,
        {},
        { headers }
      );

      if (data.status === 200) {
        // setCameras((prevCameras) =>
        //   prevCameras.map((camera) =>
        //     camera._id === cameraId
        //       ? { ...camera, fual, fuelPercentageInGenerator }
        //       : camera
        //   )
        // );
        clearInterval(intervalId);
        setIsGeneratorOn(false);
        toast.success("تم إيقاف المولد");
      }
    } catch (error) {
      console.error("Error updating soldier on point:", error);
      toast.error(error.response?.data?.message || "حدث خطأ أثناء التشغيل");
    }
  };

    const [camGenerator, setCamGenerator] = useState(null);
  
  const getCamGenerator = async (_id) => {
    try {
      const { data } = await axios.get(`${baseUrl}/camera/start/stop/generator/${_id}` , {headers});
      setCamGenerator(data.logs);
    } catch (error) {
      console.error("Error fetching camera details:", error);
    }
  };

  // جلب تفاصيل الكاميرا عند تحميل الصفحة
  // useEffect(() => {
  //   getCamGenerator();
  // }, [_id]);

  // handle download pdf
  const handleDownloadPDF = async () => {
    try {
      const { data } = await axios.get(
        `http://localhost:5000/camera/generate-pdf`
      );
      if (data.pdf) {
        const pdfBase64 = data.pdf;
        const linkSource = `data:application/pdf;base64,${pdfBase64}`;
        const downloadLink = document.createElement("a");
        const fileName = "تقرير_عساكر_المنظومة.pdf";

        downloadLink.href = linkSource;
        downloadLink.download = fileName;
        downloadLink.click();
      }
    } catch (error) {
      console.error("Error fetching camera details:", error);
    }
  };

  // handle download pdf
  const handleDownloadGeneratorPDF = async (cameraId) => {
    try {
      const { data } = await axios.patch(
        `http://localhost:5000/camera/generator/${cameraId}`
      );
      if (data.pdf) {
        const pdfBase64 = data.pdf;
        const linkSource = `data:application/pdf;base64,${pdfBase64}`;
        const downloadLink = document.createElement("a");
        const fileName = "تقرير_وقود_المنظومة.pdf";

        downloadLink.href = linkSource;
        downloadLink.download = fileName;
        downloadLink.click();
        
      }
    } catch (error) {
      console.error("Error fetching camera details:", error);
    }
  };

  // handle download pdf
  const generateFuelReportPDF = async () => {
    try {
      const { data } = await axios.patch(
        `http://localhost:5000/camera/generator`
      );
      if (data.pdf) {
        const pdfBase64 = data.pdf;
        const linkSource = `data:application/pdf;base64,${pdfBase64}`;
        const downloadLink = document.createElement("a");
        const fileName = "تقرير_وقود_كل_نقط_المنظومة.pdf";

        downloadLink.href = linkSource;
        downloadLink.download = fileName;
        downloadLink.click();
      }
    } catch (error) {
      console.error("Error fetching camera details:", error);
    }
  };
  const [loadXing, setLoadXing] = useState(false);

  const generateFuelReportExal = async () => {
    setLoadXing(true);
    try {
      const {data} = await axios.post('http://localhost:5000/camera/generator/exal');
//console.log(data);

    // Create a Blob from the response data
    // const file = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

    // Create a URL for the Blob and trigger the download
    // const link = document.createElement('a');
    // link.href = URL.createObjectURL(file);
    // link.download = 'fuel_report.xlsx';
    // link.click();
setLoadXing(false);

    } catch (error) {
      setLoadXing(false);
      console.error(error);
    }
  }

  

  return (
    <CameraContext.Provider
      value={{
        cameras,
        soldiers,
        setSoldiers,
        addSoldierOnPoint,
        updateSoldierOnPoint,
        startGenerator,
        stopGenerator,
        isUpdating,
        loading,
        fualValue,
        fuelPercentageInGenerator,
        isGeneratorOn,
        setIsUpdating,
        handleDownloadPDF,
        handleDownloadGeneratorPDF,
        generateFuelReportPDF,
        generateFuelReportExal,
        loadXing,
        officers,
        setOfficers,
        camGenerator,
        getCamGenerator
      }}
    >
      {props.children}
    </CameraContext.Provider>
  );
}
