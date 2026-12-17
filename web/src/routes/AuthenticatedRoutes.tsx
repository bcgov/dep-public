import React from 'react';
import { Navigate, Route } from 'react-router';

import { USER_ROLES } from 'services/userService/constants';
import LazyRoute, { resolveLazyRouteTree } from './LazyRoute';
import { getPath, ROUTES } from './routes';

const AuthenticatedRoutes = resolveLazyRouteTree(
    <Route path="/manage">
        {/* Preview Route with Simplified Layout */}
        <LazyRoute
            ComponentLazy={() => import('routes/AuthGateRoute')}
            handle={{ allowedRoles: [USER_ROLES.VIEW_ENGAGEMENT, USER_ROLES.VIEW_ASSIGNED_ENGAGEMENTS] }}
        >
            <LazyRoute
                path="engagements/:engagementId/preview"
                ComponentLazy={() => import('components/appLayouts/SimplifiedLayout')}
            >
                <LazyRoute index element={<Navigate to="en" replace />} />
                <LazyRoute
                    path=":languageCode"
                    ComponentLazy={() => import('components/engagement/preview/EngagementPreview')}
                    loaderLazy={() => import('components/engagement/preview/engagementPreviewLoader')}
                />
            </LazyRoute>
        </LazyRoute>

        {/* Main Authenticated Routes with Full Layout */}
        <LazyRoute
            id="authenticated-root"
            ComponentLazy={() => import('components/appLayouts/AuthenticatedLayout')}
            ErrorBoundaryLazy={() => import('./NotFound')}
            loaderLazy={() => import('routes/AuthenticatedRootRouteLoader')}
            // Don't show "Home" at the end of every page title - treat as an index page for the app
            handle={{ crumb: () => ({ name: 'Home', isIndex: true, link: getPath(ROUTES.HOME) }) }}
            shouldRevalidate={() => false} // Cache the root loader data for the authenticated area
        >
            <LazyRoute index ComponentLazy={() => import('components/dashboard')} />
            <LazyRoute path="no-access" ComponentLazy={() => import('routes/NoAccess')} />
            <Route
                path="surveys"
                handle={{ crumb: () => ({ name: 'Surveys', isIndex: true, link: getPath(ROUTES.SURVEYS) }) }}
            >
                <LazyRoute index ComponentLazy={() => import('components/survey/listing')} />
                <LazyRoute
                    path="create"
                    ComponentLazy={() => import('components/survey/create')}
                    handle={{ crumb: () => ({ name: 'New Survey' }) }}
                />
                <LazyRoute
                    path=":surveyId"
                    id="survey"
                    loaderLazy={() => import('components/survey/building/SurveyLoader')}
                    ErrorBoundaryLazy={() => import('routes/NotFound')}
                    handle={{
                        crumb: (data: { survey: Promise<{ name: string; id: number }> }) =>
                            data.survey.then((survey) => ({
                                name: survey.name,
                                link: getPath(ROUTES.SURVEY_PREVIEW, { surveyId: survey.id }),
                            })),
                    }}
                    shouldRevalidate={({ currentParams, nextParams, formMethod, actionResult }) => {
                        return (
                            currentParams.surveyId !== nextParams.surveyId ||
                            formMethod !== undefined ||
                            actionResult === 'success'
                        );
                    }}
                >
                    <LazyRoute index element={<Navigate to="preview" replace />} />
                    <LazyRoute path="preview" ComponentLazy={() => import('components/survey/preview')} />
                    <LazyRoute
                        path="build"
                        ComponentLazy={() => import('components/survey/building')}
                        handle={{ crumb: () => ({ name: 'Form Designer' }) }}
                    />
                    <LazyRoute
                        handle={{ crumb: () => ({ name: 'Report Settings' }) }}
                        path="report"
                        ComponentLazy={() => import('components/survey/report')}
                    />
                    <LazyRoute
                        path="submissions"
                        ComponentLazy={() => import('routes/AuthGateRoute')}
                        handle={{
                            allowedRoles: [USER_ROLES.VIEW_APPROVED_COMMENTS],
                            crumb: () => ({ name: 'Submissions' }),
                        }}
                    >
                        <LazyRoute index ComponentLazy={() => import('components/comments/admin/reviewListing')} />
                        <LazyRoute
                            path="all-comments"
                            handle={{ crumb: () => ({ name: 'All Comments' }) }}
                            ComponentLazy={() => import('components/comments/admin/textListing')}
                        />
                        <LazyRoute
                            ComponentLazy={() => import('routes/AuthGateRoute')}
                            handle={{ allowedRoles: [USER_ROLES.REVIEW_COMMENTS] }}
                        >
                            <LazyRoute
                                path=":submissionId/review"
                                handle={{
                                    crumb: (_: unknown, params: { submissionId: string }) => ({
                                        name: `Submission #${params.submissionId}`,
                                    }),
                                }}
                                ComponentLazy={() => import('components/comments/admin/review/CommentReview')}
                            />
                        </LazyRoute>
                    </LazyRoute>
                </LazyRoute>
            </Route>
            <LazyRoute
                path="engagements"
                id="engagement-listing"
                ErrorBoundaryLazy={() => import('routes/NotFound')}
                handle={{
                    // Exclude extraneous "Engagements" when viewing an individual engagement by marking as index page
                    crumb: () => ({ isIndex: true, name: 'Engagements' }),
                    viewSwitcher: () => ({ label: 'View Public Page', href: getPath(ROUTES.PUBLIC_SEARCH) }),
                }}
            >
                <LazyRoute index ComponentLazy={() => import('engagements/listing')} />
                <LazyRoute
                    path="search"
                    element={<Navigate to={getPath(ROUTES.ENGAGEMENTS)} />}
                    loaderLazy={() => import('engagements/public/view').then((m) => m.engagementListLoader)}
                />
                <LazyRoute
                    ComponentLazy={() => import('routes/AuthGateRoute')}
                    handle={{ allowedRoles: [USER_ROLES.CREATE_ENGAGEMENT] }}
                >
                    <LazyRoute
                        path="create"
                        handle={{ crumb: () => ({ name: 'New Engagement' }) }}
                        ComponentLazy={() => import('engagements/admin/config/wizard/CreationWizard')}
                        actionLazy={() => import('engagements/admin/config/EngagementCreateAction')}
                    />
                </LazyRoute>
                <LazyRoute
                    path=":engagementId"
                    id="single-engagement"
                    loaderLazy={() => import('engagements/admin/EngagementLoaderAdmin')}
                    ErrorBoundaryLazy={() => import('routes/NotFound')}
                    handle={{
                        crumb: async (data: { engagement: Promise<{ name: string; id: number }> }) =>
                            data.engagement.then((engagement) => ({
                                name: engagement.name,
                                link: getPath(ROUTES.ENGAGEMENT_DETAILS_CONFIG, {
                                    engagementId: engagement.id,
                                }),
                            })),
                        viewSwitcher: async (data: unknown, _params: unknown, languageId: string) => {
                            const loaderData = data as { engagement: Promise<{ slug: string }> };
                            const slug = (await loaderData.engagement).slug;
                            return {
                                label: 'View Public Page',
                                href: getPath(ROUTES.PUBLIC_ENGAGEMENT_BY_SLUG, {
                                    slug,
                                    language: languageId,
                                }),
                            };
                        },
                    }}
                    shouldRevalidate={({ currentParams, nextParams, formMethod, actionResult }) => {
                        return (
                            currentParams.engagementId !== nextParams.engagementId ||
                            formMethod !== undefined ||
                            actionResult === 'success'
                        );
                    }}
                >
                    <LazyRoute index element={<Navigate to="config" />} />
                    {/* Wraps the tabs with the engagement title and TabContext */}
                    <LazyRoute ComponentLazy={() => import('engagements/admin/view')}>
                        <LazyRoute path="config" ComponentLazy={() => import('engagements/admin/view/ConfigSummary')} />
                        <LazyRoute
                            path="authoring"
                            handle={{ crumb: () => ({ name: 'Authoring' }) }}
                            ComponentLazy={() => import('engagements/admin/view/AuthoringTab')}
                        />
                        <LazyRoute
                            path="metadata"
                            handle={{ crumb: () => ({ name: 'Metadata' }) }}
                            ComponentLazy={() => import('engagements/admin/view/MetadataTab')}
                            actionLazy={() => import('engagements/admin/view/metadataAction')}
                        />
                        <LazyRoute
                            path="files"
                            handle={{ crumb: () => ({ name: 'Files' }) }}
                            ComponentLazy={() => import('engagements/admin/view/FilesTab')}
                        >
                            <LazyRoute
                                path="engagement-files/:fileId"
                                actionLazy={() => import('engagements/admin/view/engagementFilesAction')}
                            />
                            <LazyRoute
                                path="uploaded-files/:fileId"
                                actionLazy={() => import('engagements/admin/view/uploadedFilesAction')}
                            />
                        </LazyRoute>
                        <LazyRoute
                            path="activity"
                            handle={{ crumb: () => ({ name: 'Activity' }) }}
                            ComponentLazy={() => import('routes/UnderConstruction')}
                        />
                        <LazyRoute
                            path="results"
                            handle={{ crumb: () => ({ name: 'Results' }) }}
                            ComponentLazy={() => import('routes/UnderConstruction')}
                        />
                        <LazyRoute
                            path="publish"
                            handle={{ crumb: () => ({ name: 'Publish' }) }}
                            ComponentLazy={() => import('engagements/admin/view/PublishingTab')}
                            actionLazy={() => import('engagements/admin/view/publishingAction')}
                        />
                        <LazyRoute
                            path="*"
                            lazy={() => import('routes/NotFound').then((module) => ({ Component: module.default }))}
                        />
                    </LazyRoute>
                    <LazyRoute
                        actionLazy={() => import('engagements/admin/config/EngagementUpdateAction')}
                        path="config/edit"
                        handle={{ crumb: () => ({ name: 'Edit Configuration' }) }}
                        ComponentLazy={() => import('engagements/admin/config/wizard/ConfigWizard')}
                    />
                    {/* Authoring editing pages — /manage/engagements/:engagementId/authoring/:languageCode/:page */}
                    <LazyRoute
                        path="authoring"
                        handle={{ allowedRoles: [USER_ROLES.EDIT_ENGAGEMENT], crumb: () => ({ name: 'Authoring' }) }}
                    >
                        <LazyRoute
                            path=":languageCode"
                            handle={{ allowedRoles: [USER_ROLES.EDIT_ENGAGEMENT] }}
                            ComponentLazy={() => import('routes/AuthGateRoute')}
                        >
                            <LazyRoute index element={<Navigate to="banner" />} />
                            <LazyRoute
                                ComponentLazy={() => import('engagements/admin/create/authoring/AuthoringContext')}
                            >
                                <LazyRoute
                                    path="banner"
                                    ComponentLazy={() => import('engagements/admin/create/authoring/AuthoringBanner')}
                                    actionLazy={() =>
                                        import('engagements/admin/create/authoring/authoringUpdateAction')
                                    }
                                    handle={{ crumb: () => ({ name: 'Hero Banner' }) }}
                                />
                                <LazyRoute
                                    path="summary"
                                    ComponentLazy={() => import('engagements/admin/create/authoring/AuthoringSummary')}
                                    actionLazy={() =>
                                        import('engagements/admin/create/authoring/authoringUpdateAction')
                                    }
                                    handle={{ crumb: () => ({ name: 'Summary' }) }}
                                />
                                <LazyRoute
                                    path="details"
                                    ComponentLazy={() => import('engagements/admin/create/authoring/AuthoringDetails')}
                                    loaderLazy={() => import('engagements/admin/create/authoring/authoringLoader')}
                                    actionLazy={() =>
                                        import('engagements/admin/create/authoring/authoringUpdateAction')
                                    }
                                    shouldRevalidate={({ actionResult, currentParams, nextParams }) =>
                                        actionResult === 'success' ||
                                        currentParams.languageCode !== nextParams.languageCode
                                    }
                                    handle={{ crumb: () => ({ name: 'Details' }) }}
                                />
                                <LazyRoute
                                    path="feedback"
                                    ComponentLazy={() => import('engagements/admin/create/authoring/AuthoringFeedback')}
                                    loaderLazy={() => import('engagements/admin/create/authoring/authoringLoader')}
                                    actionLazy={() =>
                                        import('engagements/admin/create/authoring/authoringUpdateAction')
                                    }
                                    shouldRevalidate={({ actionResult, currentParams, nextParams }) =>
                                        actionResult === 'success' ||
                                        currentParams.languageCode !== nextParams.languageCode
                                    }
                                    handle={{ crumb: () => ({ name: 'Provide Feedback' }) }}
                                />
                                <LazyRoute
                                    path="results"
                                    ComponentLazy={() => import('engagements/admin/create/authoring/AuthoringResults')}
                                    handle={{ crumb: () => ({ name: 'View Results' }) }}
                                />
                                <LazyRoute
                                    path="subscribe"
                                    ComponentLazy={() =>
                                        import('engagements/admin/create/authoring/AuthoringSubscribe')
                                    }
                                    actionLazy={() =>
                                        import('engagements/admin/create/authoring/authoringUpdateAction')
                                    }
                                    handle={{ crumb: () => ({ name: 'Subscribe' }) }}
                                />
                                <LazyRoute
                                    path="more"
                                    ComponentLazy={() => import('engagements/admin/create/authoring/AuthoringMore')}
                                    loaderLazy={() => import('engagements/admin/create/authoring/authoringLoader')}
                                    actionLazy={() =>
                                        import('engagements/admin/create/authoring/authoringUpdateAction')
                                    }
                                    shouldRevalidate={({ actionResult, currentParams, nextParams }) =>
                                        actionResult === 'success' ||
                                        currentParams.languageCode !== nextParams.languageCode
                                    }
                                    handle={{ crumb: () => ({ name: 'More Engagements' }) }}
                                />
                            </LazyRoute>
                        </LazyRoute>
                    </LazyRoute>
                    <LazyRoute
                        path="comments/:dashboardType"
                        ComponentLazy={() => import('engagements/dashboard/comment')}
                    />
                    <LazyRoute
                        path="dashboard/:dashboardType"
                        ComponentLazy={() => import('components/publicDashboard')}
                    />
                    <LazyRoute path="*" ComponentLazy={() => import('routes/NotFound')} />
                </LazyRoute>
            </LazyRoute>
            <LazyRoute path=":slug">
                <LazyRoute index loaderLazy={() => import('engagements/admin/EngagementLoaderAdmin')} />
                <LazyRoute
                    path="comments/:dashboardType"
                    ComponentLazy={() => import('engagements/dashboard/comment')}
                    handleLazy={() =>
                        import('routes/AuthenticatedViewSwitcherHandles').then((m) => m.adminCommentsBySlugHandle)
                    }
                />
                <LazyRoute
                    path="dashboard/:dashboardType"
                    ComponentLazy={() => import('components/publicDashboard')}
                    handleLazy={() =>
                        import('routes/AuthenticatedViewSwitcherHandles').then((m) => m.adminDashboardBySlugHandle)
                    }
                />
            </LazyRoute>
            <LazyRoute
                id="settings"
                path="settings"
                ComponentLazy={() => import('components/settings')}
                handle={{ crumb: () => ({ name: 'Settings' }) }}
            >
                <LazyRoute
                    ComponentLazy={() => import('routes/AuthGateRoute')}
                    handle={{ allowedRoles: [USER_ROLES.CREATE_ADMIN_USER] }}
                >
                    <LazyRoute index ComponentLazy={() => import('components/settings/redirect')} />
                    <LazyRoute
                        ComponentLazy={() => import('routes/AuthGateRoute')}
                        handle={{ allowedRoles: [USER_ROLES.SUPER_ADMIN] }}
                    >
                        <LazyRoute
                            path="tenant-admin"
                            ComponentLazy={() => import('components/settings/tenantAdmin')}
                        />
                    </LazyRoute>
                    <LazyRoute
                        path="header-and-footer"
                        ComponentLazy={() => import('components/settings/headerAndFooter')}
                    />
                    <LazyRoute path="homepage" ComponentLazy={() => import('components/settings/homepage')} />
                    <LazyRoute path="search" ComponentLazy={() => import('components/settings/search')} />
                    <LazyRoute path="metadata" ComponentLazy={() => import('components/settings/metadata')} />
                    <LazyRoute path="languages" ComponentLazy={() => import('components/settings/languages')} />
                </LazyRoute>
            </LazyRoute>
            <LazyRoute
                path="metadata"
                ComponentLazy={() => import('components/metadataManagement')}
                handle={{ crumb: () => ({ name: 'Metadata Management' }) }}
            />
            <LazyRoute
                path="languages"
                loaderLazy={() => import('engagements/admin/config/LanguageLoader')}
                ComponentLazy={() => import('components/language')}
                handle={{ crumb: () => ({ name: 'Languages' }) }}
            />
            <LazyRoute
                id="tenant-admin"
                path="tenantadmin"
                loaderLazy={() => import('components/tenantManagement/tenantLoader').then((m) => m.allTenantsLoader)}
                ErrorBoundaryLazy={() => import('routes/NotFound')}
                handle={{ crumb: () => ({ name: 'Tenant Admin' }) }}
            >
                <LazyRoute index ComponentLazy={() => import('components/tenantManagement/Listing')} />
                <LazyRoute
                    path="create"
                    ComponentLazy={() => import('components/tenantManagement/Create')}
                    handle={{ crumb: () => ({ name: 'Create Tenant Instance' }) }}
                />
                <LazyRoute
                    id="tenant"
                    path=":tenantShortName"
                    loaderLazy={() => import('components/tenantManagement/tenantLoader')}
                    ErrorBoundaryLazy={() => import('routes/NotFound')}
                    handle={{
                        crumb: (data: { tenant: Promise<{ name: string; short_name: string }> }) =>
                            data.tenant.then((tenant) => ({
                                link: getPath(ROUTES.TENANT_ADMIN_DETAIL, {
                                    tenantShortName: tenant.short_name,
                                }),
                                name: tenant.name,
                            })),
                    }}
                    shouldRevalidate={({ currentParams, nextParams }) => {
                        return currentParams.tenantShortName !== nextParams.tenantShortName;
                    }}
                >
                    <LazyRoute index element={<Navigate to="detail" />} />
                    <LazyRoute path="detail" ComponentLazy={() => import('components/tenantManagement/Detail')} />
                    <LazyRoute
                        path="edit"
                        ComponentLazy={() => import('components/tenantManagement/Edit')}
                        handle={{ crumb: () => ({ name: 'Edit' }) }}
                    />
                </LazyRoute>
            </LazyRoute>
            <LazyRoute
                path="feedback"
                ComponentLazy={() => import('components/feedback/listing')}
                handle={{ crumb: () => ({ name: 'Site Feedback' }) }}
            />
            <LazyRoute path="calendar" ComponentLazy={() => import('routes/UnderConstruction')} />
            <LazyRoute path="reporting" ComponentLazy={() => import('routes/UnderConstruction')} />
            <LazyRoute path="users" handle={{ crumb: () => ({ name: 'User Management' }) }}>
                <LazyRoute index ComponentLazy={() => import('components/userManagement/listing')} />
                <LazyRoute
                    path="search"
                    element={<Navigate to={getPath(ROUTES.USER_MANAGEMENT)} />}
                    loaderLazy={() => import('components/userManagement/userSearchLoader')}
                />
                <LazyRoute
                    path=":userId/details"
                    loaderLazy={() => import('components/userManagement/userDetails/userDetailsLoader')}
                    ComponentLazy={() => import('components/userManagement/userDetails')}
                    handle={{ crumb: () => ({ name: 'User Details' }) }}
                />
            </LazyRoute>
            <LazyRoute
                path="unauthorized"
                ComponentLazy={() => import('routes/Unauthorized')}
                handle={{ crumb: () => ({ name: 'Not Authorized' }) }}
            />
            <LazyRoute path="not-found" ComponentLazy={() => import('routes/NotFound')} />
            <LazyRoute path="*" ComponentLazy={() => import('routes/NotFound')} />
        </LazyRoute>
    </Route>,
);

export default AuthenticatedRoutes;
