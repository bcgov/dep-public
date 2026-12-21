import React, { Suspense } from 'react';

import { Grid2 as Grid, Skeleton } from '@mui/material';
import { Heading2, Heading3, BodyText } from 'components/common/Typography/';
import { TenantForm } from './TenantForm';
import { updateTenant } from 'services/tenantService';
import { SubmitHandler } from 'react-hook-form';
import { Tenant } from 'models/tenant';
import { useAppDispatch, useAppSelector } from 'hooks';
import { openNotification } from 'services/notificationService/notificationSlice';
import { useRouteLoaderData, useNavigate, Await, useRevalidator } from 'react-router';
import { ROUTES, getPath } from 'routes/routes';
import { DetailsContainer } from 'components/common/Layout/Details';

const TenantEditPage = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const revalidator = useRevalidator();
    const loaderData = useRouteLoaderData('tenant');
    const currentTenant = useAppSelector((state) => state.tenant);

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
                        <Heading3 weight="bold">
                            <Suspense fallback={<Skeleton variant="text" width={250} />}>
                                <Await resolve={loaderData.tenant}>{(resolvedTenant) => resolvedTenant?.name}</Await>
                            </Suspense>
                        </Heading3>
                    </Grid>
                </Grid>
                <Suspense
                    fallback={<Skeleton data-testid="loading-skeleton" variant="rounded" width="100%" height={400} />}
                >
                    <Await resolve={loaderData.tenant}>
                        {(resolvedTenant) => {
                            const savedShortName = resolvedTenant?.short_name;
                            const onCancel = () => {
                                navigate(getPath(ROUTES.SETTINGS_TENANT_ADMIN));
                            };
                            const onSubmit: SubmitHandler<Tenant> = async (form) => {
                                try {
                                    await updateTenant(form, savedShortName);
                                    dispatch(
                                        openNotification({ text: 'Tenant updated successfully!', severity: 'success' }),
                                    );
                                    revalidator.revalidate();
                                    // If we are editing the current tenant, we need to change the base URL for the whole app
                                    if (
                                        form.short_name !== savedShortName &&
                                        currentTenant?.short_name == savedShortName
                                    ) {
                                        window.location.href = `/${form.short_name}${getPath(ROUTES.SETTINGS_TENANT_ADMIN)}`;
                                    }
                                    // Otherwise, just navigate to the tenant admin page
                                    navigate(getPath(ROUTES.SETTINGS_TENANT_ADMIN));
                                } catch (error) {
                                    dispatch(
                                        openNotification({
                                            text: 'Unknown error while saving tenant',
                                            severity: 'error',
                                        }),
                                    );
                                    console.error(error);
                                }
                            };
                            return (
                                <TenantForm initialTenant={resolvedTenant} onSubmit={onSubmit} onCancel={onCancel} />
                            );
                        }}
                    </Await>
                </Suspense>
            </DetailsContainer>
        </Grid>
    );
};

export default TenantEditPage;
