import { Grid2 as Grid } from '@mui/material';
import { Heading1 } from 'components/common/Typography';
import React from 'react';
import { USER_ROLES } from 'services/userService/constants';
import { RoutedTabs } from 'components/common/Navigation/RoutedTabs';
import { getPath, ROUTES } from 'routes/routes';
import { useAppSelector } from 'hooks';

type settingsTabKey = 'TENANT_ADMIN' | 'HEADER_AND_FOOTER' | 'HOMEPAGE' | 'SEARCH' | 'METADATA' | 'LANGUAGES';
type settingsTab = (typeof ROUTES)[`SETTINGS_${settingsTabKey}`];

const createTab = (label: string, link: settingsTab, requiredRoles: string[] = [USER_ROLES.CREATE_ADMIN_USER]) => ({
    label,
    link,
    requiredRoles,
});

const Settings = () => {
    const user = useAppSelector((state) => state.user);
    const userRoles = user?.roles || [];
    const tabs = [
        createTab('Tenant admin', ROUTES.SETTINGS_TENANT_ADMIN, [USER_ROLES.SUPER_ADMIN]),
        createTab('Header and footer', ROUTES.SETTINGS_HEADER_AND_FOOTER),
        createTab('Homepage', ROUTES.SETTINGS_HOMEPAGE),
        createTab('Search', ROUTES.SETTINGS_SEARCH),
        createTab('Metadata', ROUTES.SETTINGS_METADATA),
        createTab('Languages', ROUTES.SETTINGS_LANGUAGES),
    ].filter((tab) => tab.requiredRoles.some((role) => userRoles.includes(role)));

    return (
        <Grid container direction="column" size={12}>
            <Heading1>Settings</Heading1>

            <RoutedTabs
                tabs={tabs.map((tab) => ({ label: tab.label, href: getPath(tab.link) }))}
                aria-label="settings tabs"
            />
        </Grid>
    );
};

export default Settings;
