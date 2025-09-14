import dayjs from 'dayjs';
import React, { Fragment } from 'react'
import { Col, Modal, ModalBody, ModalHeader, Row } from "reactstrap";

const FaulReport = ({ camGenerator, modelFaul, setModelFaul, name }) => {

    return (
        <Modal size="lg" isOpen={modelFaul} toggle={() => setModelFaul(!modelFaul)}>
            <ModalHeader toggle={() => setModelFaul(!modelFaul)}>
                <i className="fa-solid fa-location-dot main-color fs-3"></i>{" "}
                {name}
            </ModalHeader>
            <ModalBody>
                <Row className="product-row">
                <Col lg={12} sm={12}>
                <div className="p-2">
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th scope="col">م</th>
                                <th scope="col">وقت التشغيل</th>
                                <th scope="col">وقت الإيقاف</th>
                                <th scope="col">المدة</th>
                                <th scope="col">الوقود المستهلك</th>
                            </tr>
                        </thead>
                        <tbody>
                            {camGenerator &&
                                camGenerator?.map((generator, idx) => (
                                    <Fragment key={idx}>
                                        <tr>
                                            <th scope="row">{idx + 1}</th>
                                            <td>{dayjs(generator.startTime).format("YYYY/MM/DD HH:mm")}</td>
                                            <td>{generator.endTime ? dayjs(generator.endTime).format("YYYY/MM/DD HH:mm") : "غير متوفر إلى أن يتم ايقاف المولد"}
                                            </td>
                                            <td>{typeof generator.duration === "number"
                                                ? generator.duration.toFixed(2) + " د"
                                                : "غير متوفر"}</td>
                                            <td>{generator.fuelConsumed} لتر</td>
                                        </tr>
                                    </Fragment>
                                ))}
                        </tbody>
                    </table>
                </div>
            </Col>
                </Row>
            </ModalBody>
        </Modal>
    )
}

export default FaulReport
