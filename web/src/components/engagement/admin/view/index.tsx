import React, { Suspense } from 'react';
import { useRouteLoaderData, Await, useParams } from 'react-router';
import { Engagement } from 'models/engagement';
import { Grid2 as Grid, Skeleton } from '@mui/material';
import { EngagementLoaderAdminData } from 'components/engagement/admin/EngagementLoaderAdmin';
import { RoutedTabs } from 'components/common/Navigation/RoutedTabs';
import { Heading1 } from 'components/common/Typography';
import { StatusLabel } from '../create/authoring/StatusLabel';
import { getPath, ROUTES } from 'routes/routes';

const AdminEngagementView = () => {
    const loaderData = useRouteLoaderData('single-engagement') as EngagementLoaderAdminData;
    const { engagementId } = useParams<{ engagementId: string }>();

    const params = { engagementId: Number.parseInt(engagementId ?? '0') };
    const tabs = [
        { label: 'Configuration', href: getPath(ROUTES.ENGAGEMENT_DETAILS_CONFIG, params) },
        { label: 'Authoring', href: getPath(ROUTES.ENGAGEMENT_DETAILS_AUTHORING, params) },
        { label: 'Metadata', href: getPath(ROUTES.ENGAGEMENT_DETAILS_METADATA, params) },
        { label: 'Files', href: getPath(ROUTES.ENGAGEMENT_DETAILS_FILES, params) },
        { label: 'Activity', href: getPath(ROUTES.ENGAGEMENT_DETAILS_ACTIVITY, params) },
        { label: 'Results', href: getPath(ROUTES.ENGAGEMENT_DETAILS_RESULTS, params) },
        { label: 'Publishing', href: getPath(ROUTES.ENGAGEMENT_DETAILS_PUBLISH, params) },
    ];

    return (
        <Grid container size={12}>
            <Grid size={12} mt={2}>
                <Suspense fallback={<StatusLabel isLoading />}>
                    <Await resolve={loaderData.engagement}>
                        {(engagement: Engagement) => {
                            return <StatusLabel status={Number(engagement?.status_id)} />;
                        }}
                    </Await>
                </Suspense>
            </Grid>
            <Grid>
                <Heading1 mt={1} mb={3}>
                    <Suspense fallback={<Skeleton variant="text" width="400px" />}>
                        <Await resolve={loaderData.engagement}>{(engagement: Engagement) => engagement.name}</Await>
                    </Suspense>
                </Heading1>
            </Grid>
            <Grid size={12} py="2rem">
                <RoutedTabs tabs={tabs} aria-label="Admin Engagement View Tabs" disableFocusRipple />
            </Grid>
        </Grid>
    );
};

export default AdminEngagementView;
