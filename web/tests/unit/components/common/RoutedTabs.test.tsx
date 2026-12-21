import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { RoutedTabs } from 'components/common/Navigation/RoutedTabs';

const tabs = [
    { label: 'Files', href: '/manage/engagements/42/files' },
    { label: 'Uploaded files', href: '/manage/engagements/42/files/uploaded-files' },
    { label: 'Results', href: '/manage/engagements/42/results' },
];

const renderRoute = (initialPath: string) => {
    const CurrentPath = () => <div data-testid="pathname">{useLocation().pathname}</div>;
    render(
        <MemoryRouter initialEntries={[initialPath]}>
            <CurrentPath />
            <Routes>
                <Route path="/manage/engagements/42" element={<RoutedTabs tabs={tabs} aria-label="Engagement tabs" />}>
                    <Route index element={<Navigate to="files" replace />} />
                    <Route path="files" element={<div>Files content</div>} />
                    <Route path="files/engagement-files/:fileId" element={<div>Engagement file content</div>} />
                    <Route path="files/uploaded-files/:fileId" element={<div>Uploaded file content</div>} />
                    <Route path="results" element={<div>Results content</div>} />
                    <Route path="*" element={<div>Not found</div>} />
                </Route>
            </Routes>
        </MemoryRouter>,
    );
};

it('selects the most specific tab for nested routes and follows tab links', async () => {
    renderRoute('/manage/engagements/42/files/uploaded-files/123?view=detail#document');

    expect(screen.getByRole('tab', { name: 'Uploaded files' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Files' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByText('Uploaded file content')).toBeVisible();
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Results' }));
    expect(await screen.findByText('Results content')).toBeVisible();
    expect(screen.getByTestId('pathname')).toHaveTextContent('/manage/engagements/42/results');
    expect(screen.getByRole('tab', { name: 'Results' })).toHaveAttribute('aria-selected', 'true');
});

it('keeps the parent tab selected for a nested route without its own tab', () => {
    renderRoute('/manage/engagements/42/files/engagement-files/123');

    expect(screen.getByRole('tab', { name: 'Files' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Engagement file content')).toBeVisible();
});

it('renders navigation without a selected tab when no path matches', () => {
    renderRoute('/manage/engagements/42/files-other');

    expect(screen.getByRole('tablist', { name: 'Engagement tabs' })).toBeVisible();
    expect(screen.getByText('Not found')).toBeVisible();
    for (const tab of screen.getAllByRole('tab')) {
        expect(tab).toHaveAttribute('aria-selected', 'false');
    }
});

it('renders the outlet when the index route redirects to a tab', async () => {
    renderRoute('/manage/engagements/42');

    expect(await screen.findByText('Files content')).toBeVisible();
    expect(screen.getByRole('tab', { name: 'Files' })).toHaveAttribute('aria-selected', 'true');
});
