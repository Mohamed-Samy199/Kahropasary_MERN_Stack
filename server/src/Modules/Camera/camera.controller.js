import cameraModel from "../../../DB/Model/camera.model.js";
import soldierModel from "../../../DB/Model/soldier.model.js";
//import PDFDocument from 'pdfkit';
import fs from 'fs';
import os from 'os';
import { PDFDocument, rgb } from 'pdf-lib';  // استيراد pdf-lib
import path from 'path';
import * as fontkit from 'fontkit';
import { fileURLToPath } from 'url';
import moment from "moment/moment.js";
import XLSX from 'xlsx';


// لحساب __dirname في ES6
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let generatorInterval;



export const cameraMedule = async (req, res, next) => {
    const camera = await cameraModel.find({});
    return res.status(200).json({ message: "Done", camera });
}
export const getCameraDetails = async (req, res, next) => {
    const { _id } = req.params;
    const camera = await cameraModel.findById(_id).populate([{
        path: "soldiers.soldierId",
        select: "name phone"
    }])
    if (!camera) return res.status(400).json({ error: 'No Camera Found' });
    return res.status(200).json({ message: "Done", camera });
};
export const createCamera = async (req, res, next) => {
    const { name, kilo, cameraIp, fual, company, leader } = req.body;

    if (await cameraModel.findOne({ cameraIp })) {
        return next(new Error("camera aleardy exist", { cause: 409 }))
    }

    const camera = await cameraModel.create({ name, kilo, cameraIp, createBy: req.user._id, fual, company, leader });
    return res.status(201).json({ message: "Done", camera });
}
export const updateCamera = async (req, res, next) => {
    const { _id } = req.params;
    const { name, leader } = req.body;

    const camera = await cameraModel.findByIdAndUpdate(_id, { name, leader }, { new: true });
    if (!camera) {
        return next(new Error("تعذر تحديث النقطة", { cause: 400 }));
    }
    return res.status(200).json({ message: "Done", camera })

}
export const updateFualOfCamera = async (req, res, next) => {0
    const { cameraId, fual, fualOutsideGenerator } = req.params;


    const maxFualCapacity = 20;
    if (fual > maxFualCapacity) {
        return next(new Error("كمية الوقود داخل المولد تتجاوز السعة القصوى", { cause: 400 }));
    }

    const fuelPercentageInGenerator = Number.parseFloat((fual / maxFualCapacity) * 100).toFixed(2);

    const cameraExist = await cameraModel.findById(cameraId);
    if (!cameraExist) {
        return next(new Error("لم يتم العثور على الكاميرا", { cause: 404 }));
    }

    const camera = await cameraModel.findByIdAndUpdate(
        cameraId,
        {
            fual,
            fualOutsideGenerator: fualOutsideGenerator ? +fualOutsideGenerator : 0, // إذا كانت القيمة undefined، اضبطها على 0
            fuelPercentageInGenerator,
        },
        { new: true }
    );

    if (!camera) {
        return next(new Error("تعذر تحديث الوقود", { cause: 400 }));
    }

    return res.status(200).json({
        message: "تم التحديث بنجاح",
        fual: camera.fual,
        fualOutsideGenerator: camera.fualOutsideGenerator,
        fuelPercentageInGenerator: camera.fuelPercentageInGenerator,
        totalFual: camera.fual + camera.fualOutsideGenerator,
    });
};
export const startGenerator = async (req, res, next) => {
    const { cameraId } = req.params;

    const camera = await cameraModel.findById(cameraId);
    if (!camera) {
        return next(new Error("لم يتم العثور على الكاميرا", { cause: 404 }));
    }

    // تحقق مما إذا كان المولد يعمل بالفعل
    if (camera.isGeneratorOn) {
        return next(new Error("المولد يعمل بالفعل", { cause: 400 }));
    }

    // قم بتحديث حالة المولد ليكون في وضع التشغيل
    camera.isGeneratorOn = true;
    camera.openingTime = moment().format('MM/DD/YYYY HH:mm');
    camera.fuelAtStart = camera.fual; // تسجيل مستوى الوقود الحالي عند بداية التشغيل
    camera.generatorLog.push({ action: "start", timestamp: new Date() });

    await camera.save();
    //تم تقليل الوقود بمقدار لتر واحد. الوقود الحال
    // تقليل الوقود كل ساعة (3600000 ملي ثانية = 1 ساعة)
    generatorInterval = setInterval(async () => {
        const currentCamera = await cameraModel.findById(cameraId);
        console.log(currentCamera.fual , "======");
        
        if (currentCamera.fual > 0) {
            // تقليل مستوى الوقود
            currentCamera.fual = Math.max(currentCamera.fual - 1, 0); // التأكد من عدم تجاوز الوقود الصفر
            currentCamera.fuelPercentageInGenerator = Number.parseFloat((currentCamera.fual / 20) * 100).toFixed(2); // assuming maxFualCapacity is 20
            await currentCamera.save();
            console.log("fual changing =====>",
                currentCamera.fual, "L  ",
                moment().format('MM/DD/YYYY HH:mm'));






        } else {
            console.log("تم استهلاك كل الوقود داخل المولد.");
            clearInterval(generatorInterval);
            return next(new Error("تم استهلاك كل الوقود داخل المولد." , { cause: 400 } ))
        }
    }, 10000); // كل ساعة

    return res.status(200).json({
        message: "تم تشغيل المولد بنجاح",
        fual: camera.fual,
        fuelPercentageInGenerator: camera.fuelPercentageInGenerator,
    });
};
export const stopGenerator = async (req, res, next) => {
    const { cameraId } = req.params;

    // تحقق من وجود الكاميرا
    const camera = await cameraModel.findById(cameraId);
    if (!camera) {
        return next(new Error("لم يتم العثور على الكاميرا", { cause: 404 }));
    }

    // تحقق مما إذا كان المولد يعمل
    if (!camera.isGeneratorOn) {
        return next(new Error("المولد ليس قيد التشغيل", { cause: 400 }));
    }

    const closingTime = new Date();
    const fuelConsumed = camera.fuelAtStart - camera.fual; // حساب الوقود المستهلك
    const lastStartLog = camera.generatorLog
        .filter((log) => log.action === "start")
        .slice(-1)[0];

    let duration = null;
    if (lastStartLog) {
        const openingTime = new Date(lastStartLog.timestamp);
        duration = Math.abs(closingTime - openingTime); // المدة الزمنية بالمللي ثانية
    }

    camera.isGeneratorOn = false;

    camera.generatorLog.push({
        action: "stop",
        timestamp: closingTime,
        duration: duration ? duration / 1000 / 60 : null, // تحويل المدة للدقائق
        fuelConsumed: Math.max(fuelConsumed, 0), // التأكد من أن الوقود المستهلك ليس سالبًا
    });

    await camera.save();


    // إيقاف التكرار
    if (generatorInterval) {
        clearInterval(generatorInterval);
        console.log("تم إيقاف المولد.");
    }

    return res.status(200).json({ message: "تم إيقاف المولد بنجاح" });
};
export const getGeneratorUpdates = async (req, res) => {
    const { cameraId } = req.params;

    const camera = await cameraModel.findById(cameraId);
    if (!camera) {
        return res.status(404).json({ message: 'Camera not found' });
    }

    // Return the fuel level and percentage
    return res.status(200).json({
        fual: camera.fual,
        fuelPercentageInGenerator: camera.fuelPercentageInGenerator,
    });
};
export const getGeneratorActivityLast3Days = async (req, res) => {
    const { cameraId } = req.params;

    const camera = await cameraModel.findById(cameraId);
    if (!camera) {
        return res.status(404).json({ message: "لم يتم العثور على الكاميرا" });
    }

    const threeDaysAgo = moment().subtract(3, "days").toDate();

    // تصفية السجل للحصول على العمليات خلال آخر 3 أيام
    const recentActivity = camera.generatorLog.filter(
        (log) => new Date(log.timestamp) >= threeDaysAgo
    );

    const startCount = recentActivity.filter((log) => log.action === "start").length;
    const stopCount = recentActivity.filter((log) => log.action === "stop").length;

    return res.status(200).json({
        message: "تم جلب بيانات النشاط خلال آخر 3 أيام",
        startCount,
        stopCount,
    });
};

