import { createFileRoute } from '@tanstack/react-router'
import ProductEdit from '@/components/features/inventory/product/edit'

export const Route = createFileRoute('/inventory/products/edit/$id')({
  component: ProductEditRoute
})

function ProductEditRoute(): React.ReactNode {
  const { id } = Route.useParams()
  return <ProductEdit productId={id} />
}
