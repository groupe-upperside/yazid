'use client';

import type {Content} from '@prismicio/client';
import type {SliceComponentProps} from '@prismicio/react';
import {usePathname} from 'next/navigation';
import {useCallback, useMemo, useState} from 'react';

import Divider from '@/components/ui/Divider';
import ProductCard from '@/components/features/products/ProductCard';
import ProductModal from '@/components/features/products/ProductModal';
import SectionTitle from '@/components/ui/SectionTitle';
import {getGridColsClass} from '@/lib/utils/getGridColsClass';

import type {Product} from '@/types/product.type';

/**
 * Props for `ClickAndCollectGrid`.
 */
export type ClickAndCollectGridProps = SliceComponentProps<Content.ClickAndCollectGridSlice>;

const ImageGridComponent = ({slice}: ClickAndCollectGridProps) => {
    const products: Product[] = slice.primary.product ?? [];
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [linkedProducts, setLinkedProducts] = useState<Product[]>([]);

    const [stockMap, setStockMap] = useState<Record<string, boolean>>({});

    const gridColsClass = useMemo(() => getGridColsClass(slice.primary.number_per_row), [slice.primary.number_per_row]);
    const lgGridCols = slice.primary.number_per_row
        ? `lg:grid-cols-${slice.primary.number_per_row - 1}`
        : 'lg:grid-cols-4';

    const pathname = usePathname();
    const localeSegment = pathname.split('/')[1] ?? 'fr';
    const lang = localeSegment.startsWith('en') ? 'en' : 'fr';

    const onProductClick = (item: Product) => {
        setSelectedProduct(item);
        const linkArray: number[] | undefined = item?.linked_products_ids
            ?.split(',')
            .map((x) => parseInt(x.trim(), 10));
        setLinkedProducts(products.filter((p) => p.product_id && linkArray?.includes(p.product_id)) ?? []);
        setModalOpen(true);
    };

    const notifyStock = useCallback((id: string, out: boolean) => {
        setStockMap((prev) => {
            if (prev[id] === out) return prev;
            return {...prev, [id]: out};
        });
    }, []);

    const allKnown = products.length > 0 && Object.keys(stockMap).length === products.length;
    const sortedProducts = allKnown
        ? [
              ...products.filter((p) => !stockMap[String(p.product_id)]),
              ...products.filter((p) => stockMap[String(p.product_id)]),
          ]
        : products;

    return (
        <>
            <div className={`grid grid-cols-1 gap-8 ${lgGridCols} ${gridColsClass}`}>
                {sortedProducts.map((item) => (
                    <ProductCard
                        key={String(item.product_id)}
                        item={item}
                        onProductClick={onProductClick}
                        lang={lang}
                        notifyStock={notifyStock}
                    />
                ))}
            </div>
            <ProductModal
                open={modalOpen}
                linkedProducts={linkedProducts}
                onClose={() => setModalOpen(false)}
                product={selectedProduct}
            />
        </>
    );
};

/**
 * Component for "ClickAndCollectGrid" Slices.
 */
const ClickAndCollectGrid = ({slice}: ClickAndCollectGridProps): React.JSX.Element => {
    const {variation, primary} = slice;

    return (
        <section
            data-slice-type={slice.slice_type}
            data-slice-variation={variation}
            className={'bg-white p-6 font-avenir tracking-widest md:p-20 xl:p-32'}
        >
            <SectionTitle text={primary.grid_title_bold} bold={true} centered={true} />
            <Divider centered={true} />
            <ImageGridComponent slice={slice} index={0} slices={[]} context={undefined} />
        </section>
    );
};

export default ClickAndCollectGrid;