export const getGeneratorLogs = async (req, res) => {
    const { cameraId } = req.params;

    const camera = await cameraModel.findById(cameraId);
    if (!camera) {
        return res.status(404).json({ message: "لم يتم العثور على الكاميرا" });
    }

    // تحديد التاريخ الحالي والتاريخ قبل 3 أيام
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const logs = camera.generatorLog
        .filter((log) => new Date(log.timestamp) >= threeDaysAgo) // فلترة السجلات لتكون من آخر 3 أيام فقط
        .map((log, index, allLogs) => {
            if (log.action === "start") {
                const stopLog = allLogs[index + 1] || null;
                return {
                    action: log.action,
                    startTime: log.timestamp,
                    endTime: stopLog ? stopLog.timestamp : null,
                    duration: stopLog ? stopLog.duration : "جاري التشغيل",
                    fuelConsumed: stopLog ? stopLog.fuelConsumed : null,
                };
            }
            return null;
        })
        .filter((entry) => entry !== null)
        .sort((a, b) => new Date(b.startTime) - new Date(a.startTime)); // ترتيب السجلات بشكل تنازلي


    return res.status(200).json({
        message: "سجل تشغيل وإيقاف المولد لآخر 3 أيام",
        logs,
    });
};




export const getAllSoldier = async (req, res, next) => {
    const soldier = await soldierModel.find({}).populate([{
        path: 'currentCamera',
        select: 'name'
    }]).sort({ createdAt: -1 });
    return res.status(200).json({ message: "Done", soldier });
}
export const addSoldier = async (req, res, next) => {
    const { name, phone } = req.params;
    // check soldier availabilty
    if (await soldierModel.findOne({ name, phone })) {
        return next(new Error("العسكري موجود بالفعل", { cause: 400 }));
    }
    const soldier = await soldierModel.create({ name, phone });
    return res.status(201).json({ message: "Done", soldier })

}
export const updateSoldier = async (req, res, next) => {
    const { soldierId } = req.params;

    const soldier = await soldierModel.findById(soldierId);
    if (!soldier) {
        return next(new Error("not register user", { cause: 404 }));
    }
    if (req.body.name) {
        soldier.name = req.body.name;
    }
    if (req.body.phone) {
        soldier.phone = req.body.phone;
    }
    console.log(req.body, soldierId);
    const soldierUpdated = await soldierModel.findByIdAndUpdate(soldierId, req.body, { new: true });
    if (!soldierUpdated) {
        return next(new Error("can not update", { cause: 400 }));
    }
    return res.status(200).json({ message: "Done", soldierUpdated });
}
async function deleteSoldierFromCamera(soldierId) {
    const camera = await cameraModel.updateOne({ "soldiers.soldierId": soldierId }, {
        $pull: {
            soldiers: {
                soldierId: { $in: soldierId }
            }
        }
    });
    return camera;
}
export const deleteSoldier = async (req, res, next) => {
    const { soldierId } = req.params;
    const soldier = await soldierModel.findById(soldierId);
    if (!soldier) {
        return next(new Error('user not found', { cause: 404 }));
    }
    const soldierDeleted = await soldierModel.findByIdAndDelete(soldierId);
    if (!soldierDeleted) {
        return next(new Error("can not delete", { cause: 400 }));
    }
    const camera = await deleteSoldierFromCamera(soldierId);
    return res.status(200).json({ message: "Done", camera });

}
export const addSoldierOnPoint = async (req, res, next) => {
    const { cameraId, soldierId } = req.params;

    // Check if the soldier exists
    const soldier = await soldierModel.findById(soldierId);
    if (!soldier) {
        return next(new Error("Invalid soldier ID", { cause: 400 }));
    }

    // Check if the camera exists
    const camera = await cameraModel.findById(cameraId);
    if (!camera) {
        return next(new Error("Invalid camera ID", { cause: 400 }));
    }

    const soldierExistsInOtherCamera = await cameraModel.findOne({
        'soldiers.soldierId': soldierId
    });

    if (soldierExistsInOtherCamera) {
        return next(new Error("تم تعيين العسكري بالفعل علي نقطة من قبل", { cause: 400 }));
    }

    await soldierModel.findByIdAndUpdate(soldierId, { currentCamera: cameraId }, { new: true });


    // Check if the soldier is already associated with another camera
    //const existingSoldier = camera.soldiers.find(s => s.soldierId.toString() === soldierId);
    //if (existingSoldier) {
    //    return next(new Error("Soldier already associated with this camera", { cause: 400 }));
    //}

    // Associate the soldier with the camera
    camera.soldiers.push({ soldierId, cameraId });
    await camera.save();

    return res.status(200).json({ message: "Soldier added to camera successfully", camera: camera.soldiers });
}
export const updateSoldierOnPoint = async (req, res, next) => {
    const { cameraId, soldierId, newCamera } = req.params;
    const camera = await cameraModel.findOne({ "soldiers.cameraId": cameraId, "soldiers.soldierId": soldierId });
    if (!camera) {
        return next(new Error("هذا العسكري غير موجود في تلك النقطة", { cause: 400 }));
    }

    const cameraUpdated = await cameraModel.findByIdAndUpdate(
        newCamera,
        {
            $set: {
                "soldiers": { cameraId: newCamera, soldierId }
            }
        },
        { new: true }
    );
    await soldierModel.findByIdAndUpdate(
        soldierId,
        {
            $set: {
                "currentCamera": newCamera
            }
        },
        { new: true }
    )

    if (!cameraUpdated) {
        return next(new Error("لم يتم التحديث", { cause: 400 }));
    }

    // إزالة الجندي من النقطة القديمة
    await cameraModel.updateOne(
        { "soldiers.cameraId": cameraId, "soldiers.soldierId": soldierId },
        {
            $pull: { soldiers: { soldierId, cameraId } }
        }
    );
    await soldierModel.updateOne(
        { "currentCamera": cameraId },
        {
            $pull: { currentCamera: cameraId }
        }
    )
    return res.status(200).json({ message: "تم التحديث بنجاح", cameraUpdated });

};




