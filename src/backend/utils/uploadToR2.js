import {
    PutObjectCommand
} from "@aws-sdk/client-s3";

import r2 from "../config/r2.js";

const uploadToR2 = async ({
    buffer,
    contentType,
    key
}) => {
    const command =
        new PutObjectCommand({
            Bucket:
                process.env.R2_BUCKET_NAME,

            Key: key,

            Body: buffer,

            ContentType: contentType
        });

    await r2.send(command);

    return key;
};

export default uploadToR2;