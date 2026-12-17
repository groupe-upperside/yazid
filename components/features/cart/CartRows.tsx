'use client';

import QuantityControl from '@/components/ui/QuantityControl';
import Image from 'next/image';
import type {SnipCartItem} from '@/types/snipcart.type';

type RowProps = {
    i: SnipCartItem;
    handleRemove: (id: string) => Promise<void>;
    handleUpdate: (id: string, quantity: number) => Promise<void>;
    isCheckoutPage?: boolean;
};

import Discount from '@/components/features/cart/Discount';
import StockGuard from '@/components/features/cart/StockGuard';
import {useCartCustomFields, useCartItems} from '@/lib/hooks/useSnipcart';
import {getOrderableWindow} from '@/lib/utils/orderableDates';

const DropDownRow = ({handleRemove, handleUpdate, i}: RowProps) => {
    const minQty = i.minQuantity ?? 1;
    const maxQty = i.maxQuantity ?? 1000;

    return (
        <div key={i.id} className="flex items-stretch gap-4 border-b border-[#707070] pb-4">
            <Image
                unoptimized
                src={i.image}
                alt={i.name}
                width={74}
                height={74}
                className="aspect-square size-[74px] object-cover"
            />
            <div className="flex w-full flex-1 flex-col justify-between py-2">
                <div className="flex w-full items-center justify-between space-x-8">
                    <p className="text-sm font-bold uppercase text-black">{i.name}</p>
                    <button
                        onClick={() => handleRemove(i.uniqueId)}
                        className="text-sm font-bold uppercase text-[#707070]"
                    >
                        x
                    </button>
                </div>
                <div className="flex w-full items-center justify-between space-x-8">
                    <div className="flex items-center gap-2 rounded-full border border-[#707070] px-4 text-sm font-bold text-[#707070]">
                        <QuantityControl
                            value={i.quantity}
                            min={minQty}
                            max={maxQty}
                            onChange={(value) => handleUpdate(i.uniqueId, value)}
                        />
                    </div>
                    <p className="text-sm text-[#707070]">{(i.quantity * i.price).toFixed(2).replace('.', ',')} €</p>
                </div>
            </div>
        </div>
    );
};

