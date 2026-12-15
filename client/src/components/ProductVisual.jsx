import { Garment } from './Illustrations.jsx'

export default function ProductVisual({ product, className = '', imgClassName = '' }) {
  if (product?.image) {
    return (
      <img
        src={product.image}
        alt={product.name || 'Vani Garments piece'}
        className={`product-uploaded-photo ${imgClassName || className}`.trim()}
        loading="lazy"
      />
    )
  }

  return (
    <Garment
      type={product?.type || 'dress'}
      primary={product?.palette?.primary}
      secondary={product?.palette?.secondary}
      accent={product?.palette?.accent}
      className={className}
    />
  )
}
