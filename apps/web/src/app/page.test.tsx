import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Home from './page';

afterEach(cleanup);

describe('home page', () => {
  it('renders the foundation placeholder', () => {
    render(<Home />);

    expect(screen.getByText('Birr Notes foundation')).toBeTruthy();
  });
});
