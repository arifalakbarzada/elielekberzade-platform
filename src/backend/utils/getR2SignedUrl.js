import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import r2 from "../config/r2.js";

const getR2SignedUrl = async (key) => {
    const command = new GetObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key
    });

    const url = await getSignedUrl(
        r2,
        command,
        {
            expiresIn: 3600
        }
    );

    return url;
};

export default getR2SignedUrl;