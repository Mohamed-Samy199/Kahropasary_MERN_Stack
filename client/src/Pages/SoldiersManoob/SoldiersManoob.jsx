import React, { Fragment, useContext, useEffect, useState } from 'react'
import * as Yup from "yup";
import { baseUrl, headers } from '../../Utils/baseUrl';
import { useFormik } from 'formik';
import axios from 'axios';
import { toast } from "react-toastify";
import { Link } from 'react-router-dom';
import { CameraContext } from '../../Context/camera';


const SoldiersManoob = () => {
    const { soldiers, setSoldiers } = useContext(CameraContext);
    const [loading, setLoading] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [selectedSoldierId, setSelectedSoldierId] = useState(null);



    let validationSchema = Yup.object({
        name: Yup.string().required("يجب كتابة اسم العسكري"),
        phone: Yup.string().required("يجب كتابة رقم التلفون").matches(/^(010|011|012|015)\d{8}$/, "رقم الهاتف يجب أن يتكون من 11 رقمًا ويبدأ بأحد الأرقام: 010, 011, 012, 015")

    });

    const soldierFormik = useFormik({
        initialValues: {
            name: '',
            phone: '',
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            setLoading(true);  
            if (isUpdating) {
                // تحديث الجندي
                const url = `${baseUrl}/camera/update-soldier/${selectedSoldierId}`;
                try {
                    let response = await axios.patch(url, values);
                    if (response.status === 200) {
                        toast.success("تم تحديث العسكري بنجاح");
                        setSoldiers(soldiers.map(soldier =>
                            soldier._id === selectedSoldierId ? { ...soldier, name: values.name, phone: values.phone } : soldier
                        ));
                        resetForm();
                        setIsUpdating(false);
                        setSelectedSoldierId(null);
                        setLoading(false);
                    }
                } catch (error) {
                    toast.error(error.response.data.message);
                    setLoading(false);
                }
            } else {
                // إضافة جندي جديد
                const url = `${baseUrl}/camera/add-soldier/${values.name}/${values.phone}`;
                try {
                    let response = await axios.post(url, {}, { headers });
                    if (response.status === 201) {
                        toast.success("تم إضافة العسكري للفصيلة");
                        setSoldiers([{ name: values.name, phone: values.phone }, ...soldiers]);
                        resetForm();
                        setLoading(false);
                    }
                } catch (error) {
                    toast.error(error.response.data.message);
                    setLoading(false);
                }
            }
        }
    });

    const handleEditSoldier = (soldier) => {
        soldierFormik.setValues({
            name: soldier.name,
            phone: soldier.phone
        });
        setSelectedSoldierId(soldier._id);
        setIsUpdating(true);
    };

    const handleDeleteSoldier = async (soldierId) => {
        const deleteToast = toast(
            <div className='toast-alert'>
                <p>هل أنت متأكد أنك تريد حذف هذا العسكري؟</p>
                <div className='d-flex align-items-center justify-content-between'>
                <button className='main-btn px-4 py-2' onClick={() => confirmDelete(soldierId)}>نعم</button>
                <button className='main-btn px-4 py-2' onClick={() => toast.dismiss(deleteToast)}>لا</button>
                </div>
            </div>,
            {
                position: "top-center",
                theme: "dark",
                closeButton: false,
                autoClose: false,
            }
        );
    };
    
    const confirmDelete = async (soldierId) => {
        try {
            const soldier = await axios.delete(`${baseUrl}/camera/delete-soldier/${soldierId}`, { headers });
            if (soldier.status === 200) {
                setSoldiers(soldiers.filter(soldier => soldier._id !== soldierId));
                setSelectedSoldierId(null);
                setIsUpdating(false);
                setLoading(false);
                toast.success("تم حذف العسكري");
            }
        } catch (error) {
            //window.location.reload();
            toast.error(error.response.data.message);
        }
    };
    






    return (
        <section className='soldiers'>
            <div className='container-fluid'>
                <div className='row mt-3'>
                    <div className='col-sm-12 col-md-6'>
                        <div className='add-soldier'>
                            <h4 className='text-center fw-bolder-color mt-3 mb-4'>
                                {isUpdating ? 'تعديل بيانات العسكري' : 'إضافة جندي جديد إلى فصيلة المنظومة'}
                            </h4>
                            <form onSubmit={soldierFormik.handleSubmit}>
                                <div className='my-3'>
                                    <input type="text" className="form-control my-2" placeholder="اسم العسكري"
                                        value={soldierFormik.values.name} name="name" onChange={soldierFormik.handleChange} onBlur={soldierFormik.handleBlur} />
                                    {
                                        soldierFormik.errors.name && soldierFormik.touched.name ?
                                            (<div className="alert alert-danger">{soldierFormik.errors.name}</div>) :
                                            (null)
                                    }
                                </div>
                                <div className='my-3'>
                                    <input type="text" className="form-control my-2" placeholder="رقم التلفون"
                                        value={soldierFormik.values.phone} name="phone" onChange={soldierFormik.handleChange} onBlur={soldierFormik.handleBlur} />
                                    {
                                        soldierFormik.errors.phone && soldierFormik.touched.phone ?
                                            (<div className="alert alert-danger">{soldierFormik.errors.phone}</div>) :
                                            (null)
                                    }
                                </div>

                                <div className='my-5 d-flex align-items-center justify-content-between'>
                                    <button style={{ background: "#ef9145" }} type="submit" disabled={!(soldierFormik.dirty && soldierFormik.isValid && !loading)} className="main-btn px-4 py-2">
                                        {!loading ? (isUpdating ? "حفظ التعديلات" : "ضف عسكري للمنظومة") : <i className="fas fa-spinner fa-spin"></i>}
                                    </button>
                                    <Link className="main-btn main-btn px-4 py-2 nav-link" to="/soldiers-point" style={{ background: "#ef9145" }}>ضف عسكري لنقطة</Link>
                                </div>
                            </form>
                        </div>
                    </div>
                    <div className='col-sm-12 col-md-6'>
                        <h4 className='text-center fw-bolder-color mt-3 mb-4'> جنود فصيلة المنظومة</h4>
                        <table className="table table-striped">
                            <thead>
                                <tr>
                                    <th scope="col">م</th>
                                    <th scope="col">اسم الجندي</th>
                                    <th scope="col">رقم التلفون</th>
                                    <th scope="col">تعديل</th>
                                    <th scope="col">حذف</th>

                                </tr>
                            </thead>
                            <tbody>
                                {
                                    soldiers && soldiers.map((soldier, idx) => (
                                        <Fragment key={idx}>
                                            <tr>
                                                <th scope="row">{idx + 1}</th>
                                                <td>{soldier.name}</td>
                                                <td>{soldier.phone}</td>
                                                <td>
                                                    <i className="fa-solid fa-pen-to-square text-success fs-4" style={{ cursor: "pointer" }} onClick={() => handleEditSoldier(soldier)}></i>
                                                </td>
                                                <td>
                                                    <i className="fa-solid fa-trash text-danger fs-4" style={{ cursor: "pointer" }} onClick={() => handleDeleteSoldier(soldier._id)}></i>
                                                </td>
                                            </tr>
                                        </Fragment>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default SoldiersManoob
