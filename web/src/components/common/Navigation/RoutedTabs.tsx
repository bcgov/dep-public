import React, { Suspense } from 'react';
import { Box } from '@mui/material';
import { matchPath, Outlet, useLocation } from 'react-router';
import { BrandedTab, BrandedTabList } from './BrandedTabs';
import { RouterLinkRenderer } from './Link';

interface RoutedTab {
    label: string;
    href: string;
}

interface RoutedTabsProps {
    tabs: readonly RoutedTab[];
    'aria-label': string;
    disableFocusRipple?: boolean;
}

export const RoutedTabs = ({ tabs, 'aria-label': ariaLabel, disableFocusRipple }: RoutedTabsProps) => {
    const { pathname } = useLocation();
    const activeTab = tabs.reduce<RoutedTab | undefined>((best, tab) => {
        const match = matchPath({ path: tab.href, end: false }, pathname);
        if (!match || (best && best.href.length >= tab.href.length)) {
            return best;
        }
        return tab;
    }, undefined);

    const outlet = (
        <Suspense>
            <Outlet />
        </Suspense>
    );

    return (
        <>
            <BrandedTabList aria-label={ariaLabel} value={activeTab?.href ?? false}>
                {tabs.map((tab) => (
                    <BrandedTab
                        key={tab.href}
                        value={tab.href}
                        label={tab.label}
                        disableFocusRipple={disableFocusRipple}
                        LinkComponent={RouterLinkRenderer}
                        href={tab.href}
                    />
                ))}
            </BrandedTabList>
            <Box my="2rem">{outlet}</Box>
        </>
    );
};
