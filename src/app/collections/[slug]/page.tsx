import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createAdminClient } from '@/lib/supabaseServer';
import CollectionPageClient from './CollectionPageClient';

interface Props { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('categories').select('slug').eq('is_active', true);
  return (data ?? []).map(c => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createAdminClient();
  const { data: cat } = await supabase
    .from('categories').select('*').eq('slug', slug).single();
  if (!cat) return { title: 'Collection Not Found — Rare Ease' };
  return { title: `${cat.name} — Rare Ease`, description: cat.description };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: category } = await supabase
    .from('categories').select('*').eq('slug', slug).single();
  if (!category) notFound();

  const { data: products } = await supabase
    .from('products')
    .select(`*, media:product_media(*), variants(*), inventory(*)`)
    .eq('category_id', category.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  return <CollectionPageClient category={category} products={products ?? []} />;
}