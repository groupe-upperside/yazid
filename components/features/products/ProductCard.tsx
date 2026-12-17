'use client';
import {PrismicNextImage} from '@prismicio/next';
import {useEffect, useState} from 'react';
import {FaShoppingBasket} from 'react-icons/fa';
import {useStock} from '@/lib/hooks/useStock';
import {getOrderableMetadata} from '@/lib/utils/orderableDates';
import type {Product} from '@/types/product.type';

export default function ProductCard({
    item,
    onProductClick,
    lang,
    notifyStock,
}: {
    lang: string;
    item: Product;
    onProductClick: (p: Product) => void;
    notifyStock: (id: string, outOfStock: boolean) => void;
}) {
    const {data} = useStock(item.product_id);
    const outOfStock = data?.stock !== undefined && data.stock <= 0 && !data.allowOutOfStockPurchases;
    const overlayVisibility = outOfStock ? 'opacity-100 bg-black/65' : 'opacity-0 group-hover:opacity-100 bg-black/75';

    useEffect(() => {
        if (data !== undefined) {
            notifyStock(String(item.product_id), !!outOfStock);
        }
    }, [data, outOfStock, item.product_id, notifyStock]);

    const images = [item.image, ...(item.image2?.url ? [item.image2] : [])];
    const [imgIndex, setImgIndex] = useState(0);

    return (
        <div onClick={outOfStock ? undefined : () => onProductClick(item)}>
            <div className={`group relative mb-3 aspect-square w-full ${outOfStock ? '' : 'cursor-pointer'}`}>
                <PrismicNextImage className="aspect-square w-full object-cover" field={images[imgIndex]} />
                <div
                    className={`absolute inset-0 flex flex-col items-center justify-center p-2.5  opacity-0 transition-opacity ${overlayVisibility}`}
                >
                    {outOfStock ? (
                        <p className="pb-0.5 text-sm font-bold uppercase tracking-widest text-white md:text-base">
                            {lang === 'fr' ? 'Épuisé' : 'Out of stock'}
                        </p>
                    ) : (
                        <>
                            <span className="pb-0.5 text-center text-sm font-bold uppercase tracking-widest text-white md:text-base">
                                {item.product_name}
                            </span>
                            <span className="text-sm font-medium tracking-widest text-white md:text-base">
                                {item.product_price ? item.product_price.toFixed(2).replace('.', ',') : ''}€
                            </span>
                            <div className="mt-4 flex size-10 items-center justify-center rounded-full bg-white">
                                <FaShoppingBasket className="size-6" />
                            </div>
                        </>
                    )}
                </div>
            </div>

            {item.image2?.url && (
                <div className="mb-2 flex items-center justify-center gap-2">
                    {Array.from({length: 3}).map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            aria-label={`Show image ${idx + 1}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                setImgIndex(idx % images.length);
                            }}
                            className={`size-2 rounded-full transition-all ${imgIndex === idx % images.length ? 'bg-gray-600' : 'bg-gray-300'}`}
                        />
                    ))}
                </div>
            )}

            <p className="pb-0.5 text-sm font-bold uppercase tracking-widest md:text-base">{item.product_name}</p>
            <p className="text-sm font-medium tracking-widest text-[#9A9A9A] md:text-base">
                {item.product_price ? item.product_price.toFixed(2).replace('.', ',') : ''}€
            </p>
            <button
                className="snipcart-add-item sr-only"
                data-item-id={item.product_id}
                data-item-name={item.product_name}
                data-item-price={(item.product_price as number).toFixed(2)}
                data-item-url="https://yazid-ichemrahen.com/fr-fr/click-and-collect"
                data-item-image={item.image.url}
                data-item-metadata={getOrderableMetadata(item.orderable_from, item.orderable_to, item.preparation_days)}
            ></button>
        </div>
    );
}
