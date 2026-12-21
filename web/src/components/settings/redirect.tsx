import React from 'react';
import { Navigate } from 'react-router';
import { useAppSelector } from 'hooks';
import { USER_ROLES } from 'services/userService/constants';

// Redirect user to the default settings tab when clicking on the "settings" link from the sidebar
// If user has super admin role, redirect to the tenant admin tab
// Otherwise, redirect to the header and footer tab
export default function SettingsRedirect() {
    const user = useAppSelector((state) => state.user);
    const isSuperAdmin = user.roles.includes(USER_ROLES.SUPER_ADMIN);
    if (isSuperAdmin) {
        return <Navigate to="tenant-admin" />;
    }
    return <Navigate to="header-and-footer" />;
}
