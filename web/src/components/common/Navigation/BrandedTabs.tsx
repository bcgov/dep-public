import React from 'react';
import { Tab, TabProps, Tabs } from '@mui/material';
import { TabList, TabListProps } from '@mui/lab';
import { BodyText } from 'components/common/Typography';
import { colors } from 'components/common';
import { Theme } from '@mui/material/styles';
import { SxProps } from '@mui/system';

export type BrandedTabVariant = 'admin' | 'public';

interface BrandedTabListProps extends TabListProps {
    styleVariant?: BrandedTabVariant;
    value?: string | false;
}

export const BrandedTabList = ({ styleVariant = 'admin', value, sx, ...props }: BrandedTabListProps) => {
    const defaultSx: SxProps<Theme> =
        styleVariant === 'admin'
            ? {
                  width: '100%',
                  '& .MuiTabs-flexContainer': {
                      justifyContent: 'flex-start',
                      borderBottom: '2px solid',
                      borderBottomColor: 'gray.60',
                      width: '100%',
                      minWidth: 'max-content',
                      maxWidth: '700px',
                  },
              }
            : {};

    const listSx: SxProps<Theme> = [defaultSx, ...(Array.isArray(sx) ? sx : [sx])];
    const listProps = {
        ...(styleVariant === 'admin'
            ? {
                  component: 'nav',
                  variant: 'scrollable' as const,
                  slotProps: { indicator: { sx: { display: 'none' } } },
              }
            : {}),
        ...props,
        sx: listSx,
    };

    return value === undefined ? <TabList {...listProps} /> : <Tabs {...listProps} value={value} />;
};

interface BrandedTabOwnProps {
    label: string;
    children?: React.ReactNode;
    icon?: React.ReactNode;
    styleVariant?: BrandedTabVariant;
    value: string;
}

type TabOverrides = 'label' | 'children' | 'icon' | 'value' | 'component' | 'href';
type BrandedTabProps = BrandedTabOwnProps &
    (
        | (Omit<TabProps<'button'>, TabOverrides> & { href?: never })
        | (Omit<TabProps<'a'>, TabOverrides> & { href: string })
    );

export const BrandedTab = ({ label, children, styleVariant = 'admin', icon, sx, ...props }: BrandedTabProps) => {
    const defaultSx: SxProps<Theme> =
        styleVariant === 'admin'
            ? {
                  fontWeight: 'bold',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '48px',
                  padding: '4px 24px 2px 18px',
                  fontSize: '14px',
                  borderRadius: '0px 16px 0px 0px',
                  boxShadow:
                      '0px 1px 5px 0px rgba(0, 0, 0, 0.12), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 3px 1px -2px rgba(0, 0, 0, 0.20)',
                  backgroundColor: 'gray.10',
                  color: 'text.secondary',
                  '&.Mui-selected': {
                      backgroundColor: 'primary.main',
                      borderColor: 'primary.main',
                      color: 'white',
                  },
                  '&:focus-visible': {
                      padding: '4px 20px 2px 14px',
                  },
                  outlineOffset: '-4px',
                  position: 'relative',
                  zIndex: 1,
              }
            : {
                  minWidth: '8.5rem',
                  height: '60px',
                  margin: '0.25rem 2rem',
                  color: colors.type.regular.primary,
                  background: 'transparent',
                  borderRadius: '0rem 1rem 0 0',
                  fontSize: '14px',
                  '&:focus-visible': {
                      outlineOffset: '-6px',
                      padding: '8px 12px',
                  },
              };

    const brandedLabel = (
        <span className="tab-content">
            <span className="tab-label-container">
                <BodyText component="span" size="small" className="tab-label">
                    {label}
                </BodyText>
            </span>
            {children}
        </span>
    );
    const brandedSx: SxProps<Theme> = [
        defaultSx,
        {
            '& .tab-content': {
                display: 'inline-flex',
                alignItems: 'center',
            },
            '& .tab-label-container': {
                display: 'inline-grid',
                alignItems: 'center',
                '& .tab-label, &::before': {
                    gridArea: '1 / 1',
                },
                '&::before': {
                    content: JSON.stringify(label),
                    visibility: 'hidden',
                },
            },
            '&.Mui-selected': {
                '& .tab-label': { visibility: 'hidden' },
                '& .tab-label-container::before': { visibility: 'visible' },
            },
            '&:focus-visible': {
                zIndex: 2,
                border: '4px solid',
                borderColor: 'focus.outer',
                outline: `2px solid`,
                outlineColor: 'focus.inner',
            },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
    ];
    const getTabIcon = () => {
        if (icon == null || typeof icon === 'boolean') {
            return undefined;
        }
        if (typeof icon === 'string' || React.isValidElement(icon)) {
            return icon;
        }
        return <span>{icon}</span>;
    };

    const brandedProps = {
        'aria-label': props['aria-label'] ?? label,
        label: brandedLabel,
        icon: getTabIcon(),
        sx: brandedSx,
        disableFocusRipple: props.disableFocusRipple ?? true,
    };

    if (props.href !== undefined) {
        return <Tab {...props} {...brandedProps} />;
    }

    return <Tab {...props} {...brandedProps} component="button" />;
};
