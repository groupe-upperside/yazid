import {render, screen, fireEvent} from '@testing-library/react';
import QuantityControl from '@/components/ui/QuantityControl';
test('prevents quantities below the minimum and above stock', () => {
    const onChange = jest.fn();
    const {rerender} = render(<QuantityControl value={2} min={2} max={3} onChange={onChange} />);
    expect(screen.getByRole('button', {name: 'Diminuer la quantité'})).toBeDisabled();
    fireEvent.click(screen.getByRole('button', {name: 'Augmenter la quantité'}));
    expect(onChange).toHaveBeenCalledWith(3);
    rerender(<QuantityControl value={3} min={2} max={3} onChange={onChange} />);
    expect(screen.getByRole('button', {name: 'Augmenter la quantité'})).toBeDisabled();
});
