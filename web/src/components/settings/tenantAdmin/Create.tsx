import React from 'react';

import { Grid2 as Grid } from '@mui/material';
import { Heading2, Heading3, BodyText } from 'components/common/Typography/';
import { TenantForm } from './TenantForm';
import { createTenant } from 'services/tenantService';
import { SubmitHandler } from 'react-hook-form';
import { Tenant } from 'models/tenant';
import { useAppDispatch } from 'hooks';
import { openNotification } from 'services/notificationService/notificationSlice';
import { useNavigate, useRevalidator } from 'react-router';
import { ROUTES, getPath } from 'routes/routes';
import { DetailsContainer } from 'components/common/Layout';

const TenantCreationPage = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const revalidator = useRevalidator();

    const onSubmit: SubmitHandler<Tenant> = async (data) => {
        try {
            await createTenant(data);
            dispatch(openNotification({ text: 'Tenant created successfully!', severity: 'success' }));
            revalidator.revalidate();
            navigate(getPath(ROUTES.SETTINGS_TENANT_ADMIN));
        } catch (error) {
            dispatch(openNotification({ text: 'Unknown error while creating tenant', severity: 'error' }));
            console.error(error);
        }
    };

    const onCancel = () => {
        navigate(getPath(ROUTES.SETTINGS_TENANT_ADMIN));
    };

    return (
        <Grid container maxWidth="md">
            <Grid size={12}>
                <Heading2 decorated mt={0}>
                    Tenant Admin
                </Heading2>
            </Grid>
            <Grid size={12}>
                <BodyText>
                    Create and manage tenant instances, including contact details, branding and site information.
                </BodyText>
            </Grid>
            <DetailsContainer
                gap={4}
                marginTop="2rem"
                marginX={{ xs: '-16px', sm: '0' }}
                width={{ xs: 'calc(100% + 32px)', sm: '100%' }}
            >
                <Grid container spacing={0} direction="column" mb="0.5em" size={12}>
                    <Grid size={12}>
                        <Heading3 weight="bold" sx={{ mb: 0 }}>
                            New Tenant
                        </Heading3>
                    </Grid>
                </Grid>
                <TenantForm onSubmit={onSubmit} submitText="Create tenant" onCancel={onCancel} />
            </DetailsContainer>
        </Grid>
    );
};

export default TenantCreationPage;
