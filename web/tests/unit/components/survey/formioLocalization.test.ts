import i18next from 'i18next';

describe('Form.io localization', () => {
    it('translates form labels without changing the app i18next instance', async () => {
        const Webform = require('formiojs/Webform').default;
        const element = document.createElement('div');
        const form = new Webform(element, {
            template: 'bootstrap3',
            language: 'es',
            i18n: { es: { 'Default Label': 'French Label' } },
        });

        try {
            await form.setForm({
                components: [{ type: 'textfield', label: 'Default Label', key: 'myfield', input: true }],
            });

            expect(form.i18next).not.toBe(i18next);
            expect(form.i18next.language).toBe('es');
            expect(form.i18next.t('Default Label')).toBe('French Label');
        } finally {
            form.destroy();
        }
    });
});
