import type {DateField, KeyTextField, NumberField, ImageField, RichTextField} from '@prismicio/client';
export type Product = {
    image: ImageField;
    image2?: ImageField;
    product_name: KeyTextField;
    product_price: NumberField;
    product_description: RichTextField;
    product_allergens: KeyTextField;
    product_id: NumberField;
    product_min_quantity: NumberField;
    linked_products_ids?: KeyTextField;
    orderable_from?: DateField;
    orderable_to?: DateField;
    preparation_days?: NumberField;
};
