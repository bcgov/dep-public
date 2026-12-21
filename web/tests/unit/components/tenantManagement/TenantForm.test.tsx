import React, { ReactNode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { TenantForm } from 'components/settings/tenantAdmin/TenantForm';
import { Tenant } from 'models/tenant';
import { deleteTenant } from 'services/tenantService';
import { openNotification } from 'services/notificationService/notificationSlice';
import { openNotificationModal } from 'services/notificationModalService/notificationModalSlice';
import { uploadFile } from 'services/uploadedFileService';

const mockDispatch = jest.fn();
const mockNavigate = jest.fn();
const mockRevalidate = jest.fn();
const mockFile = new File(['image-data'], 'banner.png', { type: 'image/png' });
let mockTenants: Tenant[];
let mockTenant: Tenant | undefined;
let mockCurrentTenant: Tenant;

jest.mock('hooks', () => ({
    useAppDispatch: () => mockDispatch,
    useAppSelector: (selector: (state: { tenant: Tenant }) => unknown) => selector({ tenant: mockCurrentTenant }),
}));

jest.mock('react-router', () => ({
    ...jest.requireActual('react-router'),
    useNavigate: () => mockNavigate,
    useRevalidator: () => ({ revalidate: mockRevalidate }),
    useRouteLoaderData: (id: string) => (id === 'tenant-admin' ? { tenants: mockTenants } : { tenant: mockTenant }),
    Await: ({ children, resolve }: { children: (value: unknown) => ReactNode; resolve: unknown }) => (
        <>{children(resolve)}</>
    ),
}));

jest.mock('@mui/material', () => ({
    Box: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    FormGroup: ({ children, onKeyDown }: { children: ReactNode; onKeyDown: React.KeyboardEventHandler }) => (
        <div onKeyDown={onKeyDown}>{children}</div>
    ),
    Skeleton: () => <div />,
}));

jest.mock('components/common/Input', () => ({
    Button: ({
        children,
        onClick,
        disabled,
    }: {
        children: ReactNode;
        onClick?: React.MouseEventHandler<HTMLButtonElement>;
        disabled?: boolean;
    }) => (
        <button type="button" onClick={onClick} disabled={disabled}>
            {children}
        </button>
    ),
    TextField: ({
        title,
        error,
        inputProps,
        instructions,
        counter,
        clearable,
        optional,
        startAdornment,
        ...props
    }: {
        title: string;
        error?: string;
        inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
        instructions?: string;
        counter?: boolean;
        clearable?: boolean;
        optional?: boolean;
        startAdornment?: ReactNode;
    } & React.InputHTMLAttributes<HTMLInputElement>) => (
        <label>
            {title}
            {startAdornment}
            <input {...props} {...inputProps} />
            {error && <span>{error}</span>}
        </label>
    ),
    TextAreaField: ({
        title,
        error,
        instructions,
        counter,
        ...props
    }: {
        title: string;
        error?: string;
        instructions?: string;
        counter?: boolean;
    } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
        <label>
            {title}
            <textarea {...props} />
            {error && <span>{error}</span>}
        </label>
    ),
}));

jest.mock('components/common/Layout', () => ({
    Detail: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

jest.mock('components/common/Typography/', () => ({
    BodyText: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));

jest.mock('components/imageUpload', () => ({
    __esModule: true,
    default: ({
        handleAddFile,
        savedImageName,
    }: {
        handleAddFile: (files: File[]) => void;
        savedImageName: string;
    }) => (
        <div>
            <span data-testid="saved-image-name">{savedImageName}</span>
            <button type="button" onClick={() => handleAddFile([mockFile])}>
                Add banner image
            </button>
            <button type="button" onClick={() => handleAddFile([])}>
                Remove banner image
            </button>
        </div>
    ),
}));

jest.mock('components/imageUpload/UploadGuidelines', () => ({
    UploadGuidelines: () => null,
}));

jest.mock('components/common/Navigation/UnsavedWorkConfirmation', () => ({
    __esModule: true,
    default: () => null,
}));

jest.mock('services/tenantService', () => ({
    deleteTenant: jest.fn(),
}));

jest.mock('services/uploadedFileService', () => ({
    uploadFile: jest.fn(),
}));

jest.mock('services/notificationService/notificationSlice', () => ({
    openNotification: jest.fn((payload) => payload),
}));

jest.mock('services/notificationModalService/notificationModalSlice', () => ({
    openNotificationModal: jest.fn((payload) => payload),
}));

const existingTenant: Tenant = {
    name: 'Tenant One',
    title: 'Tenant title',
    description: 'Tenant description',
    contact_name: 'Contact One',
    contact_email: 'contact@example.com',
    short_name: 'tenantone',
    hero_image_url: 'existing-banner.png',
    hero_image_credit: 'Photographer',
    hero_image_description: 'A banner',
};

const requiredFields: Array<[string, string]> = [
    ['Name', 'Tenant One'],
    ['Full Name', 'Contact One'],
    ['Email', 'contact@example.com'],
    ['shortname', 'newtenant'],
    ['Title', 'Tenant title'],
    ['Description', 'Tenant description'],
];

const fillRequiredFields = () => {
    for (const [placeholder, value] of requiredFields) {
        const input = screen.getByPlaceholderText(placeholder);
        fireEvent.change(input, { target: { value } });
        fireEvent.blur(input);
    }
};

describe('TenantForm', () => {
    beforeEach(() => {
        jest.restoreAllMocks();
        jest.clearAllMocks();
        mockTenants = [existingTenant];
        mockTenant = undefined;
        mockCurrentTenant = { short_name: 'another-tenant', title: '' };
        (deleteTenant as jest.Mock).mockResolvedValue(undefined);
        (uploadFile as jest.Mock).mockResolvedValue({ unique_filename: 'stored-banner.png' });
    });

    test('starts with required fields empty and submission disabled', () => {
        const onCancel = jest.fn();
        render(<TenantForm onSubmit={jest.fn()} onCancel={onCancel} />);

        expect(screen.getByPlaceholderText('Name')).toHaveValue('');
        expect(screen.getByPlaceholderText('shortname')).toHaveValue('');
        expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    });

    test('validates email, short name format, and duplicate short names', async () => {
        const user = userEvent.setup();
        render(<TenantForm onSubmit={jest.fn()} />);

        await user.type(screen.getByPlaceholderText('Email'), 'invalid-email');
        await user.tab();
        expect(await screen.findByText("That doesn't look like a valid email...")).toBeVisible();

        await user.type(screen.getByPlaceholderText('shortname'), 'invalid name');
        await user.tab();
        expect(await screen.findByText('Your input contains invalid symbols')).toBeVisible();

        await user.clear(screen.getByPlaceholderText('shortname'));
        await user.type(screen.getByPlaceholderText('shortname'), existingTenant.short_name);
        await user.tab();
        expect(await screen.findByText('This short name is already in use')).toBeVisible();
        expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });

    test('allows an existing tenant to retain its own short name', async () => {
        const user = userEvent.setup();
        render(<TenantForm initialTenant={existingTenant} onSubmit={jest.fn()} />);

        await user.click(screen.getByPlaceholderText('shortname'));
        await user.tab();

        expect(screen.queryByText('This short name is already in use')).not.toBeInTheDocument();
    });

    test('submits valid form values without uploading an unchanged banner', async () => {
        const onSubmit = jest.fn();
        render(<TenantForm onSubmit={onSubmit} submitText="Create tenant" />);
        fillRequiredFields();

        await userEvent.click(screen.getByRole('button', { name: 'Create tenant' }));

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledWith({
                name: 'Tenant One',
                contact_name: 'Contact One',
                contact_email: 'contact@example.com',
                short_name: 'newtenant',
                title: 'Tenant title',
                description: 'Tenant description',
                hero_image_url: '',
                hero_image_credit: '',
                hero_image_description: '',
            });
        });
        expect(uploadFile).not.toHaveBeenCalled();
    });

    test('submits the form with the Ctrl+Enter shortcut', async () => {
        const onSubmit = jest.fn();
        render(<TenantForm onSubmit={onSubmit} />);
        fillRequiredFields();

        fireEvent.keyDown(screen.getByPlaceholderText('Name'), { key: 'Enter', ctrlKey: true });

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ name: 'Tenant One' }));
        });
    });

    test('uploads a selected banner and submits the saved filename and metadata', async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        render(<TenantForm onSubmit={onSubmit} />);

        await user.click(screen.getByRole('button', { name: 'Add banner image' }));
        expect(screen.getByTestId('saved-image-name')).toHaveTextContent('banner.png');
        await user.type(screen.getByTestId('tenant-form/image-credit'), 'Photographer');
        await user.type(screen.getByTestId('tenant-form/image-description'), 'A banner');
        fillRequiredFields();
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledWith(
                expect.objectContaining({
                    hero_image_url: 'stored-banner.png',
                    hero_image_credit: 'Photographer',
                    hero_image_description: 'A banner',
                }),
            );
        });
        expect(uploadFile).toHaveBeenCalledWith(mockFile, { filename: 'banner.png' });
    });

    test('clearing a saved banner clears its metadata on submit', async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        render(<TenantForm initialTenant={existingTenant} onSubmit={onSubmit} />);

        await user.click(screen.getByRole('button', { name: 'Remove banner image' }));
        expect(screen.getByTestId('tenant-form/image-credit')).toBeDisabled();
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledWith(
                expect.objectContaining({
                    hero_image_url: '',
                    hero_image_credit: '',
                    hero_image_description: '',
                }),
            );
        });
        expect(uploadFile).not.toHaveBeenCalled();
    });

    test('does not submit and reports an upload error when banner upload fails', async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        const error = new Error('Upload failed');
        const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        (uploadFile as jest.Mock).mockRejectedValue(error);
        render(<TenantForm onSubmit={onSubmit} />);

        await user.click(screen.getByRole('button', { name: 'Add banner image' }));
        fillRequiredFields();
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(onSubmit).not.toHaveBeenCalled();
            expect(consoleError).toHaveBeenCalledWith(new Error('Error occurred during banner image upload'));
        });
    });

    test('calls the cancel handler', async () => {
        const user = userEvent.setup();
        const onCancel = jest.fn();
        render(<TenantForm onSubmit={jest.fn()} onCancel={onCancel} cancelText="Go back" />);

        await user.click(screen.getByRole('button', { name: 'Go back' }));

        expect(onCancel).toHaveBeenCalledTimes(1);
    });

    test('confirms and deletes a tenant, then navigates and revalidates', async () => {
        const user = userEvent.setup();
        mockTenant = existingTenant;
        render(<TenantForm initialTenant={existingTenant} onSubmit={jest.fn()} />);

        await user.click(screen.getByRole('button', { name: 'Delete Tenant Instance' }));

        expect(openNotificationModal).toHaveBeenCalledWith(
            expect.objectContaining({
                open: true,
                data: expect.objectContaining({
                    header: 'Delete Tenant Instance?',
                    subHeader: 'Are you sure you want to delete "Tenant One"?',
                }),
                type: 'confirm',
            }),
        );
        const modal = mockDispatch.mock.calls[0][0];
        await modal.data.handleConfirm();

        await waitFor(() => {
            expect(openNotification).toHaveBeenCalledWith({
                severity: 'success',
                text: `Tenant "${existingTenant.short_name}" successfully deleted`,
            });
        });
        expect(deleteTenant).toHaveBeenCalledWith(existingTenant.short_name);
        expect(mockRevalidate).toHaveBeenCalledTimes(1);
        expect(mockNavigate).toHaveBeenCalledWith('/manage/settings/tenant-admin');
    });

    test('notifies when tenant deletion fails', async () => {
        const user = userEvent.setup();
        mockTenant = existingTenant;
        (deleteTenant as jest.Mock).mockRejectedValue(new Error('Delete failed'));
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        render(<TenantForm initialTenant={existingTenant} onSubmit={jest.fn()} />);

        await user.click(screen.getByRole('button', { name: 'Delete Tenant Instance' }));
        const modal = mockDispatch.mock.calls[0][0];
        await modal.data.handleConfirm();

        await waitFor(() => {
            expect(openNotification).toHaveBeenCalledWith({
                severity: 'error',
                text: `Error occurred while trying to delete tenant "${existingTenant.short_name}"`,
            });
        });
        expect(mockNavigate).not.toHaveBeenCalled();
    });
});
