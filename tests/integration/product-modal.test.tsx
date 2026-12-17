import {StrictMode} from 'react';
import {act, fireEvent, render, screen} from '@testing-library/react';
import ProductModal from '@/components/features/products/ProductModal';
import {useCartItems} from '@/lib/hooks/useSnipcart';
import {useStock} from '@/lib/hooks/useStock';
import type {Product} from '@/types/product.type';
import type {SnipCartItem} from '@/types/snipcart.type';

jest.mock('@/components/common/ContentRichText', () => ({__esModule: true, default: () => null}));
jest.mock('next/navigation', () => ({usePathname: () => '/fr-fr/click-and-collect'}));
jest.mock('@prismicio/next', () => ({
    PrismicNextImage: ({field}: {field: {url: string}}) =>
        require('react').createElement('img', {src: field.url, alt: ''}),
}));
jest.mock('@/lib/hooks/useSnipcart', () => ({useCartItems: jest.fn()}));
jest.mock('@/lib/hooks/useStock', () => ({useStock: jest.fn()}));

const product = (id: number, name: string, min = 1): Product => ({
    product_id: id,
    product_name: name,
    product_price: 10,
    product_min_quantity: min,
    product_allergens: 'Allergens',
    product_description: [],
    image: {
        url: `https://example.com/${id}.jpg`,
        alt: '',
        dimensions: {width: 100, height: 100},
        copyright: null,
        id: `image-${id}`,
        edit: {x: 0, y: 0, zoom: 1, background: 'transparent'},
    },
    image2: {
        url: `https://example.com/${id}-2.jpg`,
        alt: '',
        dimensions: {width: 100, height: 100},
        copyright: null,
        id: `image-${id}-2`,
        edit: {x: 0, y: 0, zoom: 1, background: 'transparent'},
    },
});
const first = product(1, 'Cake - Chocolate', 2),
    second = product(2, 'Cake - Vanilla');
const props = {open: true, product: first, linkedProducts: [second], onClose: jest.fn()};
const addButton = () => screen.getByRole('button', {name: 'Ajouter au panier'});
const cart = (items: SnipCartItem[] = []) =>
    jest.mocked(useCartItems).mockReturnValue({items, total: 0, itemsTotal: 0, discounts: [], totalSaved: 0});
const stock = (quantity: number, allowOutOfStockPurchases = false) =>
    jest
        .mocked(useStock)
        .mockReturnValue({data: {stock: quantity, allowOutOfStockPurchases}} as ReturnType<typeof useStock>);
const item = (id: number, quantity: number): SnipCartItem => ({
    id: String(id),
    uniqueId: String(id),
    name: 'Cake',
    price: 10,
    quantity,
    image: '',
});
beforeEach(() => {
    jest.clearAllMocks();
    cart();
    stock(20);
    document.body.style.overflow = '';
});
afterEach(() => {
    document.body.style.overflow = '';
});

test('closed dialogs do not request stock and reopening resets the selected variant and gallery', () => {
    const {rerender, container} = render(<ProductModal {...props} open={false} />);
    expect(jest.mocked(useStock)).not.toHaveBeenCalled();
    rerender(<ProductModal {...props} />);
    fireEvent.click(screen.getByRole('radio', {name: 'Cake - Vanilla'}));
    fireEvent.click(screen.getByRole('button', {name: 'Show image 2'}));
    expect(container.querySelector('img')?.src).toBe('https://example.com/2-2.jpg');
    rerender(<ProductModal {...props} open={false} />);
    rerender(<ProductModal {...props} />);
    expect(screen.getByRole('heading', {level: 2})).toHaveTextContent('Cake - Chocolate');
    expect(container.querySelector('img')?.src).toBe('https://example.com/1.jpg');
    expect(addButton()).toHaveAttribute('data-item-quantity', '2');
});

test('late cart readiness updates the initial quantity but notifications preserve a manual choice', () => {
    const {rerender} = render(<ProductModal {...props} />);
    expect(addButton()).toHaveAttribute('data-item-quantity', '2');
    cart([item(1, 4)]);
    rerender(<ProductModal {...props} />);
    expect(addButton()).toHaveAttribute('data-item-quantity', '4');
    fireEvent.click(screen.getByRole('button', {name: 'Augmenter la quantité'}));
    cart([item(1, 4), item(2, 1)]);
    rerender(<ProductModal {...props} />);
    expect(addButton()).toHaveAttribute('data-item-quantity', '5');
});

test('switching variants resets image and quantity without replacing the focused option', () => {
    cart([item(1, 3), item(2, 6)]);
    const {container} = render(<ProductModal {...props} />);
    fireEvent.click(screen.getByRole('button', {name: 'Augmenter la quantité'}));
    fireEvent.click(screen.getByRole('button', {name: 'Show image 2'}));
    const vanilla = screen.getByRole('radio', {name: 'Cake - Vanilla'});
    act(() => vanilla.focus());
    fireEvent.click(vanilla);
    expect(vanilla).toHaveFocus();
    expect(addButton()).toHaveAttribute('data-item-quantity', '6');
    expect(container.querySelector('img')?.src).toBe('https://example.com/2.jpg');
});

test('a new root product resets the modal session', () => {
    const {rerender} = render(<ProductModal {...props} />);
    fireEvent.click(screen.getByRole('button', {name: 'Augmenter la quantité'}));
    rerender(<ProductModal {...props} product={second} linkedProducts={[first]} />);
    expect(screen.getByRole('heading', {level: 2})).toHaveTextContent('Cake - Vanilla');
    expect(addButton()).toHaveAttribute('data-item-quantity', '1');
});

test('stock updates cap the quantity and disable purchases below the minimum', () => {
    cart([item(1, 8)]);
    const {rerender} = render(<ProductModal {...props} />);
    stock(3);
    rerender(<ProductModal {...props} />);
    expect(addButton()).toHaveAttribute('data-item-quantity', '3');
    stock(1);
    rerender(<ProductModal {...props} />);
    expect(addButton()).toBeDisabled();
    stock(1, true);
    rerender(<ProductModal {...props} />);
    expect(addButton()).toBeEnabled();
    expect(addButton()).toHaveAttribute('data-item-quantity', '8');
});

test('scroll locking survives Strict Mode and restores the previous value when closed', () => {
    document.body.style.overflow = 'clip';
    const {rerender} = render(
        <StrictMode>
            <ProductModal {...props} />
        </StrictMode>,
    );
    expect(document.body.style.overflow).toBe('hidden');
    rerender(
        <StrictMode>
            <ProductModal {...props} open={false} />
        </StrictMode>,
    );
    expect(document.body.style.overflow).toBe('clip');
});
