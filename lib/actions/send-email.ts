'use server';

import Mailjet from 'node-mailjet';

type IAttachment = {
    ContentType: string;
    Filename: string;
    Base64Content: string;
};

type IMessage = {
    From: {
        Email?: string;
        Name?: string;
    };
    To: {Email: string}[];
    TemplateID: number;
    TemplateLanguage: boolean;
    Subject: string;
    Variables: Record<string, string>;
    Attachments: IAttachment[];
};

export type IEmailData = {
    receiver: string | string[];
    templateId: string;
    subject: string;
    variables: Record<string, string>;
};

export const sendEmail = async (emailData: IEmailData) => {
    try {
        const mailjet = Mailjet.apiConnect(process.env.APP_MAILJET_KEY || '', process.env.APP_MAILJET_SECRET || '');
        const {receiver, templateId, subject, variables} = emailData;

        const message: IMessage[] = [
            {
                From: {
                    Email: 'noreply@yigestion.com',
                    Name: 'Contact Yigestion',
                },
                To: (Array.isArray(receiver) ? receiver : [receiver]).map((email) => ({Email: email})),
                TemplateID: parseInt(templateId, 10),
                TemplateLanguage: true,
                Subject: subject,
                Variables: variables,
                Attachments: [],
            },
        ];

        const res = await mailjet.post('send', {version: 'v3.1'}).request({
            Messages: message,
        });
        if (res.response.status !== 200) {
            throw new Error('error mailjet');
        }
        return res.response.status;
    } catch (error) {
        console.error('Error sending email', error);
        throw new Error(error instanceof Error ? error.message : 'Email delivery failed');
    }
};
