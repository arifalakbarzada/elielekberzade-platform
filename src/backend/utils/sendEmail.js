import nodemailer from "nodemailer";

let transporter;


const getTransporter = () => {
    if (transporter) {
        return transporter;
    }

    const user = (
        process.env.GMAIL_USER || ""
    ).trim();

    const pass = (
        process.env.GMAIL_APP_PASSWORD || ""
    ).replace(/\s/g, "");

    if (!user || !pass) {
        throw new Error(
            "GMAIL_USER və GMAIL_APP_PASSWORD təyin edilməyib."
        );
    }

    transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,

        // Bağlantı STARTTLS ilə şifrələnir.
        secure: false,
        requireTLS: true,

        auth: {
            user,
            pass
        },

        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 30000
    });

    return transporter;
};


export const sendRegistrationOtp = async (email, code) => {
    await getTransporter().sendMail({
        from: {
            name:
                process.env.MAIL_FROM_NAME ||
                "Təhsil platforması",

            address: process.env.GMAIL_USER.trim()
        },

        to: email,

        subject: "Email təsdiq kodunuz",

        text: [
            `Təsdiq kodunuz: ${code}`,
            "",
            "Bu kod 5 dəqiqə etibarlıdır.",
            "Kodu heç kimlə paylaşmayın.",
            "",
            "Qeydiyyatı siz başlatmamısınızsa, bu məktubu nəzərə almayın."
        ].join("\n"),

        html: `
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:28px;color:#111827">
                <h2>Email ünvanınızı təsdiqləyin</h2>

                <p>
                    Qeydiyyatı tamamlamaq üçün bu kodu daxil edin:
                </p>

                <div style="padding:20px;background:#f0fdf4;border-radius:12px;text-align:center;font-size:32px;font-weight:bold;letter-spacing:8px;color:#15803d">
                    ${code}
                </div>

                <p>
                    Bu kod <strong>5 dəqiqə</strong> etibarlıdır.
                </p>

                <p>Kodu heç kimlə paylaşmayın.</p>

                <p style="font-size:12px;color:#6b7280">
                    Qeydiyyatı siz başlatmamısınızsa,
                    bu məktubu nəzərə almayın.
                </p>
            </div>
        `
    });
};

export const sendPasswordResetOtp = async (email, code) => {
    await getTransporter().sendMail({
        from: {
            name:
                process.env.MAIL_FROM_NAME ||
                "Təhsil platforması",

            address: process.env.GMAIL_USER.trim()
        },

        to: email,

        subject: "Şifrənizi yeniləmək üçün təsdiq kodu",

        text: [
            `Şifrə bərpa kodunuz: ${code}`,
            "",
            "Bu kod 5 dəqiqə etibarlıdır.",
            "Kodu heç kimlə paylaşmayın.",
            "",
            "Şifrə bərpasını siz başlatmamısınızsa,",
            "bu məktubu nəzərə almayın.",
            "Bu sorğu təkbaşına şifrənizi dəyişmir."
        ].join("\n"),

        html: `
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:28px;color:#111827">
                <h2>Şifrənizi yeniləyin</h2>

                <p>Şifrə bərpasını davam etdirmək üçün kodu daxil edin:</p>

                <div style="padding:20px;background:#eff6ff;border-radius:12px;text-align:center;font-size:32px;font-weight:bold;letter-spacing:8px;color:#2563eb">
                    ${code}
                </div>

                <p>Bu kod <strong>5 dəqiqə</strong> etibarlıdır.</p>

                <p>Kodu heç kimlə paylaşmayın.</p>

                <p style="font-size:12px;color:#6b7280">
                    Şifrə bərpasını siz başlatmamısınızsa,
                    bu məktubu nəzərə almayın.
                    Bu sorğu təkbaşına şifrənizi dəyişmir.
                </p>
            </div>
        `
    });
};