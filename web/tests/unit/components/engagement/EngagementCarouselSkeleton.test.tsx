import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { EngagementCarouselSkeleton } from 'components/engagement/EngagementCarouselSkeleton';

jest.mock('components/engagement/TileSkeleton', () => ({
    TileSkeleton: ({ fullWidth }: { fullWidth: boolean }) => (
        <div data-testid="tile-skeleton" data-full-width={String(fullWidth)} />
    ),
}));

describe('EngagementCarouselSkeleton', () => {
    afterEach(() => jest.restoreAllMocks());

    test.each([
        [320, 1, '100%', true],
        [701, 1, '100%', true],
        [702, 2, 'calc(50% - 8px)', true],
        [1060, 2, 'calc(50% - 8px)', true],
        [1061, 3, '343px', false],
    ])('matches carousel sizing at container width %i', (width, count, tileWidth, fullWidth) => {
        jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
        render(<EngagementCarouselSkeleton />);

        const tiles = screen.getAllByTestId('tile-skeleton');
        expect(tiles).toHaveLength(count);
        tiles.forEach((tile) => {
            expect(tile).toHaveAttribute('data-full-width', String(fullWidth));
            expect(tile.parentElement).toHaveStyle({ width: tileWidth });
        });
        expect(tiles[0].closest('[aria-hidden]')).toHaveAttribute('inert');
    });

    test('updates the skeleton count and width when its container resizes', () => {
        const original = global.ResizeObserver;
        let notifyResize = () => {};
        class MockResizeObserver implements ResizeObserver {
            constructor(callback: ResizeObserverCallback) {
                notifyResize = () => callback([], this);
            }
            observe() {}
            unobserve() {}
            disconnect() {}
        }
        global.ResizeObserver = MockResizeObserver;
        let width = 701;
        jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width);
        try {
            render(<EngagementCarouselSkeleton />);
            expect(screen.getAllByTestId('tile-skeleton')).toHaveLength(1);
            width = 702;
            act(() => notifyResize());
            expect(screen.getAllByTestId('tile-skeleton')).toHaveLength(2);
            width = 1061;
            act(() => notifyResize());
            expect(screen.getAllByTestId('tile-skeleton')).toHaveLength(3);
            expect(screen.getAllByTestId('tile-skeleton')[0].parentElement).toHaveStyle({ width: '343px' });
        } finally {
            global.ResizeObserver = original;
        }
    });
});
