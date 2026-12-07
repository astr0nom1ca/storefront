import ProductCard from '../ProductCard';

export default function ProductGridSection({ data }: { data: any }) {
  const maxItems = data.maxItems || 8;
  const products = (data.resolvedProducts || []).filter(Boolean).slice(0, maxItems);

  if (products.length === 0) return null;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
          {data.heading}
        </h2>
        {data.subheading && (
          <p className="mt-1 text-sm text-neutral-600">{data.subheading}</p>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.map((product: any) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}