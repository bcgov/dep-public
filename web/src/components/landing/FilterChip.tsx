import React from 'react';
import { Link } from 'components/common/Navigation';
import { Chip, ChipProps } from '@mui/material';
import { colors, elevations } from 'styles/Theme';

export const FilterChip = ({
    label,
    linkTo,
    pressed,
    onClick,
    disabled,
    sx,
}: {
    label: string;
    linkTo?: string;
    pressed?: boolean;
    onClick?: () => void;
    disabled?: boolean;
    sx?: ChipProps['sx'];
}) => {
    const getComponent = () => {
        if (disabled) return 'span';
        if (linkTo) return Link;
        return 'button';
    };
    return (
        <Chip
            component={getComponent()}
            to={linkTo && !disabled ? linkTo : undefined}
            type={!disabled && !linkTo ? 'button' : undefined}
            aria-disabled={disabled || undefined}
            aria-pressed={onClick ? pressed : undefined}
            disabled={disabled}
            variant="outlined"
            className={pressed ? 'Mui-active' : undefined}
            onClick={onClick}
            label={label}
            sx={{
                userSelect: 'none',
                cursor: 'pointer',
                borderRadius: '24px',
                '&:focus-visible': {
                    background: 'gray.20',
                    color: 'blue.90',
                    outline: '2px solid #2E5DD7',
                    outlineOffset: '5px',
                },
                '&:hover:not(.Mui-disabled)': {
                    boxShadow: elevations.hover,
                },
                '&:active:not(.Mui-disabled), &.Mui-active:not(.Mui-disabled)': {
                    boxShadow:
                        '0 0 8px 12px rgba(0, 0, 0, 0.10) inset, 0 2px 2px 0 rgba(0, 0, 0, 0.20) inset, 0 2px 6px 0 rgba(0, 0, 0, 0.12) inset',
                    backgroundColor: 'gray.20',
                },
                background: 'white',
                color: 'blue.90',
                border: '1px solid',
                borderColor: 'blue.90',
                height: '44px',
                padding: '0 5px',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '16px',
                boxShadow: elevations.default,

                '&.Mui-disabled, &.Mui-disabled:hover': {
                    opacity: '1',
                    background: 'gray.10',
                    color: colors.type.regular.disabled,
                    cursor: 'not-allowed',
                    boxShadow: elevations.default,
                },
                ...sx,
            }}
        />
    );
};
