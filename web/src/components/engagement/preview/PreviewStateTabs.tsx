import React from 'react';
import { ThemeProvider } from '@mui/material';
import { AdminTheme, colors } from 'styles/Theme';
import { TabContext } from '@mui/lab';
import { BrandedTab, BrandedTabList } from 'components/common/Navigation/BrandedTabs';

export type SubmissionStatusTypes = 'Upcoming' | 'Open' | 'Closed' | 'ViewResults';

interface PreviewStateTabsProps {
    selectedState: SubmissionStatusTypes;
    onStateChange: (state: SubmissionStatusTypes) => void;
}

/**
 * Tab selector for switching between engagement preview states.
 * Allows viewing the engagement in different states without modifying the actual engagement.
 */
export const PreviewStateTabs: React.FC<PreviewStateTabsProps> = ({ selectedState, onStateChange }) => {
    const handleChange = (_event: React.SyntheticEvent, newValue: SubmissionStatusTypes) => {
        onStateChange(newValue);
    };

    return (
        <ThemeProvider theme={AdminTheme}>
            <TabContext value={selectedState}>
                <BrandedTabList
                    aria-label="Engagement Preview State Selector"
                    onChange={handleChange}
                    slotProps={{ indicator: { sx: { display: 'none' } } }}
                    sx={{
                        width: '100%',
                        alignSelf: 'flex-end',
                        '& .MuiTabs-indicator': {
                            backgroundColor: colors.surface.blue[70],
                        },
                    }}
                >
                    {['Upcoming', 'Open', 'Closed', 'ViewResults'].map((state) => (
                        <BrandedTab
                            key={state}
                            label={state === 'ViewResults' ? 'View Results' : state}
                            value={state}
                        />
                    ))}
                </BrandedTabList>
            </TabContext>
        </ThemeProvider>
    );
};

export default PreviewStateTabs;
