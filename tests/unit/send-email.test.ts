/** @jest-environment node */
const request = jest.fn();
jest.mock('node-mailjet', () => ({
    __esModule: true,
    default: {apiConnect: jest.fn(() => ({post: () => ({request})}))},
}));
import {sendEmail} from '@/lib/actions/send-email';
beforeEach(() => request.mockReset());
test('preserves the Mailjet template and both contact recipients', async () => {
    request.mockResolvedValue({response: {status: 200}});
    await expect(
        sendEmail({
            receiver: ['direction@yigestion.com', 'contact@yigestion.com'],
            templateId: '6182504',
            subject: 'Contact',
            variables: {name: 'Alice'},
        }),
    ).resolves.toBe(200);
    expect(request).toHaveBeenCalledWith({
        Messages: [
            expect.objectContaining({
                To: [{Email: 'direction@yigestion.com'}, {Email: 'contact@yigestion.com'}],
                TemplateID: 6182504,
                Variables: {name: 'Alice'},
            }),
        ],
    });
});
test('an upstream rejection does not report success', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    request.mockRejectedValue(new Error('Unavailable'));
    await expect(
        sendEmail({receiver: 'contact@yigestion.com', templateId: '6182504', subject: 'Test', variables: {}}),
    ).rejects.toThrow('Unavailable');
    spy.mockRestore();
});
