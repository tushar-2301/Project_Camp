import Mailgen from "mailgen";
import nodemailer from "nodemailer";

// the param being passed to sendEmail is options and options should have :
// 1.mailGenContent
// 2.email -- to whom do we want to send the email
// 3.subject    

const sendEmail = async function (options) {
    const mailGenerator = new Mailgen({
        theme: "default",
        product: {
            name: "ProjectCampyy",
            link: "https://taskmanagelink.com",
        },
    });


    const emailHtml = mailGenerator.generate(options.mailGenContent);
    const emailPlainText = mailGenerator.generatePlaintext(
        options.mailGenContent,
    );

    const transport = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        auth: {
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS,
        },
    });

    try {
        const mailInfo = await transport.sendMail({
            from: '"Example Team" <team@example.com>', // sender address
            to: options.email,
            subject: options.subject,
            text: emailPlainText,
            html: emailHtml,
        });
    } catch (err) {
        console.error(
            "Email service failed siliently. Make sure that you have provided your MAILTRAP (the one which provides me a fake inbox) credentials in the .env file",
        ); 
        console.error("Error :", err);
    }
};

const emailVerificationContentGenerator = (username, verficationUrl) => {
    return {
        body: {
            name: username,
            intro: "Welcome to our App! we'are excited to have you on board.",
            action: {
                instructions:
                    "To verify your email please click on the following button",
                button: {
                    color: "#22BC66",
                    text: "Verify email",
                    link: verficationUrl,
                },
            },
            outro: "Need help, or have questions? Just reply to this email, we'd love to help.",
        },
    };
};

const forgotPasswordContentGenerator = (username, passwordResetUrl) => {
    return {
        body: {
            name: username,
            intro: "We got a request to reset the password of your account",
            action: {
                instructions:
                    "To reset your password click on the following button or link",
                button: {
                    color: "#22BC66",
                    text: "Reset password",
                    link: passwordResetUrl,
                },
            },
            outro: "Need help, or have questions? Just reply to this email, we'd love to help.",
        },
    };
};

export {
    emailVerificationContentGenerator,
    forgotPasswordContentGenerator,
    sendEmail,
};