export const generateSoldierReportPDF = async (req, res, next) => {
    try {
        const cameras = await cameraModel.find().populate('soldiers.soldierId');

        // إنشاء مستند PDF جديد
        const pdfDoc = await PDFDocument.create();
        pdfDoc.registerFontkit(fontkit);
        const page = pdfDoc.addPage([600, 800]);

        const arabicFontPath = path.join(__dirname, 'fonts', 'arial.ttf');
        const fontBytes = fs.readFileSync(arabicFontPath);
        const arabicFont = await pdfDoc.embedFont(fontBytes);

        // كتابة العنوان
        page.drawText('تقرير الجنود', {
            x: 250,
            y: 750,
            size: 18,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        let tableStartY = 700;  // بداية موقع الجدول على المحور Y
        let rowHeight = 20;
        let columnWidths = [120, 120, 120, 120]; // إضافة عرض العمود الجديد
        let startX = 550;  // بداية الموقع على المحور X (من اليمين)

        // رسم العناوين (الصف الأول من الجدول)
        const headers = ['اسم السرية', 'اسم النقطة', 'اسم الجندي', 'رقم التلفون'];
        headers.forEach((header, i) => {
            page.drawText(header, {
                x: startX - (i + 1) * columnWidths[i] + 75, // البدء من اليمين
                y: tableStartY + 15,
                size: 12,
                font: arabicFont,
                color: rgb(0, 0, 0),
            });

            // رسم حدود لكل خلية في الصف
            page.drawRectangle({
                x: startX - (i + 1) * columnWidths[i],
                y: tableStartY - rowHeight + 5,
                width: columnWidths[i],
                height: rowHeight,
                borderColor: rgb(0, 0, 0),
                borderWidth: 1,
            });
        });

        tableStartY -= rowHeight;  // الانتقال إلى الصف التالي

        // إضافة بيانات الكاميرات والجنود
        cameras.forEach((camera) => {
            // رسم تفاصيل الجنود
            camera.soldiers.forEach((soldier) => {
                page.drawText(camera.company, {
                    x: startX - columnWidths[0] + 60,
                    y: tableStartY + 10,
                    size: 12,
                    font: arabicFont,
                    color: rgb(0, 0, 0),
                });

                // رسم اسم النقطة (اسم الكاميرا)
                page.drawText(camera.name, {
                    x: startX - columnWidths[0] - columnWidths[1] + 50,
                    y: tableStartY + 10,
                    size: 12,
                    font: arabicFont,
                    color: rgb(0, 0, 0),
                });

                // رسم اسم الجندي
                page.drawText(soldier.soldierId.name, {
                    x: startX - columnWidths[0] - columnWidths[1] - columnWidths[2] + 35,
                    y: tableStartY + 10,
                    size: 12,
                    font: arabicFont,
                    color: rgb(0, 0, 0),
                });

                // رسم رقم الهاتف
                page.drawText(soldier.soldierId.phone, {
                    x: startX - columnWidths[0] - columnWidths[1] - columnWidths[2] - columnWidths[3] + 40,
                    y: tableStartY + 10,
                    size: 12,
                    font: arabicFont,
                    color: rgb(0, 0, 0),
                });

                // رسم الحدود بين خلايا صف الجنود
                for (let i = 0; i < 4; i++) { // تغيير إلى 4 لأنه لدينا 4 أعمدة الآن
                    page.drawRectangle({
                        x: startX - (i + 1) * columnWidths[i],
                        y: tableStartY - rowHeight + 5,
                        width: columnWidths[i],
                        height: rowHeight,
                        borderColor: rgb(0, 0, 0),  // لون الحدود (أسود)
                        borderWidth: 1,
                    });
                }

                tableStartY -= rowHeight; // الانتقال إلى الصف التالي
            });
        });

        // إنهاء الـ PDF وإرساله
        const pdfBytes = await pdfDoc.save();
        const base64PDF = Buffer.from(pdfBytes).toString('base64');
        res.status(200).json({
            message: 'تم إنشاء ملف PDF بنجاح',
            pdf: base64PDF,
        });

    } catch (error) {
        next(error);
    }
};
export const generateFuelReportPDF = async (req, res, next) => {
    const cameras = await cameraModel.find().populate('soldiers.soldierId');
    // Create a new PDF document
    const pdfDoc = await PDFDocument.create();
    pdfDoc.registerFontkit(fontkit);
    const page = pdfDoc.addPage([600, 800]);

    const arabicFontPath = path.join(__dirname, 'fonts', 'arial.ttf');
    const fontBytes = fs.readFileSync(arabicFontPath);
    const arabicFont = await pdfDoc.embedFont(fontBytes);

    // Write the title
    page.drawText('تقرير الوقود للكاميرات', {
        x: 250,
        y: 750,
        size: 18,
        font: arabicFont,
        color: rgb(0, 0, 0),
    });

    let tableStartY = 700;  // Start Y position for the table
    let rowHeight = 20;
    let columnWidths = [105, 105, 105, 105, 105]; // Updated column widths
    let startX = 560;  // Start X position (from the right)
    // Draw headers
    const headers = ['اسم النقطة', 'الوقود باللتر', 'نسبة الوقود', 'وقت الفتح', 'وقت الإغلاق'];
    headers.forEach((header, i) => {
        page.drawText(header, {
            x: startX - (i + 1) * columnWidths[i] + 55,
            y: tableStartY + 15,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // Draw borders for each cell in the header row
        page.drawRectangle({
            x: startX - (i + 1) * columnWidths[i],
            y: tableStartY - rowHeight + 5,
            width: columnWidths[i],
            height: rowHeight,
            borderColor: rgb(0, 0, 0),
            borderWidth: 1,
        });
    });

    tableStartY -= rowHeight;  // Move to the next row

    // Add camera and soldier data including fuel information
    cameras.forEach((camera) => {
        // Draw soldier name
        page.drawText(camera.name, {
            x: startX - columnWidths[0] + 35,
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // Draw fuel amount
        page.drawText(camera?.fual?.toString(), {
            x: startX - columnWidths[0] - columnWidths[1] + 40,
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // // Draw fuel percentage
        page.drawText(camera?.fuelPercentageInGenerator?.toString() ?
            camera?.fuelPercentageInGenerator?.toString() + '%' :
            'لم يتم تحديد النسبة', {
            x: startX - columnWidths[0] - columnWidths[1] - columnWidths[2] + 10,
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // // Draw opening time
        page.drawText(camera?.openingTime ? camera?.openingTime : "لم يتم التشغيل", {
            x: startX - columnWidths[0] - columnWidths[1] - columnWidths[2] - columnWidths[3] + 10,
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // // Draw closing time
        page.drawText(camera?.closingTime ? camera?.closingTime : "لم يتم التشغيل", {
            x: startX - columnWidths[0] - columnWidths[1] - columnWidths[2] - columnWidths[3] - columnWidths[4] + 10,
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // Draw borders for each cell in the soldier row
        for (let i = 0; i < 5; i++) { // Now we have 5 columns
            page.drawRectangle({
                x: startX - (i + 1) * columnWidths[i],
                y: tableStartY - rowHeight + 5,
                width: columnWidths[i],
                height: rowHeight,
                borderColor: rgb(0, 0, 0),
                borderWidth: 1,
            });
        }

        tableStartY -= rowHeight; // Move to the next row


    });

    // Finish the PDF and send it

    const pdfBytes = await pdfDoc.save();
    const base64PDF = Buffer.from(pdfBytes).toString('base64');

    res.status(200).json({
        message: 'تم إنشاء ملف PDF بنجاح',
        pdf: base64PDF,
    });
};
export const generateFuelReportForCameraPDF = async (req, res, next) => {
    const { cameraId } = req.params; // Get cameraId from request parameters
    const camera = await cameraModel.findById(cameraId).populate('soldiers.soldierId');

    if (!camera) {
        return res.status(404).json({ message: 'Camera not found' });
    }

    // Create a new PDF document
    const pdfDoc = await PDFDocument.create();
    pdfDoc.registerFontkit(fontkit);
    const page = pdfDoc.addPage([600, 800]);

    const arabicFontPath = path.join(__dirname, 'fonts', 'arial.ttf');
    const fontBytes = fs.readFileSync(arabicFontPath);
    const arabicFont = await pdfDoc.embedFont(fontBytes);

    // Write the title
    page.drawText(`تقرير الوقود لنقط المنظومة: ${camera.name}`, {
        x: 250,
        y: 750,
        size: 18,
        font: arabicFont,
        color: rgb(0, 0, 0),
    });

    let tableStartY = 700;  // Start Y position for the table
    let rowHeight = 20;
    let columnWidths = [95, 95, 95, 95, 95, 95]; // Updated column widths, removed 'نسبة الوقود'
    let startX = 580;  // Start X position (from the right)

    // Draw headers
    const headers = ['اسم الجندي', 'الوقود باللتر', 'وقت الفتح', 'وقت الإغلاق', 'الكمية المستهلكة', 'وقود اضافي'];
    headers.forEach((header, i) => {
        page.drawText(header, {
            x: startX - (i + 1) * columnWidths[i] + 45,
            y: tableStartY + 15,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // Draw borders for each cell in the header row
        page.drawRectangle({
            x: startX - (i + 1) * columnWidths[i],
            y: tableStartY - rowHeight + 5,
            width: columnWidths[i],
            height: rowHeight,
            borderColor: rgb(0, 0, 0),
            borderWidth: 1,
        });
    });

    tableStartY -= rowHeight;  // Move to the next row

    // Add soldier data including fuel information
    camera.soldiers.forEach((soldier) => {
        // Draw soldier name
        page.drawText(soldier.soldierId.name, {
            x: startX - columnWidths[0] + 25,
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // Draw fuel amount
        page.drawText(camera.fual.toString(), {
            x: startX - columnWidths[0] - columnWidths[1] + 75,
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // Draw opening time 
        page.drawText(camera.openingTime, {
            x: startX - columnWidths[0] - columnWidths[1] - columnWidths[2],
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // Draw closing time
        page.drawText(camera.closingTime, {
            x: startX - columnWidths[0] - columnWidths[1] - columnWidths[2] - columnWidths[3],
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });
        // Draw fuel amount
        page.drawText((camera.fual === 0 ? 0 : 20 - camera.fual).toString(), {
            x: startX - columnWidths[0] - columnWidths[1] - columnWidths[2] - columnWidths[3] - columnWidths[4] + 60,
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });
        // Draw fualOutsideGenerator amount
        page.drawText(camera?.fualOutsideGenerator?.toString() ? camera?.fualOutsideGenerator?.toString() : "لا يوجد", {
            x: startX - columnWidths[0] - columnWidths[1] - columnWidths[2] - columnWidths[3] - columnWidths[4] - columnWidths[5] + 50,
            y: tableStartY + 10,
            size: 12,
            font: arabicFont,
            color: rgb(0, 0, 0),
        });

        // Draw borders for each cell in the soldier row
        for (let i = 0; i < 6; i++) { // Now we have 4 columns
            page.drawRectangle({
                x: startX - (i + 1) * columnWidths[i],
                y: tableStartY - rowHeight + 5,
                width: columnWidths[i],
                height: rowHeight,
                borderColor: rgb(0, 0, 0),
                borderWidth: 1,
            });
        }

        tableStartY -= rowHeight; // Move to the next row
    });

    // Finish the PDF and send it
    const pdfBytes = await pdfDoc.save();
    const base64PDF = Buffer.from(pdfBytes).toString('base64');
    res.status(200).json({
        message: 'تم إنشاء ملف PDF بنجاح',
        pdf: base64PDF,
    });
};
export const generateFuelReportExcel = async (req, res, next) => {
    try {
        const cameras = await cameraModel.find().populate('soldiers.soldierId');

        // Get the Downloads folder path dynamically based on the user's operating system
        const downloadsDir = path.join(os.homedir(), 'Downloads');

        // Ensure the 'Downloads' directory exists
        if (!fs.existsSync(downloadsDir)) {
            return res.status(400).json({ message: 'Downloads directory not found on your system.' });
        }

        // Create a new workbook and worksheet
        const workbook = XLSX.utils.book_new();
        
        // First header row: "1" should take two cells, "2" should take two cells
        const fritHeader = [
            { v: "1", s: { alignment: { horizontal: "center" } } }, // First cell
            { v: "1", s: { alignment: { horizontal: "center" } } }, // Second cell
            { v: "2", s: { alignment: { horizontal: "center" } } }, // Third cell
            { v: "2", s: { alignment: { horizontal: "center" } } }, // Fourth cell
            "3"
        ];

        // Headers for the table data
        const headers = ['اسم النقطة', 'الوقود باللتر', 'نسبة الوقود', 'وقت الفتح', 'وقت الإغلاق'];

        // Prepare the data for the worksheet
        const data = [
            fritHeader,  // Add the custom first header row
            headers, // Add the actual headers
            ...cameras.map((camera) => [
                camera.name,
                camera?.fual?.toString() || 'غير متوفر',
                camera?.fuelPercentageInGenerator?.toString() ? `${camera.fuelPercentageInGenerator}%` : 'غير متوفر',
                camera?.openingTime || 'لم يتم التشغيل',
                camera?.closingTime || 'لم يتم التشغيل',
            ]),
        ];

        // Convert data to worksheet 
        const worksheet = XLSX.utils.aoa_to_sheet(data);

        // Merge cells in the first row for columns 1 and 2
        worksheet['!merges'] = [
            { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }, // Merging "1" in the first two cells
            { s: { r: 0, c: 2 }, e: { r: 0, c: 3 } }, // Merging "2" in the next two cells
        ];

        // Add the worksheet to the workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Fuel Report');

        // Write workbook to a file in the Downloads directory
        const filePath = path.join(downloadsDir, 'fuel_report.xlsx');
        XLSX.writeFile(workbook, filePath);

        // Respond with the file for download
        res.download(filePath, 'fuel_report.xlsx', (err) => { 
            if (err) {
                return next(err); // Handle download error
            } else {
                console.log('Excel file has been downloaded successfully to the Downloads folder.');
            }
        });
    } catch (err) {
        next(err); // Catch and handle any errors
    }
};








// export const generateFuelReportExcel = async (req, res, next) => {
//     try {
//         const cameras = await cameraModel.find().populate('soldiers.soldierId');

//         // Ensure the 'exports' directory exists on the server
//         const exportsDir = path.join(__dirname, 'exports');
//         if (!fs.existsSync(exportsDir)) {
//             fs.mkdirSync(exportsDir, { recursive: true }); // Create the directory if it doesn't exist
//         }

//         // Create a new workbook and worksheet
//         const workbook = XLSX.utils.book_new();
//         const headers = ['اسم النقطة', 'الوقود باللتر', 'نسبة الوقود', 'وقت الفتح', 'وقت الإغلاق'];

//         // Prepare the data for the worksheet
//         const data = [
//             headers, // Add headers as the first row
//             ...cameras.map((camera) => [
//                 camera.name,
//                 camera?.fual?.toString() || 'غير متوفر',
//                 camera?.fuelPercentageInGenerator?.toString() ? `${camera.fuelPercentageInGenerator}%` : 'غير متوفر',
//                 camera?.openingTime || 'لم يتم التشغيل',
//                 camera?.closingTime || 'لم يتم التشغيل',
//             ]),
//         ];

//         // Convert data to worksheet
//         const worksheet = XLSX.utils.aoa_to_sheet(data);

//         // Add the worksheet to the workbook
//         XLSX.utils.book_append_sheet(workbook, worksheet, 'Fuel Report');

//         // File path for the generated Excel file
//         const filePath = path.join(exportsDir, 'fuel_report.xlsx');
        
//         // Write the workbook to the file
//         XLSX.writeFile(workbook, filePath);

//         // Provide the file for download
//         res.download(filePath, 'fuel_report.xlsx', (err) => {
//             if (err) {
//                 return next(err); // Handle download error
//             } else {
//                 console.log('Excel file has been downloaded successfully.');
//             }
//         });
//     } catch (err) {
//         next(err); // Catch and handle any errors
//     }
// };