import { createInertiaApp } from '@inertiajs/react';

import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

import { initializeTheme } from '@/hooks/use-appearance';

import AdminLayout from '@/layouts/admin-layout';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import PortfolioLayout from '@/layouts/portfolio-layout';

const appName = import.meta.env.VITE_APP_NAME || 'Burhan Ahmad';

void createInertiaApp({

    title: (title) =>
        title ? `${title} - ${appName}` : appName,

    layout: (name) => {

        switch (true) {

            case name === 'welcome':
                return null;

            case name === 'dashboard' || name.startsWith('admin/'):
                return AdminLayout;

            case name.startsWith('portfolio/'):
                return PortfolioLayout;

            case name.startsWith('auth/'):
                return AuthLayout;

            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];

            default:
                return AppLayout;
        }
    },

    strictMode: true,

    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },

    progress: {
        color: '#818CF8',
    },

});

/* Initialize Light and Dark Mode */

initializeTheme();