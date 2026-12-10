import { Divider, Grid2 as Grid, Stack, Box } from '@mui/material';
import { BodyText } from 'components/common/Typography/Body';
import React, { Suspense, useState } from 'react';
import { ReactComponent as BCLogo } from 'assets/images/BritishColumbiaLogoDarkCropped.svg';
import { Layout, Palette, colors } from 'styles/Theme';
import { faCodePullRequest, faCodeFork } from '@fortawesome/pro-solid-svg-icons';
import { useAppSelector, useAppTranslation } from 'hooks';
import { Unless, When } from 'react-if';
import { Link } from 'components/common/Navigation';
import { VersionInfo } from 'services/versionService';
import { AppConfig } from 'config';
import { IconButton } from 'components/common/Input';
import { useRouteLoaderData, Await } from 'react-router';
import { AuthenticatedRootLoaderData } from 'routes/AuthenticatedRootRouteLoader';
import { getPath, ROUTES } from 'routes/routes';
import { Heading2 } from 'components/common/Typography';
import { FeedbackModal } from 'components/feedback/FeedbackModal';

interface VersionInfoProps {
    label: string;
    version?: string;
    branch?: string;
    commitUrl?: string;
    buildDate?: string;
    isExpanded?: boolean;
    onToggle?: () => void;
}
const VersionInfoDisplay = ({
    label,
    version,
    branch,
    commitUrl,
    buildDate,
    isExpanded,
    onToggle,
}: VersionInfoProps) => {
    return (
        <Stack direction="row" width={{ xs: '100%', sm: 'auto' }} alignItems={{ xs: 'flex-start', md: 'flex-end' }}>
            <Grid
                px="0.5rem"
                display="inline-flex"
                alignItems="baseline"
                justifyContent="center"
                order={{ xs: 2, sm: 1 }}
                sx={{ transform: { xs: 'scaleX(-1)', sm: 'none' }, pl: 0 }}
            >
                {onToggle && (
                    <IconButton
                        backgroundColor={Palette.blue[10]}
                        hoverBackgroundColor={Palette.blue[20]}
                        icon={isExpanded ? faCodePullRequest : faCodeFork}
                        size="24px"
                        iconSize="16px"
                        onClick={onToggle}
                        title={isExpanded ? 'Collapse version info' : 'Expand version info'}
                        iconProps={{ transform: { rotate: 180 } }}
                    />
                )}
            </Grid>
            <BodyText component="div" width="max-content" order={{ xs: 1, sm: 2 }}>
                {label}:{' '}
                <Link
                    color={Palette.gray[90]}
                    bgcolor={Palette.blue[10]}
                    padding="0.1rem 0.3rem"
                    borderRadius="4px"
                    fontFamily="monospace"
                    underline="hover"
                    sx={{ '&:hover': { bgcolor: Palette.blue[20] } }}
                    href={commitUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                >
                    {version || 'unknown'}
                    {branch && branch !== 'unknown' && `@${branch}`}
                </Link>{' '}
                <BodyText width="fit-content" display={isExpanded ? { xs: 'block', md: 'inline-block' } : 'none'}>
                    {buildDate && buildDate !== 'unknown' && `built ${buildDate}`}
                </BodyText>
            </BodyText>
        </Stack>
    );
};

const Footer = () => {
    const { t: translate } = useAppTranslation();
    const isLoggedIn = useAppSelector((state) => state.user.authentication.authenticated);
    const loaderData = useRouteLoaderData('authenticated-root') as AuthenticatedRootLoaderData | undefined;
    const isEngagementPage = document.querySelector('#hero') && document.querySelector('#description');
    const [isVersionExpanded, setIsVersionExpanded] = useState(false);

    const base = 'https://www2.gov.bc.ca/gov/content';

    const moreInfoLinks = [
        { label: translate('footer.moreInfo.home'), to: getPath(ROUTES.PUBLIC_LANDING) }, // Tenant home, not gov.bc.ca
        { label: translate('footer.moreInfo.about'), href: `${base}/about-gov-bc-ca` },
        { label: translate('footer.moreInfo.disclaimer'), href: `${base}/home/disclaimer` },
        { label: translate('footer.moreInfo.privacy'), href: `${base}/home/privacy` },
        { label: translate('footer.moreInfo.accessibility'), href: `${base}/home/accessible-government` },
        { label: translate('footer.moreInfo.copyright'), href: `${base}/home/copyright` },
        { label: translate('footer.moreInfo.contact'), href: `${base}/home/get-help-with-government-services` },
    ];

    return (
        <Grid
            dir="auto"
            container
            component="footer"
            spacing={0}
            mt={isEngagementPage ? 0 : '2rem'}
            aria-label="footer"
        >
            {/* Feedback banner and modal */}
            <FeedbackModal />

            {/* Footer acknowledgement container */}
            <Grid
                size={12}
                p="2rem"
                px={{ xs: '1rem', sm: '2rem' }}
                bgcolor="#252423"
                borderColor="#FBD389"
                sx={{ borderWidth: '4px 0 4px 0', borderStyle: 'solid' }}
            >
                <p
                    style={{
                        color: Palette.background.default,
                        padding: 0,
                        margin: '0 auto',
                        maxWidth: Layout.width.default,
                        width: '100%',
                        fontSize: '14px',
                    }}
                >
                    {translate('footer.acknowledgement')}
                </p>
            </Grid>

            {/* Footer main container */}
            <Grid
                size={12}
                direction="column"
                pt="2rem"
                pb="1.5rem"
                px={{ xs: '1rem', sm: '2rem' }}
                gap={0}
                container
                rowSpacing={2}
            >
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    width="100%"
                    maxWidth={Layout.width.default}
                    mx="auto"
                    flexWrap="nowrap"
                    display="flex"
                    justifyContent="space-between"
                >
                    {/* Footer BC Gov Logo */}
                    <Stack spacing={0.5} height="100%" direction="column" p={0} width={{ xs: '100%', md: '50%' }}>
                        <Link underline="none" href="https://www2.gov.bc.ca">
                            <Box
                                component={BCLogo}
                                p="0.75rem 0.75rem 0.75rem 0"
                                width="8.25rem"
                                maxWidth="100%"
                                alt="Government of British Columbia Logo"
                            />
                        </Link>

                        {/* Footer accessibility paragraph and link */}
                        <BodyText size="small" maxWidth="20.25rem" pb="2rem" m={0}>
                            {translate('footer.statement.sentence') + ' '}
                            <Link
                                color="text.primary"
                                size="small"
                                href="https://www2.gov.bc.ca/gov/content/home/get-help-with-government-services"
                            >
                                {translate('footer.statement.methods')}
                            </Link>
                            {' ' + translate('footer.statement.or') + ' '}
                            <Link
                                color="text.primary"
                                size="small"
                                href="https://www2.gov.bc.ca/gov/content/home/services-a-z"
                            >
                                {translate('footer.statement.centre')}
                            </Link>
                        </BodyText>
                    </Stack>

                    {/* Footer more info */}
                    <Grid
                        container
                        direction="column"
                        width={{ xs: '100%', md: '20rem' }}
                        flexBasis="auto"
                        maxWidth="100%"
                    >
                        <Heading2 sx={{ fontSize: '12px', m: '0 0 1rem', textTransform: 'uppercase' }}>
                            {translate('footer.moreInfo.title')}
                        </Heading2>
                        <ul
                            style={{
                                gap: '0',
                                margin: '0',
                                columns: '2',
                                columnWidth: '50%',
                                padding: '0',
                                listStyleType: 'none',
                            }}
                        >
                            {moreInfoLinks.map((link) => (
                                <li key={link.to ?? link.href} style={{ marginBottom: '1rem' }}>
                                    <Link href={link.href} to={link.to} size="small" color="text.secondary">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Grid>
                </Stack>

                {/* Footer divider */}
                <Divider
                    sx={{
                        mb: '1.5rem',
                        pb: '2rem',
                        borderColor: '#353433',
                        width: '100%',
                        maxWidth: Layout.width.default,
                        ml: 'auto',
                        mr: 'auto',
                    }}
                />

                {/* Footer copyright date */}
                <Grid container width="100%" maxWidth={Layout.width.default} margin="0 auto">
                    <p style={{ margin: '0', fontSize: '14px' }}>
                        © {new Date().getFullYear()} {translate('footer.copyrightNotice')}
                    </p>
                </Grid>
                {/* End of main footer container */}
            </Grid>

            {/* Footer admin area */}
            <Grid
                container
                width="100%"
                py="1.5rem"
                px={{ xs: '1rem', sm: '2rem' }}
                sx={{ backgroundColor: colors.surface.gray[10] }}
            >
                <Grid container maxWidth="100%" width={Layout.width.default} margin="0 auto">
                    {/* Footer login link */}
                    <Unless condition={isLoggedIn}>
                        <Link
                            // Navigate to admin home, triggering login flow
                            to={getPath(ROUTES.HOME)}
                            size="small"
                            color="text.primary"
                        >
                            {translate('footer.login')}
                        </Link>
                    </Unless>

                    {/* Footer version info */}
                    <When condition={isLoggedIn}>
                        <VersionInfoDisplay
                            label={translate('footer.appVersion')}
                            version={AppConfig.version.version}
                            branch={AppConfig.version.branch}
                            commitUrl={AppConfig.version.commitUrl}
                            buildDate={AppConfig.version.buildDate}
                            isExpanded={isVersionExpanded}
                            onToggle={() => setIsVersionExpanded(!isVersionExpanded)}
                        />
                        <When condition={isVersionExpanded}>
                            <Suspense>
                                <Await
                                    resolve={loaderData?.apiVersion}
                                    errorElement={<VersionInfoDisplay label={translate('footer.apiVersion')} />}
                                >
                                    {(apiVersionInfo?: VersionInfo) => (
                                        <VersionInfoDisplay
                                            label={translate('footer.apiVersion')}
                                            version={apiVersionInfo?.version}
                                            branch={apiVersionInfo?.branch}
                                            commitUrl={apiVersionInfo?.commit_url}
                                            buildDate={apiVersionInfo?.build_date}
                                            isExpanded={isVersionExpanded}
                                        />
                                    )}
                                </Await>
                            </Suspense>
                        </When>
                    </When>
                </Grid>
            </Grid>
        </Grid>
    );
};

export default Footer;
