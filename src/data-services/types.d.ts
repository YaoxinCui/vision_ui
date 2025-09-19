
declare interface T_ResponseDataOfSuccess<T_ResponseDataData = any> {
    code:    number;
    message: string;
    data:    T_ResponseDataData;
}

declare interface T_ResponseDataOfFailure {
    code:    number;
    message: string;
}

declare interface T_Camera_Record_Start_Request {
    cameraId: string;
    splitType: number;
    size: number;
}