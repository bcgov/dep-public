import React, { Suspense } from 'react';
import { faPlus } from '@fortawesome/pro-regular-svg-icons';
import { faArrowRightLong } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, ButtonBase, Chip, Grid2 as Grid, Skeleton } from '@mui/material';
import { Button } from 'components/common/Input/Button';
import { Heading2, Heading3, BodyText } from 'components/common/Typography/';
import { useAppSelector } from 'hooks';

import { Tenant } from 'models/tenant';
import { Await, useRouteLoaderData } from 'react-router';
import { ROUTES, getPath } from 'routes/routes';
import { RouterLinkRenderer } from 'components/common/Navigation/Link';
import { DetailsContainer } from 'components/common/Layout';

const TenantListingPage = () => {
    const circlePlusIcon = <FontAwesomeIcon icon={faPlus} />;
    const loaderData = useRouteLoaderData('tenant-admin');
    const currentTenant = useAppSelector((state) => state.tenant);

    return (
        <Grid container size={12} maxWidth="md">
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
            <DetailsContainer direction="row" mt="2rem" alignItems="flex-start" size={12}>
                <Grid size={{ xs: 12, sm: 'grow' }}>
                    <Heading3 weight="bold">
                        Tenant instances{' '}
                        <Suspense>
                            <Await resolve={loaderData.tenants}>
                                {(resolvedTenants) => <span>({resolvedTenants.length})</span>}
                            </Await>
                        </Suspense>
                    </Heading3>
                </Grid>
                <Grid size="auto">
                    <Button
                        LinkComponent={RouterLinkRenderer}
                        variant="primary"
                        icon={circlePlusIcon}
                        href={getPath(ROUTES.SETTINGS_TENANT_ADMIN_CREATE)}
                    >
                        Add Tenant
                    </Button>
                </Grid>

                <Grid container size={12} gap="1em">
                    <Suspense
                        fallback={[...Array(5)].map((_, index) => (
                            <Grid size={12} key={index}>
                                <Skeleton variant="rounded" height="58px" />
                            </Grid>
                        ))}
                    >
                        <Await resolve={loaderData.tenants} errorElement={<p>Could not load tenants</p>}>
                            {(resolvedTenants: Tenant[]) => (
                                <>
                                    {[...resolvedTenants]
                                        .sort((tenantA, tenantB) => {
                                            if (tenantA.short_name === currentTenant.short_name) return -1;
                                            if (tenantB.short_name === currentTenant.short_name) return 1;
                                            return 0;
                                        })
                                        .map((tenant) => {
                                            const isCurrentTenant = tenant.short_name === currentTenant.short_name;
                                            return (
                                                <ButtonBase
                                                    LinkComponent={RouterLinkRenderer}
                                                    aria-current={isCurrentTenant ? 'true' : undefined}
                                                    href={getPath(ROUTES.SETTINGS_TENANT_ADMIN_EDIT, {
                                                        tenantShortName: tenant.short_name,
                                                    })}
                                                    sx={{
                                                        display: 'flex',
                                                        width: '100%',
                                                        justifyContent: 'space-between',
                                                        padding: '1em',
                                                        borderRadius: '8px',
                                                        backgroundColor: isCurrentTenant ? 'blue.20' : 'white',
                                                        borderColor: isCurrentTenant ? 'primary.main' : 'gray.50',
                                                        borderStyle: 'solid',
                                                        borderWidth: '1px',
                                                    }}
                                                    key={tenant.short_name}
                                                >
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                        <BodyText bold>{tenant.name}</BodyText>
                                                        {isCurrentTenant && (
                                                            <Chip label="Current" size="small" color="primary" />
                                                        )}
                                                    </Box>
                                                    <FontAwesomeIcon fontSize={'1.5rem'} icon={faArrowRightLong} />
                                                </ButtonBase>
                                            );
                                        })}
                                </>
                            )}
                        </Await>
                    </Suspense>
                </Grid>
            </DetailsContainer>
        </Grid>
    );
};

export default TenantListingPage;