const CartRow = ({handleRemove, handleUpdate, i, isCheckoutPage}: RowProps) => {
    const minQty = i.minQuantity ?? 1;
    const maxQty = i.maxQuantity ?? 1000;

    return (
        <div
            key={i.id}
            className={`bg-[#F7F4EF] font-avenir tracking-widest ${isCheckoutPage ? '' : 'px-6 md:px-20 xl:px-32'}`}
        >
            <div
                className={`relative flex items-stretch gap-2 bg-white p-2 md:gap-4 ${isCheckoutPage ? 'md:p-4' : 'md:p-6'}`}
            >
                <button
                    onClick={() => handleRemove(i.uniqueId)}
                    className="absolute right-1 top-1 text-sm font-bold uppercase text-[#707070] md:right-4 md:top-4"
                >
                    x
                </button>
                <div className="w-[100px] overflow-hidden rounded-sm md:aspect-[4/3] md:w-[178px]">
                    <Image
                        unoptimized
                        src={i.image}
                        alt={i.name}
                        width={178}
                        height={134}
                        className="size-full object-cover"
                    />
                </div>
                <div
                    className={`flex w-full flex-col px-2 md:flex-row md:items-center md:justify-between ${isCheckoutPage ? '' : 'md:space-x-8 md:px-6'}`}
                >
                    <p className="pb-2 text-sm font-bold uppercase text-black md:pb-0">{i.name}</p>
                    <div className="flex flex-col space-y-2 text-[#707070] md:flex-row md:items-center md:space-x-8 md:space-y-0">
                        <div className="flex w-fit items-center gap-2 rounded-full border border-[#707070] px-2 font-bold md:gap-5 md:px-4 md:py-1">
                            <QuantityControl
                                value={i.quantity}
                                min={minQty}
                                max={maxQty}
                                onChange={(value) => handleUpdate(i.uniqueId, value)}
                                buttonClassName="text-sm md:text-base"
                                valueClassName="text-sm"
                            />
                        </div>
                        <p className="text-sm">{(i.quantity * i.price).toFixed(2).replace('.', ',')} €</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function CartRows({isCartPage = false, isCheckoutPage = false, lang = 'fr'}) {
    const {items, total, discounts, totalSaved} = useCartItems();

    const handleRemoveDiscount = async (code: string) => {
        if (typeof window === 'undefined' || !window.Snipcart?.api) return;
        try {
            await window.Snipcart.api.cart.removeDiscount(code);
        } catch (err) {
            console.error('Failed to remove discount:', err);
        }
    };

    const {'Date de retrait': pickUpDate, 'Créneau horaire': timeSlot} = useCartCustomFields([
        'Date de retrait',
        'Créneau horaire',
    ]);

    const canCheckout = Boolean(pickUpDate && timeSlot) && getOrderableWindow(items).status !== 'unavailable';

    const handleUpdate = async (uniqueId: string, quantity: number) => {
        try {
            await window.Snipcart.api.cart.items.update({uniqueId, quantity});
        } catch (err) {
            console.error('Failed to update item:', err);
        }
    };

    const handleRemove = async (uniqueId: string) => {
        try {
            await window.Snipcart.api.cart.items.remove(uniqueId);
        } catch (err) {
            console.error('Failed to remove item:', err);
        }
    };

    if (items.length === 0 && !isCartPage && !isCheckoutPage) {
        return <p className="text-sm">{!lang?.includes('fr') ? 'Your cart is empty' : 'Votre panier est vide'}</p>;
    }

    return (
        <div className={`${isCheckoutPage ? 'pt-6' : ''} w-full space-y-4 ${isCartPage ? 'bg-[#F7F4EF]' : ''} `}>
            {items.map((i) =>
                !isCartPage && !isCheckoutPage ? (
                    <DropDownRow key={i.uniqueId} handleRemove={handleRemove} handleUpdate={handleUpdate} i={i} />
                ) : (
                    <>
                        <CartRow
                            key={i.uniqueId}
                            handleRemove={handleRemove}
                            handleUpdate={handleUpdate}
                            i={i}
                            isCheckoutPage={isCheckoutPage}
                        />
                        <StockGuard cartItem={i} lang={lang} key={`guard-${i.uniqueId}`} />
                    </>
                ),
            )}
            {isCartPage && items.length > 0 && (
                <>
                    <Discount lang={lang} />
                    <div
                        className={`bg-[#F7F4EF] font-avenir tracking-widest ${isCheckoutPage ? '' : 'px-6 md:px-20 xl:px-32'}`}
                    >
                        {discounts.length > 0 && (
                            <div className="flex justify-between pt-6 text-base font-bold uppercase">
                                <div className="hidden sm:block">
                                    {lang.includes('fr') ? 'réductions' : 'discounts'}
                                </div>

                                <div className="flex w-full flex-col items-end gap-2">
                                    {discounts.map((d) => (
                                        <div
                                            key={d.id}
                                            className="flex items-baseline justify-end gap-2 text-[#707070] md:gap-4"
                                        >
                                            <div>{d.code}</div>
                                            <div>-{d.amountSaved.toFixed(2).replace('.', ',')} €</div>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveDiscount(d.code)}
                                                className="text-sm font-bold uppercase"
                                            >
                                                x
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between py-6 text-base font-bold uppercase">
                            <div>TOTAL</div>
                            <div className="flex items-baseline gap-2 md:gap-4">
                                {totalSaved > 0 && (
                                    <span className="whitespace-nowrap text-[#707070] line-through">
                                        {(total + totalSaved).toFixed(2).replace('.', ',')} €
                                    </span>
                                )}
                                <span>{total.toFixed(2).replace('.', ',')} €</span>
                            </div>
                        </div>

                        <div className="flex w-full justify-center">
                            <button
                                type="button"
                                disabled={!canCheckout}
                                onClick={async () => {
                                    if (!canCheckout || typeof window === 'undefined') return;
                                    const {Snipcart} = window;
                                    if (!Snipcart?.api) return;

                                    const pageLang = lang.includes('fr') ? 'fr' : 'en';
                                    try {
                                        await Snipcart.api.session.setLanguage(pageLang);
                                    } catch {
                                        /* ignore */
                                    }

                                    await Snipcart.api.theme.cart.open();
                                    window.location.hash = '/checkout';
                                }}
                                className={`mx-auto mt-8 bg-black px-8 py-4 text-center text-sm font-medium uppercase text-white 2xl:px-12 ${
                                    canCheckout ? '' : 'cursor-not-allowed opacity-40'
                                }`}
                            >
                                {lang.includes('fr') ? 'Commander' : 'Order'}
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
