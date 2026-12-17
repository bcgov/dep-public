import React, { useRef, useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { TabContext, TabPanel } from '@mui/lab';
import { BrandedTab, BrandedTabList } from 'components/common/Navigation/BrandedTabs';

it('preserves selection, focus, keyboard handling and removable content in authoring tabs', () => {
    const remove = jest.fn();
    const keyDown = jest.fn();

    const Example = () => {
        const [selected, setSelected] = useState('0');
        const selectedRef = useRef<HTMLButtonElement>(null);

        return (
            <TabContext value={selected}>
                <BrandedTabList variant="standard" selectionFollowsFocus onChange={(_, value) => setSelected(value)}>
                    <BrandedTab label="First" value="0" disableRipple />
                    <BrandedTab
                        label="Second"
                        value="1"
                        disableRipple
                        ref={selected === '1' ? selectedRef : null}
                        onKeyDown={keyDown}
                    >
                        <span
                            role="button"
                            aria-label="Remove Second"
                            onClick={(event) => {
                                event.stopPropagation();
                                remove();
                            }}
                        >
                            X
                        </span>
                    </BrandedTab>
                </BrandedTabList>
                <TabPanel value="1">Second panel</TabPanel>
                <button onClick={() => selectedRef.current?.focus()}>Focus selected</button>
            </TabContext>
        );
    };

    render(<Example />);
    const first = screen.getByRole('tab', { name: 'First' });
    const second = screen.getByRole('tab', { name: 'Second' });
    fireEvent.click(second);
    expect(second).toHaveAttribute('aria-selected', 'true');
    expect(second).toHaveClass('Mui-selected');
    expect(second).toHaveAttribute('aria-controls', screen.getByRole('tabpanel').id);
    expect(second.querySelector('.tab-label')).not.toBeVisible();
    expect(screen.getByRole('button', { name: 'Remove Second' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Remove Second' }));
    expect(remove).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Focus selected' }));
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: 'Delete' });
    expect(keyDown).toHaveBeenCalledTimes(1);
    fireEvent.focus(first);
    expect(first).toHaveAttribute('aria-selected', 'true');
    expect(second.querySelector('.tab-label')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Remove Second' })).toBeVisible();
});

it('forwards MUI and native props to button and link tabs', () => {
    const onClick = jest.fn();
    const linkRef = React.createRef<HTMLAnchorElement>();

    render(
        <>
            <BrandedTab label="Button" value="button" title="Button title" wrapped onClick={onClick} disableRipple />
            <BrandedTab label="Link" value="link" href="#details" target="_blank" ref={linkRef} disableRipple />
        </>,
    );

    const button = screen.getByRole('tab', { name: 'Button' });
    expect(button).toHaveAttribute('title', 'Button title');
    expect(button).toHaveClass('MuiTab-wrapped');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    const link = screen.getByRole('tab', { name: 'Link' });
    expect(link).toHaveAttribute('href', '#details');
    expect(link).toHaveAttribute('target', '_blank');
    expect(linkRef.current).toBe(link);
});
